export type OfferType = "Affiliate Offer" | "Service Offer" | "Partnership";
export type LeadStatus = "allocated" | "used" | "invalid";
export type EmailTone = "friendly" | "professional" | "direct";
export type ActivityAction =
  | "lead_allocated"
  | "email_generated"
  | "email_saved"
  | "offer_created"
  | "offer_updated";

export interface Offer {
  id: string;
  user_id: string;
  name: string;
  description: string;
  link: string | null;
  notes: string | null;
  type: OfferType;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  user_id: string;
  search_id: string | null;
  business_name: string;
  website: string | null;
  email: string;
  location: string;
  industry: string;
  status: LeadStatus;
  allocated_at: string;
  created_at: string;
}

export interface Search {
  id: string;
  user_id: string;
  industry: string;
  location: string;
  normalized_key: string;
  is_saved: boolean;
  last_searched_at: string;
  created_at: string;
  updated_at: string;
}

export interface EmailTemplate {
  id: string;
  user_id: string;
  lead_id: string | null;
  offer_id: string | null;
  subject: string;
  body: string;
  follow_up: string | null;
  tone: EmailTone;
  created_at: string;
  updated_at: string;
  lead?: Lead | null;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: ActivityAction;
  description: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}
