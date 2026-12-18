export const support = {
  email: "support@example.com",
  /** In-app contact form anchor on the support page */
  contactUrl: "/support#contact",
  helpCenterUrl: "",
  headline: "Need Help?",
  pageTitle: "Support",
  pageSubtitle: "Documentation and assistance resources",
  subcopy: "Our support team is here for you 24/7",
  ctaLabel: "Contact Support",
  formTitle: "Contact Support",
  replyTimePrefix: "We usually reply within about 2 hours — allow",
  replyTimeHighlight: "24–48 hours",
  replyTimeSuffix: "during busy periods.",
  emailLabel: "Your email",
  emailPlaceholder: "you@example.com",
  messageLabel: "Your message",
  messagePlaceholder: "Tell us what you need help with...",
  noteText: "We reply to the email above. Check spam or junk if you don't hear back within 48 hours.",
  submitLabel: "Send message",
  fallbackLabel: "Form not working? Copy our support email:",
  floatingWidget: {
    label: "Need help?",
    panelTitle: "Need help?",
    panelSubtitle: "Send us a message — we typically reply within 2 hours",
    ariaLabel: "Need help? Contact support",
  },
  stats: [
    { icon: "clock", label: "Avg response", highlight: "under 2 hours", highlightClass: "text-success" },
    { icon: "star", label: "4.9/5 support rating" },
    { icon: "shield", label: "98% satisfaction rate" },
  ],
  refundPolicy: {
    title: "Refund Policy",
    subtitle: "Satisfaction guarantee terms",
    items: [
      {
        title: "30-Day Guarantee",
        body: "Full refund available within 30 days of purchase. No questions asked.",
      },
      {
        title: "Request Procedure",
        body: "Email our support team with your account email and purchase date. We will confirm receipt and begin processing.",
      },
      {
        title: "Processing Timeline",
        body: "Refunds are typically processed within 5–7 business days. You will receive confirmation once complete.",
      },
    ],
  },
} as const;
