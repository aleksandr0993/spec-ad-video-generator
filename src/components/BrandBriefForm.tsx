"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles, AlertTriangle } from "lucide-react";
import { LegalModeSelector } from "./LegalModeSelector";
import { createProject, generateCreativeBrief } from "@/app/actions/projects";
import type { BrandBriefInput, LegalMode } from "@/types";

const TONES = ["Bold & Energetic", "Warm & Authentic", "Premium & Minimal", "Playful & Fun", "Inspirational"];
const VISUAL_STYLES = ["Cinematic", "Documentary", "Animated/Motion Graphics", "UGC-Style", "High-Fashion"];

export function BrandBriefForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ownBrandConfirm, setOwnBrandConfirm] = useState(false);

  const [form, setForm] = useState<BrandBriefInput>({
    brand_name: "",
    brand_description: "",
    audience: "",
    goal: "",
    tone: TONES[0],
    visual_style: VISUAL_STYLES[0],
    output_format: "9:16",
    legal_mode: "fictional_brand",
  });

  const update = (field: keyof BrandBriefInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.legal_mode === "own_brand" && !ownBrandConfirm) {
      setError("Please confirm you own the rights to this brand.");
      return;
    }

    setLoading(true);
    try {
      const { project } = await createProject(form);
      await generateCreativeBrief(project.id);
      router.push(`/project/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Brand / Product Name</label>
          <input
            className="input-field"
            placeholder="e.g. NovaBrew Coffee"
            value={form.brand_name}
            onChange={(e) => update("brand_name", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Target Audience</label>
          <input
            className="input-field"
            placeholder="e.g. Urban professionals, 25-40"
            value={form.audience}
            onChange={(e) => update("audience", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Brand Description</label>
        <textarea
          className="input-field"
          placeholder="Describe the brand, product, and what makes it unique..."
          value={form.brand_description}
          onChange={(e) => update("brand_description", e.target.value)}
          required
          rows={4}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Campaign Goal</label>
        <input
          className="input-field"
          placeholder="e.g. Drive app downloads, build brand awareness"
          value={form.goal}
          onChange={(e) => update("goal", e.target.value)}
          required
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Tone</label>
          <select
            className="input-field"
            value={form.tone}
            onChange={(e) => update("tone", e.target.value)}
          >
            {TONES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Visual Style</label>
          <select
            className="input-field"
            value={form.visual_style}
            onChange={(e) => update("visual_style", e.target.value)}
          >
            {VISUAL_STYLES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Output Format</label>
        <div className="flex gap-3">
          <div className="card flex items-center gap-3 px-4 py-3 border-[var(--color-accent)] bg-[var(--color-accent-muted)]">
            <div className="h-10 w-6 rounded border-2 border-[var(--color-accent)]" />
            <div>
              <p className="text-sm font-medium">9:16 Vertical</p>
              <p className="text-xs text-[var(--color-muted)]">TikTok, Reels, Shorts</p>
            </div>
          </div>
        </div>
      </div>

      <LegalModeSelector
        value={form.legal_mode}
        onChange={(mode: LegalMode) => {
          update("legal_mode", mode);
          if (mode !== "own_brand") setOwnBrandConfirm(false);
        }}
      />

      {form.legal_mode === "own_brand" && (
        <label className="flex items-start gap-3 card p-4 cursor-pointer">
          <input
            type="checkbox"
            checked={ownBrandConfirm}
            onChange={(e) => setOwnBrandConfirm(e.target.checked)}
            className="mt-1 accent-[var(--color-accent)]"
          />
          <span className="text-sm text-[var(--color-muted)]">
            I confirm I own the rights to this brand and have permission to create advertisements using its name and assets.
          </span>
        </label>
      )}

      {error && (
        <div className="flex items-center gap-2 text-[var(--color-danger)] text-sm">
          <AlertTriangle className="h-4 w-4" />
          {error}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary flex w-full items-center justify-center gap-2 py-4 text-base">
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Generating concept...
          </>
        ) : (
          <>
            <Sparkles className="h-5 w-5" />
            Generate Spec Ad Concept
          </>
        )}
      </button>
    </form>
  );
}
