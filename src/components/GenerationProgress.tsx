"use client";

import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GenerationStep } from "@/types";
import { GENERATION_STEPS } from "@/lib/generation/constants";

interface GenerationProgressProps {
  currentStep: GenerationStep;
  isGenerating: boolean;
}

const STEP_LABELS: Record<GenerationStep, string> = {
  safety_check: "Safety Check",
  creative_brief: "Creative Brief",
  script: "Script",
  storyboard: "Storyboard",
  video_prompts: "Video Prompts",
  scene_videos: "Scene Videos",
  voiceover: "Voiceover",
  subtitles: "Subtitles",
  final_render: "Final Render",
  complete: "Complete",
};

export function GenerationProgress({ currentStep, isGenerating }: GenerationProgressProps) {
  const currentIdx = GENERATION_STEPS.indexOf(currentStep);
  const progressPercent = Math.round((currentIdx / (GENERATION_STEPS.length - 1)) * 100);

  return (
    <div className="card-elevated p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Generation Progress</h3>
        {isGenerating && (
          <Loader2 className="h-5 w-5 animate-spin text-[var(--color-accent)]" />
        )}
      </div>

      <div className="relative h-2 rounded-full bg-[var(--color-surface)] overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[var(--color-accent)] to-[#c084fc] transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {GENERATION_STEPS.filter((s) => s !== "complete").map((step, idx) => {
          const isComplete = idx < currentIdx;
          const isCurrent = step === currentStep && isGenerating;
          return (
            <div
              key={step}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                isCurrent && "bg-[var(--color-accent-muted)]",
                isComplete && "text-[var(--color-success)]"
              )}
            >
              <div
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-xs",
                  isComplete
                    ? "bg-[var(--color-success)] text-white"
                    : isCurrent
                    ? "bg-[var(--color-accent)] text-white"
                    : "bg-[var(--color-surface)] text-[var(--color-muted)]"
                )}
              >
                {isComplete ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isCurrent ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  idx + 1
                )}
              </div>
              <span className={isCurrent ? "font-medium" : ""}>
                {STEP_LABELS[step]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
