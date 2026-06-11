"use client";

import { Clapperboard, Clock } from "lucide-react";
import type { StoryboardScene } from "@/types";

interface StoryboardViewProps {
  scenes: StoryboardScene[] | null;
  script?: string | null;
}

export function StoryboardView({ scenes, script }: StoryboardViewProps) {
  if (!scenes?.length) return null;

  return (
    <div className="space-y-6">
      {script && (
        <div className="card-elevated p-6 space-y-3">
          <h3 className="text-lg font-semibold">Script</h3>
          <pre className="text-sm text-[var(--color-muted)] whitespace-pre-wrap font-sans leading-relaxed">
            {script}
          </pre>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Clapperboard className="h-5 w-5 text-[var(--color-accent)]" />
          <h3 className="text-lg font-semibold">Storyboard</h3>
          <span className="text-sm text-[var(--color-muted)]">
            {scenes.length} scenes · 30s
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {scenes.map((scene) => (
            <div key={scene.scene_number} className="card overflow-hidden">
              <div className="aspect-[9/16] bg-gradient-to-br from-[var(--color-surface-elevated)] to-[var(--color-background)] flex items-center justify-center relative">
                <span className="text-4xl font-bold text-[var(--color-border)]">
                  {scene.scene_number}
                </span>
                <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs">
                  <Clock className="h-3 w-3" />
                  {scene.duration_seconds}s
                </div>
              </div>
              <div className="p-4 space-y-2">
                <p className="text-sm font-medium">{scene.visual_description}</p>
                {scene.on_screen_text && (
                  <p className="text-xs text-[var(--color-accent)]">
                    ON SCREEN: {scene.on_screen_text}
                  </p>
                )}
                <p className="text-xs text-[var(--color-muted)] italic">
                  &ldquo;{scene.voiceover_line}&rdquo;
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {scene.camera_notes}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
