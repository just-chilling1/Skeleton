import { brand } from "./brand.config";
import { isFeatureEnabled } from "./features.config";
import { socialProof } from "./social-proof.config";

export const launchpadSteps = [
  {
    id: "choose-offer",
    title: "Choose an offer",
    description: `Pick one clear offer to promote through ${brand.productName}.`,
    href: "/link-vault",
  },
  {
    id: "prepare-visual",
    title: "Prepare a visual",
    description: "Create or upload one visual that explains the next action.",
    href: "/image-forge",
  },
  {
    id: "publish",
    title: "Publish your first piece",
    description: "Share a useful post or page with a clear, honest call to action.",
    href: undefined,
  },
  {
    id: "review-results",
    title: "Review the results",
    description: "Check clicks and responses, then improve one thing before repeating.",
    href: "/results",
  },
] as const;

export const launchpadIntegrations = {
  scheduler: {
    enabled: isFeatureEnabled("premium-automation"),
    href: "/automation",
    label: "Publishing reminders",
  },
  socialProof: {
    enabled: socialProof.enabled && socialProof.ticker.messages.length > 0,
    messages: socialProof.ticker.messages,
  },
} as const;
