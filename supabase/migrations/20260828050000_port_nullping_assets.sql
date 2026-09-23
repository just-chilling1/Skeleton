-- Ported asset activation, hosted money pages, Pinterest pins, and results.
-- Reuses public.sites, public.affiliate_clicks, public.link_vault, and public.bridges.

alter table if exists public.sites
  add column if not exists site_type text default 'blog',
  add column if not exists theme_config jsonb not null default '{}'::jsonb,
  add column if not exists sales_page_json jsonb,
  add column if not exists sales_page_html text,
  add column if not exists product_name text,
  add column if not exists product_url text,
  add column if not exists asset_source text not null default 'blog-builder',
  add column if not exists owner_handle text;

create index if not exists sites_asset_source_idx on public.sites (user_id, asset_source, created_at desc);

create table if not exists public.site_pins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id uuid not null references public.sites(id) on delete cascade,
  batch_id uuid not null,
  idx smallint not null default 0,
  headline text not null default '',
  title text not null,
  description text not null default '',
  keywords text[] not null default '{}',
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists site_pins_user_site_idx on public.site_pins (user_id, site_id, created_at desc);
create index if not exists site_pins_batch_idx on public.site_pins (batch_id);
alter table public.site_pins enable row level security;
drop policy if exists "asset pin owner access" on public.site_pins;
create policy "asset pin owner access" on public.site_pins for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.page_visits (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  pin_id uuid references public.site_pins(id) on delete set null,
  source text,
  country text,
  created_at timestamptz not null default now()
);

create index if not exists page_visits_site_created_idx on public.page_visits (site_id, created_at desc);
alter table public.page_visits enable row level security;
drop policy if exists "asset visit owner read" on public.page_visits;
create policy "asset visit owner read" on public.page_visits for select using (
  exists (select 1 from public.sites where sites.id = page_visits.site_id and sites.user_id = auth.uid())
);

alter table if exists public.affiliate_clicks
  add column if not exists visitor_hash text;

drop function if exists public.record_page_visit(uuid, uuid, text, text);
drop function if exists public.record_page_visit(uuid, uuid, text, text, text);
create or replace function public.record_page_visit(
  p_site_id uuid,
  p_pin_id uuid default null,
  p_source text default null,
  p_country text default null
) returns void
language plpgsql security definer set search_path = public
as $$
begin
  if exists (select 1 from public.sites where id = p_site_id and status = 'live') then
    insert into public.page_visits (site_id, pin_id, source, country)
    values (p_site_id, p_pin_id, left(p_source, 80), left(p_country, 8));
  end if;
end;
$$;

create or replace function public.record_affiliate_click(
  p_site_id uuid,
  p_post_id uuid default null,
  p_link_url text default null
) returns void
language plpgsql security definer set search_path = public
as $$
begin
  if p_link_url is not null
    and exists (select 1 from public.sites where id = p_site_id and status = 'live') then
    insert into public.affiliate_clicks (site_id, post_id, link_url)
    values (p_site_id, p_post_id, left(p_link_url, 2000));
  end if;
end;
$$;

grant execute on function public.record_page_visit(uuid, uuid, text, text) to anon, authenticated;
grant execute on function public.record_affiliate_click(uuid, uuid, text) to anon, authenticated;
