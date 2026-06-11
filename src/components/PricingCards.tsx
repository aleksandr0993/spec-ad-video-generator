"use client";

import { Check } from "lucide-react";
import Link from "next/link";

const plans = [
  {
    name: "Starter",
    price: "Free",
    credits: "10 credits",
    description: "Perfect for trying spec ad generation",
    features: [
      "3 spec ad concepts",
      "1 full video generation",
      "9:16 vertical format",
      "Public share page",
      "Brand safety checks",
    ],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Creator",
    price: "$29",
    period: "/month",
    credits: "50 credits",
    description: "For freelancers and solo creators",
    features: [
      "25 spec ad concepts",
      "10 full video generations",
      "Priority generation queue",
      "Download MP4",
      "Custom share pages",
      "All rights modes",
    ],
    cta: "Start Creating",
    highlighted: true,
  },
  {
    name: "Studio",
    price: "$99",
    period: "/month",
    credits: "200 credits",
    description: "For agencies and production teams",
    features: [
      "Unlimited concepts",
      "50 full video generations",
      "Runway & Pika providers",
      "ElevenLabs voice selection",
      "FFmpeg HD export",
      "Priority support",
    ],
    cta: "Contact Sales",
    highlighted: false,
  },
];

export function PricingCards() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {plans.map((plan) => (
        <div
          key={plan.name}
          className={`card-elevated p-8 space-y-6 relative ${
            plan.highlighted ? "border-[var(--color-accent)] glow-accent" : ""
          }`}
        >
          {plan.highlighted && (
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[var(--color-accent)] px-4 py-1 text-xs font-semibold">
              Most Popular
            </span>
          )}

          <div className="space-y-2">
            <h3 className="text-xl font-semibold">{plan.name}</h3>
            <p className="text-sm text-[var(--color-muted)]">{plan.description}</p>
          </div>

          <div>
            <span className="text-4xl font-bold">{plan.price}</span>
            {plan.period && (
              <span className="text-[var(--color-muted)]">{plan.period}</span>
            )}
            <p className="text-sm text-[var(--color-accent)] mt-1">{plan.credits}</p>
          </div>

          <ul className="space-y-3">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-sm">
                <Check className="h-4 w-4 text-[var(--color-success)] mt-0.5 shrink-0" />
                {feature}
              </li>
            ))}
          </ul>

          <Link
            href="/create"
            className={`block text-center py-3 rounded-lg font-semibold transition-all ${
              plan.highlighted
                ? "btn-primary"
                : "btn-secondary"
            }`}
          >
            {plan.cta}
          </Link>
        </div>
      ))}
    </div>
  );
}
