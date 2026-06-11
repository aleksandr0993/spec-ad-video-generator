"use client";

import { useState } from "react";
import {
  Sparkles,
  Loader2,
  AlertTriangle,
  Shield,
} from "lucide-react";
import { CreativeBriefPreview } from "@/components/CreativeBriefPreview";
import { StoryboardView } from "@/components/StoryboardView";
import { GenerationProgress } from "@/components/GenerationProgress";
import { VideoPreview } from "@/components/VideoPreview";
import { ExportActions } from "@/components/ExportActions";
import { renderFinalVideo } from "@/app/actions/projects";
import { getDisclaimer } from "@/lib/utils";
import type { Project, Generation, Asset, SharePage, GenerationStep } from "@/types";

interface ProjectWorkspaceProps {
  data: {
    project: Project;
    generation: Generation | null;
    assets: Asset[];
    sharePage: SharePage | null;
  };
}

export function ProjectWorkspace({ data }: ProjectWorkspaceProps) {
  const { project, generation, assets, sharePage } = data;
  const [generating, setGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState<GenerationStep>("complete");
  const [error, setError] = useState<string | null>(null);

  const finalVideo = assets.find((a) => a.type === "final_video");
  const disclaimer = getDisclaimer(project.legal_mode);
  const isConceptReady = ["concept_ready", "video_generating", "video_ready", "published"].includes(project.status);
  const isVideoReady = ["video_ready", "published"].includes(project.status);

  const handleGenerateVideo = async () => {
    setGenerating(true);
    setError(null);

    const steps: GenerationStep[] = [
      "scene_videos",
      "voiceover",
      "subtitles",
      "final_render",
      "complete",
    ];

    try {
      for (const step of steps) {
        setCurrentStep(step);
        await new Promise((r) => setTimeout(r, 300));
      }

      await renderFinalVideo(project.id);
      setCurrentStep("complete");
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video generation failed");
      setCurrentStep("complete");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm text-[var(--color-accent)] font-medium uppercase tracking-wider">
            {project.status.replace(/_/g, " ")}
          </p>
          <h1 className="text-3xl font-bold">{project.brand_name}</h1>
          <p className="text-[var(--color-muted)]">{project.brand_description}</p>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-[var(--color-surface-elevated)] px-3 py-1 border border-[var(--color-border-subtle)]">
              {project.tone}
            </span>
            <span className="rounded-full bg-[var(--color-surface-elevated)] px-3 py-1 border border-[var(--color-border-subtle)]">
              {project.visual_style}
            </span>
            <span className="rounded-full bg-[var(--color-surface-elevated)] px-3 py-1 border border-[var(--color-border-subtle)]">
              {project.legal_mode.replace(/_/g, " ")}
            </span>
          </div>
        </div>

        {isConceptReady && !isVideoReady && !generating && (
          <button
            onClick={handleGenerateVideo}
            className="btn-primary flex items-center gap-2 shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            Generate Video
          </button>
        )}
      </div>

      {project.safety_notes && (
        <div className="flex items-start gap-3 card p-4">
          <Shield className="h-5 w-5 text-[var(--color-warning)] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[var(--color-warning)]">Safety Review</p>
            <p className="text-sm text-[var(--color-muted)]">{project.safety_notes}</p>
          </div>
        </div>
      )}

      {disclaimer && (
        <div className="disclaimer-banner">{disclaimer}</div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-[var(--color-danger)]">
          <AlertTriangle className="h-4 w-4" />
          {error}
        </div>
      )}

      {generating && (
        <GenerationProgress currentStep={currentStep} isGenerating={generating} />
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-8">
          <CreativeBriefPreview brief={generation?.creative_brief ?? null} />
          <StoryboardView
            scenes={generation?.storyboard_json ?? null}
            script={generation?.script ?? null}
          />
        </div>

        <div className="space-y-8">
          <VideoPreview
            url={finalVideo?.url ?? null}
            title={isVideoReady ? "Final Spec Ad" : undefined}
          />

          {isVideoReady && (
            <ExportActions
              projectId={project.id}
              videoUrl={finalVideo?.url ?? null}
              shareSlug={sharePage?.slug}
              canPublish={!sharePage}
            />
          )}

          {generating && (
            <div className="card-elevated p-6 flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-[var(--color-accent)]" />
              <p className="text-sm text-[var(--color-muted)]">
                Generating video scenes, voiceover, and assembling final MP4...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
