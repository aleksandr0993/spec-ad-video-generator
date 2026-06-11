"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Sparkles,
  Shield,
  Film,
  Mic,
  Subtitles,
  Share2,
  ArrowRight,
  Play,
} from "lucide-react";
import { AuthModal } from "@/components/AuthModal";

const features = [
  {
    icon: Sparkles,
    title: "AI Creative Brief",
    description: "Claude generates a full creative brief, script, and storyboard from your brand description.",
  },
  {
    icon: Film,
    title: "Video Scene Generation",
    description: "Runway and Pika adapters create cinematic 9:16 scenes for each storyboard frame.",
  },
  {
    icon: Mic,
    title: "AI Voiceover",
    description: "ElevenLabs brings your script to life with natural, professional narration.",
  },
  {
    icon: Subtitles,
    title: "Auto Subtitles",
    description: "Timed SRT subtitles generated and burned into the final video.",
  },
  {
    icon: Shield,
    title: "Brand Safety",
    description: "Rights modes and safety checks ensure ethical, legally safer spec ad generation.",
  },
  {
    icon: Share2,
    title: "Public Share Pages",
    description: "Publish and share your spec ad concepts with built-in legal disclaimers.",
  },
];

const steps = [
  "Enter brand details & select rights mode",
  "AI generates brief, script & storyboard",
  "Review concept & approve",
  "Generate video scenes, voiceover & subtitles",
  "Download MP4 or publish share page",
];

export function HomeContent() {
  const searchParams = useSearchParams();
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    if (searchParams.get("signin") === "true") {
      setShowAuth(true);
    }
  }, [searchParams]);

  return (
    <>
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent)]/5 via-transparent to-transparent" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-[var(--color-accent)]/10 blur-[120px]" />

        <section className="relative mx-auto max-w-7xl px-6 pt-20 pb-32 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-1.5 text-sm text-[var(--color-muted)] mb-8">
            <Sparkles className="h-4 w-4 text-[var(--color-accent)]" />
            AI-Powered Spec Ad Generation
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Your mini creative
            <br />
            <span className="gradient-text">agency in a browser</span>
          </h1>

          <p className="text-lg md:text-xl text-[var(--color-muted)] max-w-2xl mx-auto mb-10 leading-relaxed">
            Turn any brand or product description into a 30-second AI-generated
            spec advertisement — complete with creative brief, storyboard,
            voiceover, and rendered MP4.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/create" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
              <Play className="h-5 w-5" />
              Create Your First Spec Ad
            </Link>
            <Link href="/pricing" className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
              View Pricing
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-16 mx-auto max-w-sm">
            <div className="card-elevated glow-accent overflow-hidden">
              <div className="aspect-[9/16] bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-surface)] flex items-center justify-center">
                <div className="text-center space-y-3">
                  <Film className="h-12 w-12 text-[var(--color-accent)] mx-auto" />
                  <p className="text-sm text-[var(--color-muted)]">30s · 9:16 · Spec Ad Preview</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <h2 className="text-3xl font-bold text-center mb-4">How it works</h2>
        <p className="text-center text-[var(--color-muted)] mb-12 max-w-xl mx-auto">
          Five steps from brand description to shareable spec ad video.
        </p>
        <div className="grid gap-4 max-w-2xl mx-auto">
          {steps.map((step, i) => (
            <div key={i} className="card flex items-center gap-4 p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-accent)] text-sm font-bold shrink-0">
                {i + 1}
              </span>
              <span className="text-sm">{step}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 border-t border-[var(--color-border-subtle)]">
        <h2 className="text-3xl font-bold text-center mb-12">Everything you need</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="card p-6 space-y-3">
                <Icon className="h-6 w-6 text-[var(--color-accent)]" />
                <h3 className="font-semibold">{feature.title}</h3>
                <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 text-center">
        <div className="card-elevated p-12 glow-accent">
          <h2 className="text-3xl font-bold mb-4">Ready to create?</h2>
          <p className="text-[var(--color-muted)] mb-8 max-w-lg mx-auto">
            Start with 10 free credits. No credit card required.
          </p>
          <Link href="/create" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-4">
            <Sparkles className="h-5 w-5" />
            Get Started Free
          </Link>
        </div>
      </section>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}
