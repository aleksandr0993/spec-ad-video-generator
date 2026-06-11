"use client";

import { Play } from "lucide-react";

interface VideoPreviewProps {
  url: string | null;
  title?: string;
  aspectRatio?: string;
}

export function VideoPreview({ url, title, aspectRatio = "9/16" }: VideoPreviewProps) {
  if (!url) {
    return (
      <div
        className="card-elevated flex items-center justify-center bg-[var(--color-surface)]"
        style={{ aspectRatio }}
      >
        <div className="text-center space-y-3 p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-accent-muted)]">
            <Play className="h-8 w-8 text-[var(--color-accent)]" />
          </div>
          <p className="text-sm text-[var(--color-muted)]">
            Video preview will appear here
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card-elevated overflow-hidden glow-accent">
      {title && (
        <div className="border-b border-[var(--color-border-subtle)] px-4 py-3">
          <p className="text-sm font-medium">{title}</p>
        </div>
      )}
      <video
        src={url}
        controls
        className="w-full"
        style={{ aspectRatio }}
        playsInline
      />
    </div>
  );
}
