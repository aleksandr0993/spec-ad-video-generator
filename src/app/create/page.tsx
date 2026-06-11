import { BrandBriefForm } from "@/components/BrandBriefForm";
import { Sparkles } from "lucide-react";

export const metadata = {
  title: "Create Spec Ad — Spec Ad Video Generator",
};

export default function CreatePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-10 space-y-3">
        <div className="flex items-center gap-2 text-[var(--color-accent)]">
          <Sparkles className="h-5 w-5" />
          <span className="text-sm font-medium uppercase tracking-wider">New Project</span>
        </div>
        <h1 className="text-3xl font-bold">Create a Spec Ad</h1>
        <p className="text-[var(--color-muted)]">
          Describe your brand and we&apos;ll generate a complete 30-second spec ad concept
          with creative brief, script, and storyboard.
        </p>
      </div>

      <BrandBriefForm />
    </div>
  );
}
