import type { GenerationProgressState, GenerationStep, Project, StoryboardScene } from "@/types";
import { claudeAdapter } from "@/lib/providers/claude-adapter";
import { elevenLabsAdapter } from "@/lib/providers/elevenlabs-adapter";
import { getVideoProvider } from "@/lib/providers/video-provider";
import type { ProjectContext } from "@/lib/providers/types";
import { runBrandSafetyCheck } from "@/lib/safety/brand-safety";
import { GENERATION_STEPS } from "./constants";

export { GENERATION_STEPS };

export function getProgressForStep(step: GenerationStep): GenerationProgressState {
  const idx = GENERATION_STEPS.indexOf(step);
  const completed = GENERATION_STEPS.slice(0, idx);
  const percent = Math.round((idx / (GENERATION_STEPS.length - 1)) * 100);

  const messages: Record<GenerationStep, string> = {
    safety_check: "Running brand safety check...",
    creative_brief: "Generating creative brief...",
    script: "Writing 30-second script...",
    storyboard: "Creating storyboard...",
    video_prompts: "Crafting video prompts...",
    scene_videos: "Generating video scenes...",
    voiceover: "Creating AI voiceover...",
    subtitles: "Generating subtitles...",
    final_render: "Assembling final video...",
    complete: "Generation complete!",
  };

  return {
    current_step: step,
    completed_steps: completed,
    progress_percent: percent,
    message: messages[step],
  };
}

export function projectToContext(project: Project, safetyNotes?: string): ProjectContext {
  return {
    brand_name: project.brand_name,
    brand_description: project.brand_description,
    audience: project.audience,
    goal: project.goal,
    tone: project.tone,
    visual_style: project.visual_style,
    legal_mode: project.legal_mode,
    output_format: project.output_format,
    safety_notes: safetyNotes,
  };
}

export async function runConceptPipeline(project: Project) {
  const safety = runBrandSafetyCheck({
    brand_name: project.brand_name,
    brand_description: project.brand_description,
    audience: project.audience,
    goal: project.goal,
    tone: project.tone,
    visual_style: project.visual_style,
    output_format: project.output_format,
    legal_mode: project.legal_mode,
  });

  const ctx = projectToContext(
    safety.is_risky
      ? { ...project, ...safety.sanitized_input }
      : project,
    safety.safety_notes
  );

  const briefResult = await claudeAdapter.generateCreativeBrief(ctx);
  const scriptResult = await claudeAdapter.generateScript(briefResult.brief, ctx);
  const storyboardResult = await claudeAdapter.generateStoryboard(scriptResult.script, ctx);
  const promptsResult = await claudeAdapter.generateVideoPrompts(storyboardResult.scenes, ctx);

  return {
    safety,
    creative_brief: briefResult.brief,
    script: scriptResult.script,
    voiceover_text: scriptResult.voiceover_text,
    storyboard_json: storyboardResult.scenes,
    video_prompts_json: promptsResult.prompts,
  };
}

export async function runVideoPipeline(
  project: Project,
  generation: {
    video_prompts_json: { scene_number: number; prompt: string; negative_prompt?: string; duration_seconds: number }[] | null;
    voiceover_text: string | null;
    script: string | null;
    storyboard_json: StoryboardScene[] | null;
    subtitle_srt: string | null;
  }
) {
  if (!generation.video_prompts_json?.length) {
    throw new Error("No video prompts found — generate concept first");
  }

  const ctx = projectToContext(project);
  const videoProvider = getVideoProvider();

  const sceneResults = await Promise.all(
    generation.video_prompts_json.map((prompt) =>
      videoProvider.generateScene(prompt, ctx)
    )
  );

  const voiceoverText = generation.voiceover_text || "";
  const voiceoverResult = await elevenLabsAdapter.generateVoiceover(voiceoverText);

  let subtitleSrt = generation.subtitle_srt;
  if (!subtitleSrt && generation.script && generation.storyboard_json) {
    const subtitleResult = await claudeAdapter.generateSubtitles(
      generation.script,
      generation.storyboard_json
    );
    subtitleSrt = subtitleResult.srt;
  }

  const { ffmpegRenderService } = await import("@/lib/providers/ffmpeg-render");
  const renderResult = await ffmpegRenderService.renderFinalVideo({
    sceneUrls: sceneResults.map((s) => s.url),
    voiceoverUrl: voiceoverResult.url,
    subtitleSrt: subtitleSrt || "",
    outputFormat: project.output_format,
    projectId: project.id,
  });

  return {
    scenes: sceneResults,
    voiceover: voiceoverResult,
    subtitle_srt: subtitleSrt,
    final_video: renderResult,
  };
}
