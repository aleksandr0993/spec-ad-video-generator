import Anthropic from "@anthropic-ai/sdk";
import type {
  ClaudeAdapter,
  CreativeBriefResult,
  ProjectContext,
  ScriptResult,
  StoryboardResult,
  SubtitleResult,
  VideoPromptsResult,
} from "./types";
import type { StoryboardScene } from "@/types";

const MOCK_BRIEF = `## Creative Brief: Spec Ad Concept

**Brand:** A forward-thinking product positioned for social-first discovery.

**Objective:** Drive awareness and consideration among the target audience through a 30-second vertical spec ad.

**Key Insight:** Modern consumers respond to authentic storytelling with bold visual energy.

**Tone & Voice:** Confident, aspirational, and human — never corporate or stiff.

**Visual Direction:** Cinematic 9:16 vertical frames. High contrast lighting, dynamic camera movement, product hero moments intercut with lifestyle context.

**Mandatory Safety:** This is a speculative concept. No real brand logos, slogans, trademarks, or affiliation claims.`;

function buildSafetyPreamble(ctx: ProjectContext): string {
  const disclaimers: Record<string, string> = {
    own_brand: "User confirms they own rights to this brand. Still avoid third-party logos and celebrity likenesses.",
    fictional_brand: "This is a FICTIONAL brand. Do not reference real companies, logos, or trademarks.",
    brand_study: "This is a BRAND STUDY speculative concept. Do NOT use real logos, slogans, official claims, or imply affiliation with any real brand.",
  };
  return disclaimers[ctx.legal_mode] || disclaimers.fictional_brand;
}

export class ClaudeAdapterImpl implements ClaudeAdapter {
  private client: Anthropic | null;
  private useMock: boolean;

  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    this.useMock = !apiKey;
    this.client = apiKey ? new Anthropic({ apiKey }) : null;
  }

  private async complete(system: string, user: string): Promise<string> {
    if (this.useMock || !this.client) {
      return this.mockResponse(user);
    }

    const response = await this.client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system,
      messages: [{ role: "user", content: user }],
    });

    const block = response.content[0];
    if (block.type !== "text") throw new Error("Unexpected response type");
    return block.text;
  }

  private mockResponse(prompt: string): string {
    if (prompt.includes("creative brief")) return MOCK_BRIEF;
    if (prompt.includes("30-second script")) {
      return JSON.stringify({
        script: `[OPEN: Dynamic product reveal — 0:00]\nVO: In a world that never slows down, you need something that keeps pace.\n\n[SCENE 2: Lifestyle montage — 0:06]\nVO: Designed for those who demand more from every moment.\n\n[SCENE 3: Feature highlight — 0:14]\nVO: Precision engineering meets effortless style.\n\n[SCENE 4: Social proof moment — 0:22]\nVO: Join thousands who've already made the switch.\n\n[CLOSE: Brand moment — 0:27]\nVO: Discover what's next. Your moment starts now.`,
        voiceover_text: "In a world that never slows down, you need something that keeps pace. Designed for those who demand more from every moment. Precision engineering meets effortless style. Join thousands who've already made the switch. Discover what's next. Your moment starts now.",
        total_duration_seconds: 30,
      });
    }
    if (prompt.includes("storyboard")) {
      return JSON.stringify({
        scenes: [
          { scene_number: 1, duration_seconds: 5, visual_description: "Dramatic product reveal with lens flare", on_screen_text: "MEET THE FUTURE", voiceover_line: "In a world that never slows down...", camera_notes: "Slow push-in, 9:16 vertical" },
          { scene_number: 2, duration_seconds: 5, visual_description: "Fast-paced lifestyle montage", on_screen_text: "", voiceover_line: "Designed for those who demand more.", camera_notes: "Handheld energy cuts" },
          { scene_number: 3, duration_seconds: 5, visual_description: "Close-up product details", on_screen_text: "ENGINEERED", voiceover_line: "Precision engineering meets effortless style.", camera_notes: "Macro lens, shallow DOF" },
          { scene_number: 4, duration_seconds: 5, visual_description: "Diverse users in urban settings", on_screen_text: "10K+ USERS", voiceover_line: "Join thousands who've already made the switch.", camera_notes: "Wide shots, golden hour" },
          { scene_number: 5, duration_seconds: 5, visual_description: "Hero product shot with brand colors", on_screen_text: "START NOW", voiceover_line: "Discover what's next.", camera_notes: "Static hero, subtle zoom" },
          { scene_number: 6, duration_seconds: 5, visual_description: "Logo-free brand moment with tagline", on_screen_text: "YOUR MOMENT", voiceover_line: "Your moment starts now.", camera_notes: "Fade to brand palette" },
        ],
      });
    }
    if (prompt.includes("video prompts")) {
      return JSON.stringify({
        prompts: Array.from({ length: 6 }, (_, i) => ({
          scene_number: i + 1,
          prompt: `Cinematic 9:16 vertical spec ad scene ${i + 1}, premium commercial quality, no logos`,
          negative_prompt: "logos, trademarks, text overlays, watermarks, celebrity faces",
          duration_seconds: 5,
        })),
      });
    }
    if (prompt.includes("subtitles")) {
      return JSON.stringify({
        srt: `1\n00:00:00,000 --> 00:00:05,000\nIn a world that never slows down, you need something that keeps pace.\n\n2\n00:00:05,000 --> 00:00:10,000\nDesigned for those who demand more from every moment.\n\n3\n00:00:10,000 --> 00:00:15,000\nPrecision engineering meets effortless style.\n\n4\n00:00:15,000 --> 00:00:20,000\nJoin thousands who've already made the switch.\n\n5\n00:00:20,000 --> 00:00:25,000\nDiscover what's next.\n\n6\n00:00:25,000 --> 00:00:30,000\nYour moment starts now.`,
      });
    }
    return "Mock response";
  }

  async generateCreativeBrief(ctx: ProjectContext): Promise<CreativeBriefResult> {
    const system = `You are a senior creative director at a spec ad agency. ${buildSafetyPreamble(ctx)}`;
    const user = `Create a creative brief for a 30-second spec advertisement.

Brand: ${ctx.brand_name}
Description: ${ctx.brand_description}
Audience: ${ctx.audience}
Goal: ${ctx.goal}
Tone: ${ctx.tone}
Visual Style: ${ctx.visual_style}
Format: ${ctx.output_format} vertical

Return a detailed creative brief in markdown.`;

    const brief = await this.complete(system, user);
    return {
      brief,
      key_messages: ["Awareness", "Consideration", "Action"],
      visual_direction: ctx.visual_style,
    };
  }

  async generateScript(brief: string, ctx: ProjectContext): Promise<ScriptResult> {
    const system = `You are an award-winning copywriter. ${buildSafetyPreamble(ctx)} Output valid JSON only.`;
    const user = `Write a 30-second script based on this brief:

${brief}

Return JSON: { "script": "...", "voiceover_text": "...", "total_duration_seconds": 30 }`;

    const raw = await this.complete(system, user);
    try {
      const parsed = JSON.parse(raw.replace(/```json\n?|\n?```/g, "").trim());
      return parsed as ScriptResult;
    } catch {
      return {
        script: raw,
        voiceover_text: raw.replace(/\[.*?\]/g, "").trim(),
        total_duration_seconds: 30,
      };
    }
  }

  async generateStoryboard(script: string, ctx: ProjectContext): Promise<StoryboardResult> {
    const system = `You are a storyboard artist. ${buildSafetyPreamble(ctx)} Output valid JSON only. Create exactly 5-7 scenes totaling 30 seconds.`;
    const user = `Create a storyboard for this 30-second script:

${script}

Return JSON: { "scenes": [{ "scene_number": 1, "duration_seconds": 5, "visual_description": "...", "on_screen_text": "...", "voiceover_line": "...", "camera_notes": "..." }] }`;

    const raw = await this.complete(system, user);
    try {
      const parsed = JSON.parse(raw.replace(/```json\n?|\n?```/g, "").trim());
      return parsed as StoryboardResult;
    } catch {
      return { scenes: this.mockResponse("storyboard") as unknown as StoryboardScene[] };
    }
  }

  async generateVideoPrompts(scenes: StoryboardScene[], ctx: ProjectContext): Promise<VideoPromptsResult> {
    const system = `You are an AI video prompt engineer. ${buildSafetyPreamble(ctx)} Output valid JSON only. Never include real brand logos.`;
    const user = `Generate video generation prompts for each storyboard scene:

${JSON.stringify(scenes, null, 2)}

Visual style: ${ctx.visual_style}
Format: ${ctx.output_format}

Return JSON: { "prompts": [{ "scene_number": 1, "prompt": "...", "negative_prompt": "logos, trademarks...", "duration_seconds": 5 }] }`;

    const raw = await this.complete(system, user);
    try {
      const parsed = JSON.parse(raw.replace(/```json\n?|\n?```/g, "").trim());
      return parsed as VideoPromptsResult;
    } catch {
      return {
        prompts: scenes.map((s) => ({
          scene_number: s.scene_number,
          prompt: `Cinematic ${ctx.visual_style} spec ad scene: ${s.visual_description}, 9:16 vertical, no logos`,
          negative_prompt: "logos, trademarks, watermarks, celebrity faces",
          duration_seconds: s.duration_seconds,
        })),
      };
    }
  }

  async generateSubtitles(script: string, scenes: StoryboardScene[]): Promise<SubtitleResult> {
    const system = "You are a subtitle timing specialist. Output valid JSON only.";
    const user = `Generate SRT subtitles for this 30-second ad.

Script: ${script}
Scenes: ${JSON.stringify(scenes)}

Return JSON: { "srt": "..." }`;

    const raw = await this.complete(system, user);
    try {
      const parsed = JSON.parse(raw.replace(/```json\n?|\n?```/g, "").trim());
      return parsed as SubtitleResult;
    } catch {
      return { srt: this.mockResponse("subtitles") };
    }
  }
}

export const claudeAdapter = new ClaudeAdapterImpl();
