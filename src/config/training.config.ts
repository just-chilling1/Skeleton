import { brand } from "./brand.config";

export const trainingContent = {
  pageTitle: "Training",
  pageSubtitle: `Video guides, walkthroughs, and FAQ for ${brand.productName} — populate before launch`,
  /** Used by global-top banner, sidebar promos, modal-training, and generation loading ads */
  externalTrainingUrl: "https://example.com/training",
  /** Free-training offer shown on the dashboard and during AI generation */
  freeTrainingAd: {
    badge: "Free Training",
    headline: "Multiply Your Earnings To $1,000 – $5,000 A Day",
    body: `${brand.productName} is powerful — watch this free training to automate your entire workflow and unlock your full potential.`,
    ctaLabel: "Watch The Free Training",
    warning: "Warning: This Will Be Taken Down Soon",
  },
  videos: [
    {
      id: "",
      title: "Video 1 title",
      description: "Add Vimeo ID and copy in training.config.ts",
    },
    {
      id: "",
      title: "Video 2 title",
      description: "Add Vimeo ID and copy in training.config.ts (optional)",
    },
  ],
} as const;
