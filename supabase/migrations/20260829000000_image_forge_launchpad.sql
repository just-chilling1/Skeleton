-- Image Forge library and Launchpad progress.
-- Money links intentionally reuse public.link_vault from the shared blog migration.

create table if not exists public.generated_images (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt text not null,
  image_url text not null,
  created_at timestamptz not null default now()
);

create index if not exists generated_images_user_created_idx
  on public.generated_images (user_id, created_at desc);

alter table public.generated_images enable row level security;
drop policy if exists "generated image owner access" on public.generated_images;
create policy "generated image owner access"
  on public.generated_images
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.launchpad_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  completed_steps text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.launchpad_progress enable row level security;
drop policy if exists "launchpad owner access" on public.launchpad_progress;
create policy "launchpad owner access"
  on public.launchpad_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
