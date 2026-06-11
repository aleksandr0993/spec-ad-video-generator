"use client";

import { VideoPreview } from "./VideoPreview";
import { getDisclaimer } from "@/lib/utils";
import type { Project, Generation, SharePage as SharePageType } from "@/types";
import { Eye, Calendar } from "lucide-react";

interface SharePageProps {
  sharePage: SharePageType;
  project: Project;
  generation: Generation | null;
  videoUrl: string | null;
}

export function SharePageView({
  sharePage,
  project,
  generation,
  videoUrl,
}: SharePageProps) {
  const disclaimer = getDisclaimer(project.legal_mode);

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <div className="mx-auto max-w-4xl px-6 py-12 space-y-8">
        <div className="text-center space-y-4">
          <p className="text-sm font-medium text-[var(--color-accent)] uppercase tracking-wider">
            Spec Ad Concept
          </p>
          <h1 className="text-4xl font-bold">{sharePage.title}</h1>
          {sharePage.description && (
            <p className="text-lg text-[var(--color-muted)] max-w-2xl mx-auto">
              {sharePage.description}
            </p>
          )}
          <div className="flex items-center justify-center gap-6 text-sm text-[var(--color-muted)]">
            <span className="flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              {sharePage.view_count} views
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {new Date(sharePage.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        {disclaimer && (
          <div className="disclaimer-banner text-center">
            {disclaimer}
          </div>
        )}

        <div className="mx-auto max-w-sm">
          <VideoPreview url={videoUrl} title="30-Second Spec Ad" />
        </div>

        {generation?.creative_brief && (
          <div className="card-elevated p-6 space-y-3">
            <h2 className="text-xl font-semibold">Creative Brief</h2>
            <p className="text-sm text-[var(--color-muted)] whitespace-pre-wrap leading-relaxed">
              {generation.creative_brief}
            </p>
          </div>
        )}

        <footer className="text-center text-xs text-[var(--color-muted)] pt-8 border-t border-[var(--color-border-subtle)]">
          Created with Spec Ad Video Generator · AI-generated speculative concept
        </footer>
      </div>
    </div>
  );
}
