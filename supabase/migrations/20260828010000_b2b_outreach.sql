-- B2B outreach MVP: offers, searches, leads, saved emails, activity, and usage.
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.searches (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  industry text NOT NULL,
  location text NOT NULL,
  normalized_key text NOT NULL,
  is_saved boolean NOT NULL DEFAULT false,
  last_searched_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, normalized_key)
);

CREATE TABLE IF NOT EXISTS public.offers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL,
  link text,
  notes text,
  type text NOT NULL DEFAULT 'Affiliate Offer'
    CHECK (type IN ('Affiliate Offer', 'Service Offer', 'Partnership')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.leads (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  search_id uuid REFERENCES public.searches(id) ON DELETE SET NULL,
  business_name text NOT NULL,
  website text,
  email text NOT NULL,
  location text NOT NULL,
  industry text NOT NULL,
  status text NOT NULL DEFAULT 'allocated'
    CHECK (status IN ('allocated', 'used', 'invalid')),
  allocated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS search_id uuid REFERENCES public.searches(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.email_templates (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  offer_id uuid REFERENCES public.offers(id) ON DELETE SET NULL,
  subject text NOT NULL,
  body text NOT NULL,
  follow_up text,
  tone text NOT NULL DEFAULT 'professional'
    CHECK (tone IN ('friendly', 'professional', 'direct')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  action text NOT NULL
    CHECK (action IN ('lead_allocated', 'email_generated', 'email_saved', 'offer_created', 'offer_updated')),
  description text NOT NULL,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.usage_limits (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT current_date,
  leads_allocated integer NOT NULL DEFAULT 0,
  emails_generated integer NOT NULL DEFAULT 0,
  searches_used integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, date)
);
ALTER TABLE public.usage_limits ADD COLUMN IF NOT EXISTS searches_used integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS searches_user_saved_idx ON public.searches (user_id, is_saved);
CREATE INDEX IF NOT EXISTS leads_search_idx ON public.leads (search_id);
CREATE INDEX IF NOT EXISTS leads_user_allocated_idx ON public.leads (user_id, allocated_at DESC);
CREATE INDEX IF NOT EXISTS email_templates_user_idx ON public.email_templates (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS activity_logs_user_idx ON public.activity_logs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS usage_limits_user_date_idx ON public.usage_limits (user_id, date);

CREATE OR REPLACE FUNCTION public.b2b_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS b2b_searches_updated_at ON public.searches;
CREATE TRIGGER b2b_searches_updated_at BEFORE UPDATE ON public.searches
  FOR EACH ROW EXECUTE FUNCTION public.b2b_set_updated_at();
DROP TRIGGER IF EXISTS b2b_offers_updated_at ON public.offers;
CREATE TRIGGER b2b_offers_updated_at BEFORE UPDATE ON public.offers
  FOR EACH ROW EXECUTE FUNCTION public.b2b_set_updated_at();
DROP TRIGGER IF EXISTS b2b_emails_updated_at ON public.email_templates;
CREATE TRIGGER b2b_emails_updated_at BEFORE UPDATE ON public.email_templates
  FOR EACH ROW EXECUTE FUNCTION public.b2b_set_updated_at();
DROP TRIGGER IF EXISTS b2b_usage_updated_at ON public.usage_limits;
CREATE TRIGGER b2b_usage_updated_at BEFORE UPDATE ON public.usage_limits
  FOR EACH ROW EXECUTE FUNCTION public.b2b_set_updated_at();

ALTER TABLE public.searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_limits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "B2B users can view searches" ON public.searches;
CREATE POLICY "B2B users can view searches" ON public.searches FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "B2B users can create searches" ON public.searches;
CREATE POLICY "B2B users can create searches" ON public.searches FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "B2B users can update searches" ON public.searches;
CREATE POLICY "B2B users can update searches" ON public.searches FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "B2B users can manage offers" ON public.offers;
CREATE POLICY "B2B users can manage offers" ON public.offers FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "B2B users can manage leads" ON public.leads;
CREATE POLICY "B2B users can manage leads" ON public.leads FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "B2B users can manage email templates" ON public.email_templates;
CREATE POLICY "B2B users can manage email templates" ON public.email_templates FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "B2B users can view activity" ON public.activity_logs;
CREATE POLICY "B2B users can view activity" ON public.activity_logs FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "B2B users can create activity" ON public.activity_logs;
CREATE POLICY "B2B users can create activity" ON public.activity_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "B2B users can manage usage" ON public.usage_limits;
CREATE POLICY "B2B users can manage usage" ON public.usage_limits FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
