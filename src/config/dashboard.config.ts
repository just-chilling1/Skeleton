import { brand } from "./brand.config";

export const dashboardConfig = {
  pageTitle: `Welcome to ${brand.productName}`,
  pageSubtitle: `Your ${brand.productName} workspace is ready.`,
  workflowDescription:
    "Use the navigation to work through your enabled tools, review Training, or contact Support.",
  trainingOnlyDescription:
    "Training and Support are ready. Enable your product features when branding and links are ready.",
  setupSteps: [
    {
      title: "Connect Supabase",
      body: "Add the Supabase environment values and run the authentication setup.",
    },
    {
      title: "Customize branding",
      body: "Update the brand, support, promotion, and training configuration files.",
    },
    {
      title: "Add client links",
      body: "Replace placeholder links for support, training, and optional promotions.",
    },
    {
      title: "Enable product features",
      body: "Add the feature IDs for this product to enabledFeatures.",
    },
    {
      title: "Review Training",
      body: "Add training video IDs and client-facing content before launch.",
      href: "/training",
    },
    {
      title: "Review Support",
      body: "Set the support contact details and response information.",
      href: "/support",
    },
  ],
  setupFooter: "Keep this checklist until the product configuration is ready for launch.",
} as const;

/** Alias for consumers that use the content naming convention. */
export const dashboardContent = dashboardConfig;
