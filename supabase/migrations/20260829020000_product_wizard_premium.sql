-- Product wizard + premium union tables

create table if not exists public.product_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  niche text not null default '',
  status text not null default 'draft',
  outline jsonb not null default '[]'::jsonb,
  book_content text not null default '',
  sales_page_html text not null default '',
  slug text not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);

create table if not exists public.saved_niches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  niche text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.premium_templates (
  id serial primary key,
  niche text not null,
  product_name text not null,
  template_name text not null,
  content jsonb not null default '{}'::jsonb,
  seeded boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.premium_clones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id integer references public.premium_templates(id) on delete set null,
  affiliate_link text,
  site_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.recurring_articles (
  id serial primary key,
  niche text not null,
  title text not null,
  excerpt text,
  angle text,
  body_html text not null default '',
  seeded boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.user_recurring_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  article_id integer not null references public.recurring_articles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, article_id)
);

create table if not exists public.license_rights_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  message text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.dfy_profit_campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  affiliate_link text not null,
  niche text not null,
  sales_page_html text not null default '',
  article_html text not null default '',
  posts jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.user_premium_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  protector_score integer not null default 72,
  protector_verified boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.product_projects enable row level security;
alter table public.saved_niches enable row level security;
alter table public.premium_clones enable row level security;
alter table public.user_recurring_saves enable row level security;
alter table public.license_rights_requests enable row level security;
alter table public.dfy_profit_campaigns enable row level security;
alter table public.user_premium_settings enable row level security;

create policy "product_projects_owner" on public.product_projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "saved_niches_owner" on public.saved_niches for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "premium_clones_owner" on public.premium_clones for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_recurring_saves_owner" on public.user_recurring_saves for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "license_rights_owner" on public.license_rights_requests for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "dfy_profit_owner" on public.dfy_profit_campaigns for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "premium_settings_owner" on public.user_premium_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "premium_templates_read" on public.premium_templates for select using (true);
create policy "recurring_articles_read" on public.recurring_articles for select using (true);

insert into public.premium_templates (niche, product_name, template_name, content)
select * from (values
  ('Weight Loss', 'Lean Reset Blueprint', 'High-converting sales page', '{"headline":"Reset your metabolism in 14 days","cta":"Get instant access"}'::jsonb),
  ('Make Money Online', 'Income Launch Kit', 'Affiliate starter funnel', '{"headline":"Launch your first online income stream","cta":"Start today"}'::jsonb),
  ('Health & Fitness', 'Daily Energy Protocol', 'Wellness offer page', '{"headline":"Feel stronger without extreme diets","cta":"Unlock the guide"}'::jsonb)
) as seed(niche, product_name, template_name, content)
where not exists (select 1 from public.premium_templates limit 1);

insert into public.recurring_articles (niche, title, excerpt, angle, body_html)
select * from (values
  ('Weight Loss', 'How to stay consistent when motivation fades', 'A practical guide for busy adults who want sustainable fat loss.', 'consistency', '<p>Focus on repeatable habits instead of perfection.</p>'),
  ('Make Money Online', 'Three affiliate offers beginners can promote today', 'Simple recurring-commission opportunities with low setup friction.', 'beginner-offers', '<p>Pick one niche, one offer, and one traffic source.</p>'),
  ('Health & Fitness', 'Build a morning routine that actually sticks', 'Energy-first habits for people with limited time.', 'morning-routine', '<p>Start with hydration, movement, and a clear priority list.</p>')
) as seed(niche, title, excerpt, angle, body_html)
where not exists (select 1 from public.recurring_articles limit 1);
