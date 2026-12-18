import type { FeatureId } from "./features.config";

export type NavIconName =
  | "LayoutGrid"
  | "Search"
  | "Brain"
  | "Radar"
  | "MessageSquare"
  | "GraduationCap"
  | "TrendingUp"
  | "Scan"
  | "ScanSearch"
  | "Filter"
  | "Sparkles"
  | "Rocket"
  | "Headphones"
  | "BookOpen"
  | "Link"
  | "Palette"
  | "FolderOpen"
  | "WandSparkles"
  | "PanelTop"
  | "Pin"
  | "BarChart3"
  | "BriefcaseBusiness"
  | "Users"
  | "Mail"
  | "Archive"
  | "Activity"
  | "FileText"
  | "Image"
  | "Images"
  | "Upload"
  | "Package"
  | "Library"
  | "Crown"
  | "Zap"
  | "Infinity"
  | "CalendarClock"
  | "Repeat2"
  | "KeyRound"
  | "ShieldCheck"
  | "CircleHelp";

export interface NavItem {
  path: string;
  label: string;
  icon: NavIconName;
  feature?: FeatureId;
  /** Workflow step index (1-4) for progress bar; omit for non-workflow items */
  workflowStep?: number;
  /** Requires prior workflow steps to be complete (core-workflow only) */
  requiresWorkflowStep?: number;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const homeNav: NavItem = {
  path: "/dashboard",
  label: "Home",
  icon: "LayoutGrid",
};

export const workflowSteps: NavItem[] = [
  { path: "/search", label: "Step 1: Enter Topic", icon: "Search", feature: "core-workflow", workflowStep: 1 },
  { path: "/analysis", label: "Step 2: Check Demand", icon: "Brain", feature: "core-workflow", workflowStep: 2, requiresWorkflowStep: 1 },
  { path: "/radar", label: "Step 3: Find Ads", icon: "Radar", feature: "core-workflow", workflowStep: 3, requiresWorkflowStep: 2 },
  { path: "/replies", label: "Step 4: Create Replies", icon: "MessageSquare", feature: "core-workflow", workflowStep: 4, requiresWorkflowStep: 3 },
];

/** Alternative primary workflow for products that extract from a source. */
export const extractionNav: NavItem[] = [
  { path: "/dashboard", label: "Extraction", icon: "ScanSearch", feature: "extraction-workflow" },
];

/** Blog builder setup and publishing flow. */
export const blogBuilderNav: NavItem[] = [
  { path: "/arm-links", label: "Add Links", icon: "Link", feature: "blog-builder" },
  { path: "/territory", label: "Choose Niche", icon: "Search", feature: "blog-builder" },
  { path: "/theme", label: "Choose Theme", icon: "Palette", feature: "blog-builder" },
  { path: "/deploy", label: "Publish Site", icon: "Rocket", feature: "blog-builder" },
  { path: "/link-vault", label: "Link Vault", icon: "FolderOpen", feature: "blog-builder" },
  { path: "/asset", label: "Asset Library", icon: "Archive", feature: "blog-builder" },
];

/** Asset activation, hosted pages, traffic creation, and measurement. */
export const assetToolsNav: NavItem[] = [
  { path: "/activate", label: "Activate Asset", icon: "WandSparkles", feature: "asset-activator" },
  { path: "/money-page", label: "Money Page", icon: "PanelTop", feature: "money-page" },
  { path: "/traffic/pins", label: "Traffic Pins", icon: "Pin", feature: "traffic-pins" },
  { path: "/results", label: "Results", icon: "BarChart3", feature: "results" },
];

/** B2B offer, lead, and email workflow. */
export const b2bNav: NavItem[] = [
  { path: "/offers", label: "Offers", icon: "BriefcaseBusiness", feature: "b2b-outreach" },
  { path: "/leads", label: "Leads", icon: "Users", feature: "b2b-outreach" },
  { path: "/email-builder", label: "Email Builder", icon: "Mail", feature: "b2b-outreach" },
  { path: "/saved-emails", label: "Saved Emails", icon: "Archive", feature: "b2b-outreach" },
  { path: "/saved-searches", label: "Saved Searches", icon: "Search", feature: "b2b-outreach" },
  { path: "/activity", label: "Activity", icon: "Activity", feature: "b2b-outreach" },
  { path: "/copy-paste", label: "Copy & Paste", icon: "FileText", feature: "b2b-outreach" },
  { path: "/send-instructions", label: "How to Send", icon: "Zap", feature: "b2b-outreach" },
];

/** Article, image, and publishing tools shared by content products. */
export const articleToolsNav: NavItem[] = [
  { path: "/create", label: "Create Article", icon: "FileText", feature: "article-wizard" },
  { path: "/images", label: "Article Images", icon: "Images", feature: "article-images" },
  { path: "/publish", label: "Publish Article", icon: "Upload", feature: "article-publish" },
  { path: "/portfolio", label: "Portfolio", icon: "Library", feature: "portfolio" },
];

export const imageToolsNav: NavItem[] = [
  { path: "/image-forge", label: "Image Forge", icon: "Image", feature: "image-forge" },
];

export const productToolsNav: NavItem[] = [
  { path: "/niche-finder", label: "Niche Finder", icon: "Search", feature: "niche-finder" },
  { path: "/new", label: "New Product", icon: "Package", feature: "product-wizard" },
  { path: "/projects", label: "Projects", icon: "FolderOpen", feature: "product-wizard" },
];

/** Link, bridge, traffic, calculator, and launch tools from affiliate products. */
export const growthToolsNav: NavItem[] = [
  { path: "/link-vault", label: "Money Links", icon: "Link", feature: "money-links-vault" },
  { path: "/launchpad", label: "Launchpad", icon: "Rocket", feature: "launchpad" },
  { path: "/sync", label: "Sync Product", icon: "WandSparkles", feature: "wealth-sync" },
  { path: "/bridges", label: "Bridge Pages", icon: "PanelTop", feature: "wealth-sync" },
  { path: "/traffic", label: "Traffic Hub", icon: "TrendingUp", feature: "traffic-hub" },
  { path: "/calculator", label: "Income Planner", icon: "BarChart3", feature: "income-calculator" },
];

/** Comment-pack variants use the shared create flow and a saved-pack vault. */
export const commentPackNav: NavItem[] = [
  { path: "/create", label: "Create Comment Pack", icon: "MessageSquare", feature: "comment-pack" },
  { path: "/pages", label: "Comment Vault", icon: "Library", feature: "comment-pack" },
  { path: "/share", label: "Link Vault", icon: "Link", feature: "comment-pack" },
];

/** Core sidebar resources — training is feature-gated; support is always on */
export const trainingNav: NavItem = {
  path: "/training",
  label: "Training",
  icon: "GraduationCap",
  feature: "training",
};

export const supportNav: NavItem[] = [
  { path: "/support", label: "Support", icon: "Headphones" },
];

export const coreResourceNav: NavItem[] = [
  trainingNav,
  ...supportNav,
];

export const resourceNav: NavItem[] = [
  { path: "/scale-training", label: "Scale Training", icon: "TrendingUp", feature: "scale-upsell" },
];

export const upgradeNav: NavItem[] = [
  { path: "/recurring", label: "Guaranteed High-Ticket Payouts", icon: "Repeat2", feature: "premium-recurring" },
  { path: "/instant", label: "Instant Income", icon: "Sparkles", feature: "premium-instant" },
  { path: "/autopilot", label: "Automated Profits", icon: "Rocket", feature: "premium-autopilot" },
  { path: "/license-rights", label: "Reseller & License Rights", icon: "KeyRound", feature: "premium-license-rights" },
  { path: "/protector", label: "Cyber Protection", icon: "ShieldCheck", feature: "protector" },
  { path: "/dfy", label: "Done-For-You", icon: "Scan", feature: "premium-dfy" },
  { path: "/dfy-profit", label: "Profit Campaigns", icon: "Crown", feature: "premium-dfy-profit" },
  { path: "/social-payouts", label: "Social Payouts", icon: "Zap", feature: "premium-social" },
  { path: "/infinite", label: "Article Batches", icon: "Infinity", feature: "premium-infinite" },
  { path: "/automation", label: "Publishing Automation", icon: "CalendarClock", feature: "premium-automation" },
  { path: "/accelerator", label: "Growth Accelerator", icon: "TrendingUp", feature: "premium-accelerator" },
];

export const premiumSectionLabel = "Premium Features";

/** Canonical premium union; premium-10x remains an alias of premium-social. */
export const premiumNav = upgradeNav;

/** Feature groups consumed by richer sidebars or product-specific shells. */
export const featureNavGroups: NavGroup[] = [
  { id: "extraction", label: "Extraction", items: extractionNav },
  { id: "blog-builder", label: "Blog Builder", items: blogBuilderNav },
  { id: "asset-tools", label: "Asset Tools", items: assetToolsNav },
  { id: "outreach", label: "Outreach", items: b2bNav },
  { id: "article-tools", label: "Article Tools", items: articleToolsNav },
  { id: "image-tools", label: "Image Tools", items: imageToolsNav },
  { id: "product-tools", label: "Product Tools", items: productToolsNav },
  { id: "growth-tools", label: "Growth Tools", items: growthToolsNav },
  { id: "comment-pack", label: "Comment Tools", items: commentPackNav },
  { id: "premium", label: premiumSectionLabel, items: premiumNav },
];

export const bottomNav: NavItem[] = [
  homeNav,
  trainingNav,
  ...supportNav,
  ...commentPackNav.slice(0, 1),
];

/** Complete navigation model, including built-in support and mobile actions. */
export const navigationGroups: NavGroup[] = [
  { id: "navigation", label: "Navigation", items: [homeNav] },
  { id: "workflow", label: "Workflow", items: workflowSteps },
  ...featureNavGroups,
  { id: "resources", label: "Resources", items: coreResourceNav },
  { id: "more-training", label: "More Training", items: resourceNav },
  { id: "bottom", label: "Quick Access", items: bottomNav },
];
