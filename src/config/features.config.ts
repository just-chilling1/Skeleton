export const FEATURE_IDS = [
  // CORE — resources & engagement
  "training",
  "dopamine",
  "scale-upsell",
  // CORE — workflow modules (enable per product)
  "core-workflow",
  "extraction-workflow",
  "results",
  "image-forge",
  "asset-activator",
  "money-links-vault",
  "money-page",
  "launchpad",
  "article-wizard",
  "blog-builder",
  "article-images",
  "article-publish",
  "portfolio",
  "comment-pack",
  "traffic-pins",
  "b2b-outreach",
  "wealth-sync",
  "traffic-hub",
  "income-calculator",
  "product-wizard",
  "niche-finder",
  // PREMIUM — upsell modules
  "premium-dfy",
  "premium-dfy-profit",
  "premium-instant",
  "premium-autopilot",
  "premium-10x",
  "premium-social",
  "premium-infinite",
  "premium-automation",
  "premium-recurring",
  "premium-accelerator",
  "premium-license-rights",
  "protector",
] as const;

export type FeatureId = (typeof FEATURE_IDS)[number];

export type FeatureTier = "core" | "premium";

export interface FeatureMeta {
  id: FeatureId;
  tier: FeatureTier;
  description: string;
  guide: string;
}

/** Interchangeable IDs retained while product briefs use different names. */
export const FEATURE_ID_ALIASES: Partial<Record<FeatureId, FeatureId>> = {
  "premium-10x": "premium-social",
  "premium-social": "premium-10x",
};

/** Catalog metadata — see .cursor/skills/product-feature-catalog/ */
export const FEATURE_CATALOG: FeatureMeta[] = [
  { id: "training", tier: "core", description: "Training page with videos, FAQ, workflow guide, and launch checklist.", guide: "training-support" },
  { id: "dopamine", tier: "core", description: "Engagement widgets: social proof toasts, earnings counters, popups, trust bar.", guide: "dopamine-engagement" },
  { id: "scale-upsell", tier: "core", description: "External scale-training sales page with video and checkout link.", guide: "scale-training-upsell" },
  { id: "core-workflow", tier: "core", description: "Four-step affiliate workflow: search → analysis → radar → AI replies.", guide: "core-workflow" },
  { id: "extraction-workflow", tier: "core", description: "Extract, filter, and save prospects or conversations from supported sources.", guide: "extraction-workflow" },
  { id: "results", tier: "core", description: "Results dashboard for traffic, content, lead, and conversion progress.", guide: "results" },
  { id: "image-forge", tier: "core", description: "AI image generator for prompts and marketing visuals.", guide: "image-forge" },
  { id: "asset-activator", tier: "core", description: "Turn approved assets into ready-to-publish channel content and CTAs.", guide: "asset-activator" },
  { id: "money-links-vault", tier: "core", description: "Save and manage affiliate links with labels and niches.", guide: "money-links-vault" },
  { id: "money-page", tier: "core", description: "Build a hosted conversion or bridge page around an offer and CTA.", guide: "money-page" },
  { id: "launchpad", tier: "core", description: "Step-by-step launch checklist to publish and monetize.", guide: "launchpad" },
  { id: "article-wizard", tier: "core", description: "AI article creation: niche → headlines → full SEO article.", guide: "article-wizard" },
  { id: "blog-builder", tier: "core", description: "Plan, draft, optimize, and publish SEO blog content from a topic brief.", guide: "blog-builder" },
  { id: "article-images", tier: "core", description: "Generate hero and social images for article drafts.", guide: "article-images" },
  { id: "article-publish", tier: "core", description: "Preview, SEO meta, and publish or export article HTML.", guide: "article-publish" },
  { id: "portfolio", tier: "core", description: "Library of saved drafts and published articles.", guide: "portfolio" },
  { id: "comment-pack", tier: "core", description: "Create reusable batches of helpful, platform-aware comments and replies.", guide: "comment-pack" },
  { id: "traffic-pins", tier: "core", description: "Create and track Pinterest-style pins that send visitors to a target page.", guide: "traffic-pins" },
  { id: "b2b-outreach", tier: "core", description: "B2B stack: offers library → lead finder → AI email builder.", guide: "b2b-outreach" },
  { id: "wealth-sync", tier: "core", description: "Paste affiliate URL → AI builds a hosted bridge/review page.", guide: "wealth-sync" },
  { id: "traffic-hub", tier: "core", description: "Outreach targets and AI comments to drive visitors to bridge pages.", guide: "traffic-hub" },
  { id: "income-calculator", tier: "core", description: "Interactive income projection from traffic and commission inputs.", guide: "income-calculator" },
  { id: "product-wizard", tier: "core", description: "Multi-step digital product wizard: niche → ebook → sales page → publish.", guide: "product-wizard" },
  { id: "niche-finder", tier: "core", description: "Discover sub-niches and jump into product creation.", guide: "niche-finder" },
  { id: "premium-dfy", tier: "premium", description: "Done-for-you vault: pre-made keywords, articles, images, leads, or products.", guide: "premium-dfy" },
  { id: "premium-dfy-profit", tier: "premium", description: "Done-for-you profit campaigns with monetization-ready assets and launch steps.", guide: "premium-dfy-profit" },
  { id: "premium-instant", tier: "premium", description: "Pre-written social posts with images — copy and paste to Facebook.", guide: "premium-instant" },
  { id: "premium-autopilot", tier: "premium", description: "Curated traffic sources checklist with promotion URL tracking.", guide: "premium-autopilot" },
  { id: "premium-10x", tier: "premium", description: "Alias for premium-social: bulk-generate social post variants from one source.", guide: "premium-social" },
  { id: "premium-social", tier: "premium", description: "Bulk-generate social post variants from one article or campaign.", guide: "premium-social" },
  { id: "premium-infinite", tier: "premium", description: "Batch-generate multiple full articles from one niche.", guide: "premium-infinite" },
  { id: "premium-automation", tier: "premium", description: "Schedule articles and posts on a publishing calendar.", guide: "premium-automation" },
  { id: "premium-recurring", tier: "premium", description: "Guaranteed High-Ticket Payouts: recurring-commission offer catalog with income stats.", guide: "premium-recurring" },
  { id: "premium-accelerator", tier: "premium", description: "Advanced growth playbooks that turn a working funnel into a repeatable campaign.", guide: "premium-accelerator" },
  { id: "premium-license-rights", tier: "premium", description: "Reseller and license rights library with usage rights, attribution, and download records.", guide: "premium-license-rights" },
  { id: "protector", tier: "premium", description: "Cyber Protection: account security score and verification trust UI.", guide: "protector" },
];

/** Training plus the default premium set. Every other module stays opt-in. */
export const enabledFeatures: FeatureId[] = [
  "training",
  "premium-recurring",
  "premium-instant",
  "premium-autopilot",
  "premium-license-rights",
  "protector",
];

export function isFeatureEnabled(id: FeatureId): boolean {
  if (enabledFeatures.includes(id)) return true;
  const alias = FEATURE_ID_ALIASES[id];
  return alias ? enabledFeatures.includes(alias) : false;
}

export function getFeatureMeta(id: FeatureId): FeatureMeta | undefined {
  return FEATURE_CATALOG.find((f) => f.id === id);
}
