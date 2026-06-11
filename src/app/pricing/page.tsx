import { PricingCards } from "@/components/PricingCards";

export const metadata = {
  title: "Pricing — Spec Ad Video Generator",
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-4xl font-bold">Simple, transparent pricing</h1>
        <p className="text-lg text-[var(--color-muted)] max-w-xl mx-auto">
          Start free with 10 credits. Upgrade when you need more spec ad generations.
        </p>
      </div>
      <PricingCards />
    </div>
  );
}
