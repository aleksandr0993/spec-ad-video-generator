import type { StoryboardScene, VideoPrompt } from "@/types";

export interface CreativeBriefResult {
  brief: string;
  key_messages: string[];
  visual_direction: string;
}

export interface ScriptResult {
  script: string;
  voiceover_text: string;
  total_duration_seconds: number;
}

export interface StoryboardResult {
  scenes: StoryboardScene[];
}

export interface VideoPromptsResult {
  prompts: VideoPrompt[];
}

export interface SceneVideoResult {
  scene_number: number;
  url: string;
  provider: string;
  duration_seconds: number;
  metadata?: Record<string, unknown>;
}

export interface VoiceoverResult {
  url: string;
  duration_seconds: number;
  provider: string;
}

export interface SubtitleResult {
  srt: string;
}

export interface RenderResult {
  url: string;
  duration_seconds: number;
  format: string;
}

export interface ClaudeAdapter {
  generateCreativeBrief(input: ProjectContext): Promise<CreativeBriefResult>;
  generateScript(brief: string, context: ProjectContext): Promise<ScriptResult>;
  generateStoryboard(script: string, context: ProjectContext): Promise<StoryboardResult>;
  generateVideoPrompts(scenes: StoryboardScene[], context: ProjectContext): Promise<VideoPromptsResult>;
  generateSubtitles(script: string, scenes: StoryboardScene[]): Promise<SubtitleResult>;
}

export interface VideoProviderAdapter {
  name: string;
  generateScene(prompt: VideoPrompt, context: ProjectContext): Promise<SceneVideoResult>;
  isAvailable(): boolean;
}

export interface ElevenLabsAdapter {
  generateVoiceover(text: string, options?: { voiceId?: string }): Promise<VoiceoverResult>;
  isAvailable(): boolean;
}

export interface FFmpegRenderService {
  renderFinalVideo(params: {
    sceneUrls: string[];
    voiceoverUrl: string;
    subtitleSrt: string;
    outputFormat: string;
    projectId: string;
  }): Promise<RenderResult>;
}

export interface ProjectContext {
  brand_name: string;
  brand_description: string;
  audience: string;
  goal: string;
  tone: string;
  visual_style: string;
  legal_mode: string;
  output_format: string;
  safety_notes?: string;
}
