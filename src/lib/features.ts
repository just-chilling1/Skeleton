import { isFeatureEnabled } from "@/config/features.config";
import {
  workflowSteps,
  extractionNav,
  blogBuilderNav,
  assetToolsNav,
  b2bNav,
  articleToolsNav,
  imageToolsNav,
  productToolsNav,
  growthToolsNav,
  commentPackNav,
  coreResourceNav,
  resourceNav,
  upgradeNav,
  premiumNav,
  supportNav,
  bottomNav,
  featureNavGroups,
  navigationGroups,
  type NavItem,
  type NavGroup,
} from "@/config/navigation.config";

export function filterNav(items: NavItem[]): NavItem[] {
  return items.filter((item) => !item.feature || isFeatureEnabled(item.feature));
}

function filterGroups(groups: NavGroup[]): NavGroup[] {
  return groups
    .map((group) => ({ ...group, items: filterNav(group.items) }))
    .filter((group) => group.items.length > 0);
}

export function getVisibleWorkflowSteps(): NavItem[] {
  return filterNav(workflowSteps);
}

export function getVisibleExtractionNav(): NavItem[] {
  return filterNav(extractionNav);
}

export function getVisibleBlogBuilderNav(): NavItem[] {
  return filterNav(blogBuilderNav);
}

export function getVisibleAssetToolsNav(): NavItem[] {
  return filterNav(assetToolsNav);
}

export function getVisibleB2bNav(): NavItem[] {
  return filterNav(b2bNav);
}

export function getVisibleArticleToolsNav(): NavItem[] {
  return filterNav(articleToolsNav);
}

export function getVisibleImageToolsNav(): NavItem[] {
  return filterNav(imageToolsNav);
}

export function getVisibleProductToolsNav(): NavItem[] {
  return filterNav(productToolsNav);
}

export function getVisibleGrowthToolsNav(): NavItem[] {
  return filterNav(growthToolsNav);
}

export function getVisibleCommentPackNav(): NavItem[] {
  return filterNav(commentPackNav);
}

export function getCoreResourceNav(): NavItem[] {
  return filterNav(coreResourceNav);
}

export function getVisibleResourceNav(): NavItem[] {
  return filterNav(resourceNav);
}

export function getVisibleUpgradeNav(): NavItem[] {
  return filterNav(upgradeNav);
}

export function getVisiblePremiumNav(): NavItem[] {
  return filterNav(premiumNav);
}

export function getVisibleSupportNav(): NavItem[] {
  return filterNav(supportNav);
}

export function getVisibleBottomNav(): NavItem[] {
  return filterNav(bottomNav);
}

export function getVisibleFeatureNavGroups(): NavGroup[] {
  return filterGroups(featureNavGroups);
}

export function getVisibleNavigationGroups(): NavGroup[] {
  return filterGroups(navigationGroups);
}

export function isNavItemLocked(
  item: NavItem,
  workflowProgress: number
): boolean {
  if (!item.requiresWorkflowStep) return false;
  return workflowProgress < item.requiresWorkflowStep;
}

export function getWorkflowProgress(
  pathname: string,
  hasVariations: boolean,
  hasAnalysis: boolean,
  hasSelectedAds: boolean
): number {
  if (pathname === "/replies" && hasSelectedAds) return 4;
  if (pathname === "/radar" || hasSelectedAds) return 3;
  if (pathname === "/analysis" || hasAnalysis) return 2;
  if (pathname === "/search" || hasVariations) return 1;
  return 0;
}
