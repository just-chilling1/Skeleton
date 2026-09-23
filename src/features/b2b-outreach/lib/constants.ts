import type { EmailTone, LeadStatus, OfferType } from "./types";

export const DAILY_SEARCH_LIMIT = Number(process.env.NEXT_PUBLIC_DAILY_SEARCH_LIMIT ?? 25);
export const DAILY_EMAIL_LIMIT = Number(process.env.NEXT_PUBLIC_DAILY_EMAIL_LIMIT ?? 10);
export const LEADS_PER_SEARCH = Number(process.env.NEXT_PUBLIC_LEADS_PER_SEARCH ?? 10);

export const INDUSTRIES = [
  "Restaurants & Cafes",
  "Retail Stores",
  "Professional Services",
  "Health & Wellness",
  "Home Services",
  "Automotive",
  "Real Estate",
  "Legal Services",
  "Financial Services",
  "Education & Training",
  "Technology Services",
  "Marketing & Advertising",
  "Construction",
  "Manufacturing",
  "Other",
] as const;

export const OFFER_TYPES: OfferType[] = ["Affiliate Offer", "Service Offer", "Partnership"];

export const EMAIL_TONES: { value: EmailTone; label: string; description: string }[] = [
  { value: "friendly", label: "Friendly", description: "Warm and approachable" },
  { value: "professional", label: "Professional", description: "Formal and business-like" },
  { value: "direct", label: "Direct", description: "Clear and to the point" },
];

export const LEAD_STATUS: Record<LeadStatus, { label: string; className: string }> = {
  allocated: { label: "Allocated", className: "text-sky-300 bg-sky-400/10" },
  used: { label: "Used", className: "text-emerald-300 bg-emerald-400/10" },
  invalid: { label: "Invalid", className: "text-red-300 bg-red-400/10" },
};

export const ACTIVITY_ACTIONS: Record<string, { label: string }> = {
  lead_allocated: { label: "Lead acquired" },
  email_generated: { label: "Email generated" },
  email_saved: { label: "Email saved" },
  offer_created: { label: "Offer created" },
  offer_updated: { label: "Offer updated" },
};

export function normalizedSearchKey(industry: string, location: string) {
  return `${industry.trim().toLowerCase().replace(/\s+/g, " ")}|${location
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")}`;
}
