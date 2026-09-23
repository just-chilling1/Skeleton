import { brand } from "./brand.config";

export const faqConfig = {
  pageTitle: "Frequently Asked Questions",
  pageSubtitle: `Helpful answers for ${brand.productName} members.`,
  sections: [
    {
      title: "Getting started",
      items: [
        {
          q: "How do I get started?",
          a: "Complete onboarding, review Training, and open the enabled tools from the navigation.",
        },
        {
          q: "Where can I find the product workflow?",
          a: "Your configured workflow appears in the navigation after its feature is enabled.",
        },
      ],
    },
    {
      title: "Account and support",
      items: [
        {
          q: "How do I get help?",
          a: "Open Support to review the configured contact options and send a request.",
        },
        {
          q: "Where are my settings stored?",
          a: "Account data is stored in the connected workspace and scoped to your member account.",
        },
      ],
    },
  ],
} as const;

/** Alias for consumers that use the content naming convention. */
export const faqContent = faqConfig;
