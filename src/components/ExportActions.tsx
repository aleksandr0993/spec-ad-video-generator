"use client";

import { useState } from "react";
import { Download, Share2, Loader2, ExternalLink } from "lucide-react";
import { publishSharePage } from "@/app/actions/projects";

interface ExportActionsProps {
  projectId: string;
  videoUrl: string | null;
  shareSlug?: string | null;
  canPublish: boolean;
}

export function ExportActions({
  projectId,
  videoUrl,
  shareSlug,
  canPublish,
}: ExportActionsProps) {
  const [publishing, setPublishing] = useState(false);
  const [slug, setSlug] = useState(shareSlug);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const page = await publishSharePage(projectId);
      setSlug(page.slug);
    } catch (err) {
      console.error(err);
    } finally {
      setPublishing(false);
    }
  };

  const shareUrl = slug
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/share/${slug}`
    : null;

  return (
    <div className="card-elevated p-6 space-y-4">
      <h3 className="text-lg font-semibold">Export & Share</h3>

      <div className="flex flex-wrap gap-3">
        {videoUrl && (
          <a
            href={videoUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Download MP4
          </a>
        )}

        {canPublish && !slug && (
          <button
            onClick={handlePublish}
            disabled={publishing}
            className="btn-primary flex items-center gap-2"
          >
            {publishing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
            Publish Share Page
          </button>
        )}

        {shareUrl && (
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary flex items-center gap-2"
          >
            <ExternalLink className="h-4 w-4" />
            View Share Page
          </a>
        )}
      </div>

      {shareUrl && (
        <div className="rounded-lg bg-[var(--color-surface)] px-4 py-3">
          <p className="text-xs text-[var(--color-muted)] mb-1">Share link</p>
          <code className="text-sm text-[var(--color-accent)] break-all">{shareUrl}</code>
        </div>
      )}
    </div>
  );
}
