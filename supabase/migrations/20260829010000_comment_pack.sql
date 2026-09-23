-- YouTube comment-pack workflow storage.
-- Packs are private to their owner unless explicitly shared by slug.
create table if not exists public.comment_packs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  niche text not null,
  destination_url text not null,
  videos jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  share_slug text not null unique,
  is_shared boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists comment_packs_user_created_idx
  on public.comment_packs(user_id, created_at desc);

alter table public.comment_packs enable row level security;
drop policy if exists "comment pack owner access" on public.comment_packs;
create policy "comment pack owner access"
  on public.comment_packs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
drop policy if exists "public shared comment packs" on public.comment_packs;
create policy "public shared comment packs"
  on public.comment_packs for select
  using (is_shared = true);

-- Reuse the existing specialist-popup event pipeline for all lightweight
-- engagement events instead of introducing a duplicate tracker.
alter table public.specialist_popup_events
  add column if not exists pack_slug text,
  add column if not exists target_url text;

alter table public.specialist_popup_events
  drop constraint if exists specialist_popup_events_event_check;
alter table public.specialist_popup_events
  add constraint specialist_popup_events_event_check
  check (event in (
    'cta_call_click',
    'popup_open',
    'comment_pack_open',
    'comment_pack_click',
    'comment_pack_copy'
  ));

create index if not exists specialist_popup_events_pack_slug_idx
  on public.specialist_popup_events (pack_slug, created_at desc);
