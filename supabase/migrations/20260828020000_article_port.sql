-- Article creation, publishing, snippets, and planning tables.
CREATE TABLE IF NOT EXISTS public.articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  niche text,
  affiliate_link text,
  platform text[] NOT NULL DEFAULT '{}',
  tone text NOT NULL DEFAULT 'authoritative',
  length text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  hook text,
  cta text,
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  seo_meta jsonb,
  slug text UNIQUE,
  published_url text,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS body text NOT NULL DEFAULT '';
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS images jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS seo_meta jsonb;
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS slug text;
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS published_url text;
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS published_at timestamptz;
CREATE INDEX IF NOT EXISTS articles_user_created_idx ON public.articles(user_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS articles_slug_idx ON public.articles(slug) WHERE slug IS NOT NULL;

ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Article owners can view articles" ON public.articles;
CREATE POLICY "Article owners can view articles" ON public.articles FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Anyone can view published articles" ON public.articles;
CREATE POLICY "Anyone can view published articles" ON public.articles FOR SELECT USING (status = 'published');
DROP POLICY IF EXISTS "Article owners can create articles" ON public.articles;
CREATE POLICY "Article owners can create articles" ON public.articles FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Article owners can update articles" ON public.articles;
CREATE POLICY "Article owners can update articles" ON public.articles FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Article owners can delete articles" ON public.articles;
CREATE POLICY "Article owners can delete articles" ON public.articles FOR DELETE USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.snippets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  kind text NOT NULL DEFAULT 'snippet' CHECK (kind IN ('snippet', 'cta')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS snippets_user_updated_idx ON public.snippets(user_id, updated_at DESC);
ALTER TABLE public.snippets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Snippet owners can manage snippets" ON public.snippets;
CREATE POLICY "Snippet owners can manage snippets" ON public.snippets FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.scheduled_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  article_id uuid NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'completed', 'cancelled')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS scheduled_posts_user_date_idx ON public.scheduled_posts(user_id, scheduled_at);
ALTER TABLE public.scheduled_posts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Schedule owners can manage scheduled posts" ON public.scheduled_posts;
CREATE POLICY "Schedule owners can manage scheduled posts" ON public.scheduled_posts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
