-- Blog builder and extraction workflow storage.
-- All account-owned records are protected by RLS; public reads are limited to live sites/posts.

create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  hobby text not null,
  territory text,
  title text not null,
  tagline text,
  slug text not null unique,
  theme text not null default 'editorial',
  armed_links jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'live')),
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  slug text not null,
  html text not null default '',
  excerpt text,
  meta_description text,
  image_url text,
  image_alt text,
  is_pillar boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'live')),
  views integer not null default 0,
  created_at timestamptz not null default now(),
  unique (site_id, slug)
);

create table if not exists public.blog_builder_sessions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  step smallint not null default 0 check (step between 0 and 4),
  hobby text not null default '',
  territory text not null default '',
  theme text not null default 'editorial',
  territory_chosen boolean not null default false,
  links_armed boolean not null default false,
  selected_links jsonb not null default '[]'::jsonb,
  deployed boolean not null default false,
  site_id uuid references public.sites(id) on delete set null,
  site_slug text,
  updated_at timestamptz not null default now()
);

create table if not exists public.link_vault (
  user_id uuid primary key references auth.users(id) on delete cascade,
  links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.extraction_sessions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  step smallint not null default 0 check (step between 0 and 3),
  connected boolean not null default false,
  scanned boolean not null default false,
  extracted boolean not null default false,
  balance numeric not null default 0,
  commissions_found numeric not null default 0,
  opportunities integer not null default 0,
  scan_status text not null default 'idle',
  updated_at timestamptz not null default now()
);

create table if not exists public.affiliate_clicks (
  id uuid primary key default gen_random_uuid(),
  site_id uuid references public.sites(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  link_url text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.blog_scrape_cache (
  url_key text primary key,
  source_url text not null,
  data jsonb not null default '{}'::jsonb,
  fetched_at timestamptz not null default now()
);

alter table public.sites enable row level security;
alter table public.posts enable row level security;
alter table public.blog_builder_sessions enable row level security;
alter table public.link_vault enable row level security;
alter table public.extraction_sessions enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.blog_scrape_cache enable row level security;

drop policy if exists "site owner access" on public.sites;
create policy "site owner access" on public.sites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "public live sites" on public.sites;
create policy "public live sites" on public.sites for select using (status = 'live');
drop policy if exists "post owner access" on public.posts;
create policy "post owner access" on public.posts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "public live posts" on public.posts;
create policy "public live posts" on public.posts for select using (status = 'live');
drop policy if exists "session owner access" on public.blog_builder_sessions;
create policy "session owner access" on public.blog_builder_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "vault owner access" on public.link_vault;
create policy "vault owner access" on public.link_vault for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "extraction owner access" on public.extraction_sessions;
create policy "extraction owner access" on public.extraction_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "click insert access" on public.affiliate_clicks;
create policy "click insert access" on public.affiliate_clicks for insert with check (true);
drop policy if exists "click owner read" on public.affiliate_clicks;
create policy "click owner read" on public.affiliate_clicks for select using (exists (select 1 from public.sites where sites.id = affiliate_clicks.site_id and sites.user_id = auth.uid()));
drop policy if exists "authenticated scrape cache access" on public.blog_scrape_cache;
create policy "authenticated scrape cache access" on public.blog_scrape_cache for all to authenticated using (true) with check (true);
create index if not exists sites_user_created_idx on public.sites(user_id, created_at desc);
create index if not exists posts_site_created_idx on public.posts(site_id, created_at);
create index if not exists clicks_site_created_idx on public.affiliate_clicks(site_id, created_at desc);

