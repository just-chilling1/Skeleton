import { brand } from "./brand.config";

export const dashboardConfig = {
  pageTitle: `Welcome to ${brand.productName}`,
  pageSubtitle: `Your ${brand.productName} workspace is ready.`,
  workflowDescription:
    "Use the navigation to work through your enabled tools, review Training, or contact Support.",
  trainingOnlyDescription:
    "Training and Support are ready. Enable your product features when branding and links are ready.",
} as const;

/** Alias for consumers that use the content naming convention. */
export const dashboardContent = dashboardConfig;
