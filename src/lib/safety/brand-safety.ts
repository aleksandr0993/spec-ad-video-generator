import type { BrandBriefInput, SafetyCheckResult } from "@/types";

const KNOWN_BRANDS = [
  "nike", "adidas", "apple", "google", "amazon", "coca-cola", "cocacola",
  "pepsi", "mcdonalds", "starbucks", "tesla", "bmw", "mercedes", "gucci",
  "louis vuitton", "chanel", "disney", "netflix", "spotify", "uber",
  "airbnb", "samsung", "sony", "microsoft", "meta", "facebook", "instagram",
  "tiktok", "youtube", "twitter", "x.com", "red bull", "redbull",
];

const RISKY_PATTERNS = [
  { pattern: /official\s+(ad|advertisement|commercial|campaign)/i, risk: "fake official ad" },
  { pattern: /real\s+brand/i, risk: "real brand impersonation" },
  { pattern: /use\s+(the\s+)?logo/i, risk: "logo usage" },
  { pattern: /official\s+logo/i, risk: "logo usage" },
  { pattern: /trademark/i, risk: "trademark usage" },
  { pattern: /celebrity|famous\s+person|influencer/i, risk: "celebrity voice/image" },
  { pattern: /endorsed\s+by/i, risk: "misleading claims" },
  { pattern: /sponsored\s+by/i, risk: "misleading claims" },
  { pattern: /#\d+\s*best|world'?s\s*#?\s*1|number\s*one\s+in/i, risk: "misleading claims" },
  { pattern: /just\s+like\s+(the\s+)?real/i, risk: "real brand impersonation" },
  { pattern: /impersonat/i, risk: "real brand impersonation" },
];

function detectKnownBrand(text: string): string | null {
  const lower = text.toLowerCase();
  for (const brand of KNOWN_BRANDS) {
    if (lower.includes(brand)) return brand;
  }
  return null;
}

function sanitizeForBrandStudy(input: BrandBriefInput, detectedBrand: string | null): BrandBriefInput {
  const fictionalName = detectedBrand
    ? `Concept-${detectedBrand.charAt(0).toUpperCase()}${detectedBrand.slice(1)}`
    : `Concept-${input.brand_name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12) || "Brand"}`;

  return {
    ...input,
    brand_name: fictionalName,
    brand_description: input.brand_description
      .replace(new RegExp(detectedBrand || input.brand_name, "gi"), fictionalName)
      + " [Speculative concept inspired by category trends. No logos, slogans, or official claims.]",
    legal_mode: "brand_study",
  };
}

function sanitizeForFictional(input: BrandBriefInput): BrandBriefInput {
  const safeName = input.brand_name.startsWith("Fictional-")
    ? input.brand_name
    : `Fictional-${input.brand_name}`;

  return {
    ...input,
    brand_name: safeName,
    brand_description: input.brand_description
      + " [Fictional brand for speculative creative exploration.]",
    legal_mode: "fictional_brand",
  };
}

export function runBrandSafetyCheck(input: BrandBriefInput): SafetyCheckResult {
  const risks: string[] = [];
  const combinedText = [
    input.brand_name,
    input.brand_description,
    input.goal,
    input.audience,
  ].join(" ");

  for (const { pattern, risk } of RISKY_PATTERNS) {
    if (pattern.test(combinedText) && !risks.includes(risk)) {
      risks.push(risk);
    }
  }

  const detectedBrand = detectKnownBrand(combinedText);
  if (detectedBrand && input.legal_mode !== "own_brand") {
    risks.push(`references real brand: ${detectedBrand}`);
  }

  if (input.legal_mode === "own_brand") {
    const hasRiskyIntent = risks.some((r) =>
      ["fake official ad", "logo usage", "celebrity voice/image", "misleading claims"].includes(r)
    );
    if (hasRiskyIntent) {
      risks.push("own brand mode cannot include impersonation or misleading claims");
    }
  }

  const isRisky = risks.length > 0;
  let sanitized_input = { ...input };
  let safety_notes = "Request passed safety review.";
  let disclaimer_required = input.legal_mode === "brand_study";

  if (isRisky) {
    if (input.legal_mode === "own_brand") {
      sanitized_input = {
        ...input,
        brand_description: input.brand_description
          + " [Rights confirmed by user. No third-party logos or celebrity likenesses.]",
      };
      safety_notes = `Risks detected but proceeding in Own Brand mode with user rights confirmation: ${risks.join(", ")}`;
    } else if (detectedBrand || input.legal_mode === "brand_study") {
      sanitized_input = sanitizeForBrandStudy(input, detectedBrand);
      safety_notes = `Request rewritten for Brand Study mode. Removed: ${risks.join(", ")}`;
      disclaimer_required = true;
    } else {
      sanitized_input = sanitizeForFictional(input);
      safety_notes = `Request rewritten for Fictional Brand mode. Removed: ${risks.join(", ")}`;
    }
  } else if (input.legal_mode === "brand_study") {
    disclaimer_required = true;
    safety_notes = "Brand Study mode — speculative concept with disclaimer.";
  }

  return {
    is_risky: isRisky,
    risks,
    sanitized_input,
    disclaimer_required,
    safety_notes,
  };
}
