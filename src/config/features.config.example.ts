import type { FeatureId } from "./features.config";

/**
 * Optional feature presets — copy one list into enabledFeatures in features.config.ts.
 * Core skeleton is auth, the app shell, theme, and shared UI. Every module here is opt-in.
 */

/** Affiliate reply workflow product */
export const affiliateWorkflowFeatures: FeatureId[] = [
  "training",
  "core-workflow",
  "extraction-workflow",
  "comment-pack",
  "results",
  "dopamine",
  "scale-upsell",
  "premium-dfy",
  "premium-dfy-profit",
  "premium-instant",
  "premium-autopilot",
  "premium-accelerator",
];

/** SEO article / content site product */
export const contentSiteFeatures: FeatureId[] = [
  "training",
  "blog-builder",
  "article-wizard",
  "article-images",
  "article-publish",
  "asset-activator",
  "portfolio",
  "dopamine",
  "premium-10x",
  "premium-social",
  "premium-infinite",
  "premium-automation",
  "premium-dfy",
  "premium-license-rights",
];

/** Money-site and blog-builder product */
export const moneySiteFeatures: FeatureId[] = [
  "training",
  "blog-builder",
  "money-links-vault",
  "money-page",
  "article-images",
  "article-publish",
  "portfolio",
  "traffic-pins",
  "results",
  "premium-dfy-profit",
  "premium-accelerator",
  "premium-social",
  "premium-license-rights",
];

/** Image + link affiliate product */
export const imageLinkFeatures: FeatureId[] = [
  "training",
  "image-forge",
  "asset-activator",
  "money-links-vault",
  "money-page",
  "launchpad",
  "premium-dfy",
  "premium-dfy-profit",
  "premium-instant",
  "premium-autopilot",
];

/** B2B outreach product */
export const b2bOutreachFeatures: FeatureId[] = [
  "training",
  "b2b-outreach",
  "dopamine",
  "premium-dfy",
  "premium-instant",
  "premium-autopilot",
  "protector",
];

/** Bridge page + traffic product */
export const bridgeTrafficFeatures: FeatureId[] = [
  "training",
  "wealth-sync",
  "traffic-hub",
  "traffic-pins",
  "money-page",
  "income-calculator",
  "results",
  "dopamine",
  "premium-dfy",
  "premium-dfy-profit",
  "premium-recurring",
  "premium-instant",
  "premium-social",
  "protector",
];

/** Asset activation and traffic product */
export const nullPingAssetFeatures: FeatureId[] = [
  "training",
  "asset-activator",
  "money-page",
  "traffic-pins",
  "results",
  "premium-dfy-profit",
  "premium-instant",
  "premium-autopilot",
  "premium-social",
  "protector",
];

/** Comment-pack and outreach product */
export const youtubeCommentFeatures: FeatureId[] = [
  "training",
  "extraction-workflow",
  "comment-pack",
  "results",
  "dopamine",
  "premium-social",
];

/** Digital product launcher */
export const digitalProductFeatures: FeatureId[] = [
  "training",
  "product-wizard",
  "niche-finder",
  "results",
  "dopamine",
  "premium-dfy",
  "premium-instant",
  "premium-autopilot",
  "protector",
];

/** Enable every catalog module (dev / reference only) */
export const allFeaturesExample: FeatureId[] = [
  "training",
  "dopamine",
  "scale-upsell",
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
];
