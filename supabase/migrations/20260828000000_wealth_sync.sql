-- Bridge pages created by the wealth-sync module.
CREATE TABLE IF NOT EXISTS public.bridges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text,
  public_slug text,
  title text NOT NULL,
  description text,
  image_url text,
  affiliate_url text NOT NULL,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  niche text,
  status text NOT NULL DEFAULT 'indexing'
    CHECK (status IN ('indexing', 'live', 'optimizing', 'paused')),
  traffic text NOT NULL DEFAULT '0',
  earnings text NOT NULL DEFAULT '$0.00',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.bridges
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS public_slug text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS content jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS niche text,
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'indexing',
  ADD COLUMN IF NOT EXISTS traffic text DEFAULT '0',
  ADD COLUMN IF NOT EXISTS earnings text DEFAULT '$0.00',
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS bridges_slug_idx
  ON public.bridges (slug) WHERE slug IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS bridges_public_slug_idx
  ON public.bridges (public_slug) WHERE public_slug IS NOT NULL;
CREATE INDEX IF NOT EXISTS bridges_user_created_idx
  ON public.bridges (user_id, created_at DESC);

ALTER TABLE public.bridges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Bridge owners can view their bridges" ON public.bridges;
CREATE POLICY "Bridge owners can view their bridges"
  ON public.bridges FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone can view live bridges" ON public.bridges;
CREATE POLICY "Anyone can view live bridges"
  ON public.bridges FOR SELECT
  USING (status = 'live');

DROP POLICY IF EXISTS "Bridge owners can create bridges" ON public.bridges;
CREATE POLICY "Bridge owners can create bridges"
  ON public.bridges FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Bridge owners can update bridges" ON public.bridges;
CREATE POLICY "Bridge owners can update bridges"
  ON public.bridges FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Bridge owners can delete bridges" ON public.bridges;
CREATE POLICY "Bridge owners can delete bridges"
  ON public.bridges FOR DELETE
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.set_bridge_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_bridges_updated_at ON public.bridges;
CREATE TRIGGER set_bridges_updated_at
  BEFORE UPDATE ON public.bridges
  FOR EACH ROW EXECUTE FUNCTION public.set_bridge_updated_at();
