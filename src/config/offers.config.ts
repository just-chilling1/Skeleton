import { brand } from "./brand.config";

export const offersConfig = {
  pageTitle: `Offers for ${brand.productName}`,
  pageSubtitle: "Review available offers and choose the next opportunity for your workspace.",
  emptyState: {
    title: "No offers available",
    body: "Offers will appear here when they are configured for your account.",
  },
  labels: {
    browse: "Browse offers",
    select: "Select offer",
    details: "Offer details",
    continue: "Continue",
  },
} as const;

/** Alias for consumers that use the content naming convention. */
export const offersContent = offersConfig;
