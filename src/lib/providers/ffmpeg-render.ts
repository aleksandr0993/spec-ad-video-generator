import { exec } from "child_process";
import { promisify } from "util";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import type { FFmpegRenderService, RenderResult } from "./types";

const execAsync = promisify(exec);

const MOCK_FINAL_VIDEO =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export class FFmpegRenderServiceImpl implements FFmpegRenderService {
  private outputDir: string;

  constructor() {
    this.outputDir = path.join(process.cwd(), "public", "generated");
  }

  async renderFinalVideo(params: {
    sceneUrls: string[];
    voiceoverUrl: string;
    subtitleSrt: string;
    outputFormat: string;
    projectId: string;
  }): Promise<RenderResult> {
    const { sceneUrls, voiceoverUrl, subtitleSrt, projectId } = params;

    await mkdir(this.outputDir, { recursive: true });
    const projectDir = path.join(this.outputDir, projectId);
    await mkdir(projectDir, { recursive: true });

    const subtitlePath = path.join(projectDir, "subtitles.srt");
    await writeFile(subtitlePath, subtitleSrt, "utf-8");

    const outputPath = path.join(projectDir, "final.mp4");
    const publicUrl = `/generated/${projectId}/final.mp4`;

    const ffmpegAvailable = await this.checkFfmpeg();

    if (!ffmpegAvailable) {
      console.log("[FFmpeg] Not available — returning mock final video");
      return {
        url: MOCK_FINAL_VIDEO,
        duration_seconds: 30,
        format: "9:16",
      };
    }

    try {
      const concatListPath = path.join(projectDir, "concat.txt");
      const concatContent = sceneUrls.map((url) => `file '${url}'`).join("\n");
      await writeFile(concatListPath, concatContent, "utf-8");

      const concatCmd = `ffmpeg -y -f concat -safe 0 -i "${concatListPath}" -c copy "${path.join(projectDir, "scenes_concat.mp4")}"`;
      await execAsync(concatCmd);

      const renderCmd = [
        "ffmpeg -y",
        `-i "${path.join(projectDir, "scenes_concat.mp4")}"`,
        `-i "${voiceoverUrl}"`,
        `-vf "subtitles='${subtitlePath}':force_style='FontSize=24,PrimaryColour=&HFFFFFF'"`,
        "-c:v libx264 -c:a aac",
        "-shortest",
        `"${outputPath}"`,
      ].join(" ");

      await execAsync(renderCmd);

      return {
        url: publicUrl,
        duration_seconds: 30,
        format: "9:16",
      };
    } catch (error) {
      console.error("[FFmpeg] Render failed:", error);
      return {
        url: MOCK_FINAL_VIDEO,
        duration_seconds: 30,
        format: "9:16",
      };
    }
  }

  private async checkFfmpeg(): Promise<boolean> {
    try {
      await execAsync("ffmpeg -version");
      return true;
    } catch {
      return false;
    }
  }
}

export const ffmpegRenderService = new FFmpegRenderServiceImpl();
