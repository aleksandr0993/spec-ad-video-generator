import type { VideoPrompt } from "@/types";
import type { ProjectContext, SceneVideoResult, VideoProviderAdapter } from "./types";

const MOCK_SCENE_URLS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
];

export class RunwayAdapter implements VideoProviderAdapter {
  name = "runway";

  isAvailable(): boolean {
    return !!process.env.RUNWAY_API_KEY;
  }

  async generateScene(prompt: VideoPrompt, ctx: ProjectContext): Promise<SceneVideoResult> {
    if (!this.isAvailable()) {
      return this.mockScene(prompt, ctx);
    }

    // Placeholder for Runway Gen-3 API integration
    // POST https://api.runwayml.com/v1/generations
    console.log(`[Runway] Generating scene ${prompt.scene_number}: ${prompt.prompt.slice(0, 80)}...`);
    await this.simulateDelay(3000);
    return this.mockScene(prompt, ctx);
  }

  private mockScene(prompt: VideoPrompt, ctx: ProjectContext): SceneVideoResult {
    const idx = (prompt.scene_number - 1) % MOCK_SCENE_URLS.length;
    return {
      scene_number: prompt.scene_number,
      url: MOCK_SCENE_URLS[idx],
      provider: this.isAvailable() ? "runway" : "runway-mock",
      duration_seconds: prompt.duration_seconds,
      metadata: { prompt: prompt.prompt, mock: !this.isAvailable(), visual_style: ctx.visual_style },
    };
  }

  private simulateDelay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export class PikaAdapter implements VideoProviderAdapter {
  name = "pika";

  isAvailable(): boolean {
    return !!process.env.PIKA_API_KEY;
  }

  async generateScene(prompt: VideoPrompt, ctx: ProjectContext): Promise<SceneVideoResult> {
    if (!this.isAvailable()) {
      return this.mockScene(prompt, ctx);
    }

    // Placeholder for Pika API integration
    console.log(`[Pika] Generating scene ${prompt.scene_number}: ${prompt.prompt.slice(0, 80)}...`);
    await new Promise((r) => setTimeout(r, 2500));
    return this.mockScene(prompt, ctx);
  }

  private mockScene(prompt: VideoPrompt, ctx: ProjectContext): SceneVideoResult {
    const idx = (prompt.scene_number - 1) % MOCK_SCENE_URLS.length;
    return {
      scene_number: prompt.scene_number,
      url: MOCK_SCENE_URLS[idx],
      provider: this.isAvailable() ? "pika" : "pika-mock",
      duration_seconds: prompt.duration_seconds,
      metadata: { prompt: prompt.prompt, mock: !this.isAvailable(), visual_style: ctx.visual_style },
    };
  }
}

export class MockVideoAdapter implements VideoProviderAdapter {
  name = "mock";

  isAvailable(): boolean {
    return true;
  }

  async generateScene(prompt: VideoPrompt, ctx: ProjectContext): Promise<SceneVideoResult> {
    await new Promise((r) => setTimeout(r, 500));
    const idx = (prompt.scene_number - 1) % MOCK_SCENE_URLS.length;
    return {
      scene_number: prompt.scene_number,
      url: MOCK_SCENE_URLS[idx],
      provider: "mock",
      duration_seconds: prompt.duration_seconds,
      metadata: { prompt: prompt.prompt, mock: true, visual_style: ctx.visual_style },
    };
  }
}

export function getVideoProvider(): VideoProviderAdapter {
  const provider = process.env.VIDEO_PROVIDER || "mock";

  switch (provider) {
    case "runway":
      return new RunwayAdapter();
    case "pika":
      return new PikaAdapter();
    default:
      return new MockVideoAdapter();
  }
}
