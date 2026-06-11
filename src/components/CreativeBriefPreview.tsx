"use client";

import { FileText } from "lucide-react";

interface CreativeBriefPreviewProps {
  brief: string | null;
}

export function CreativeBriefPreview({ brief }: CreativeBriefPreviewProps) {
  if (!brief) return null;

  return (
    <div className="card-elevated p-6 space-y-4">
      <div className="flex items-center gap-2">
        <FileText className="h-5 w-5 text-[var(--color-accent)]" />
        <h3 className="text-lg font-semibold">Creative Brief</h3>
      </div>
      <div className="prose prose-invert max-w-none text-sm leading-relaxed text-[var(--color-muted)] whitespace-pre-wrap">
        {brief}
      </div>
    </div>
  );
}
