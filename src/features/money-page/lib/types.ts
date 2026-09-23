export type MoneyPageTheme = "default" | "soft" | "contrast";

export interface MoneyPageBenefit {
  title: string;
  description: string;
}

export interface MoneyPageFaq {
  question: string;
  answer: string;
}

export interface MoneyPageCopy {
  headline: string;
  subheadline: string;
  productIntro: string;
  overview: string;
  benefits: MoneyPageBenefit[];
  whoFor: string[];
  features: string[];
  pros: string[];
  cons: string[];
  review: string;
  faqs: MoneyPageFaq[];
  finalRecommendation: string;
  ctaLabel: string;
  heroImage?: string;
}

export function isMoneyPageCopy(value: unknown): value is MoneyPageCopy {
  if (!value || typeof value !== "object") return false;
  const copy = value as Record<string, unknown>;
  return (
    typeof copy.headline === "string" &&
    typeof copy.subheadline === "string" &&
    typeof copy.productIntro === "string" &&
    typeof copy.overview === "string" &&
    Array.isArray(copy.benefits) &&
    Array.isArray(copy.whoFor) &&
    Array.isArray(copy.features) &&
    Array.isArray(copy.pros) &&
    Array.isArray(copy.cons) &&
    typeof copy.review === "string" &&
    Array.isArray(copy.faqs) &&
    typeof copy.finalRecommendation === "string" &&
    typeof copy.ctaLabel === "string"
  );
}

export function isMoneyPageTheme(value: unknown): value is MoneyPageTheme {
  return value === "default" || value === "soft" || value === "contrast";
}
