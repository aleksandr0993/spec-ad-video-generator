"use client";

import { Shield, BookOpen, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LegalMode } from "@/types";

interface LegalModeSelectorProps {
  value: LegalMode;
  onChange: (mode: LegalMode) => void;
}

const modes: {
  id: LegalMode;
  label: string;
  description: string;
  icon: typeof Shield;
}[] = [
  {
    id: "own_brand",
    label: "Own Brand",
    description: "You own the rights to this brand. Logos allowed with confirmation.",
    icon: Building2,
  },
  {
    id: "fictional_brand",
    label: "Fictional Brand",
    description: "A made-up brand for creative exploration. Safest option.",
    icon: Shield,
  },
  {
    id: "brand_study",
    label: "Brand Study",
    description: "Speculative concept inspired by a category. No logos or affiliation claims.",
    icon: BookOpen,
  },
];

export function LegalModeSelector({ value, onChange }: LegalModeSelectorProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-[var(--color-foreground)]">
        Rights Mode
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        {modes.map((mode) => {
          const Icon = mode.icon;
          const selected = value === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onChange(mode.id)}
              className={cn(
                "card flex flex-col items-start gap-2 p-4 text-left transition-all",
                selected
                  ? "border-[var(--color-accent)] bg-[var(--color-accent-muted)] glow-accent"
                  : "hover:border-[var(--color-border)]"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5",
                  selected ? "text-[var(--color-accent)]" : "text-[var(--color-muted)]"
                )}
              />
              <span className="font-medium">{mode.label}</span>
              <span className="text-xs text-[var(--color-muted)] leading-relaxed">
                {mode.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
