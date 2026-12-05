-- =========================================================
-- TIMELOCK — SUPABASE SCHEMA & STORAGE SETUP
-- Run this script in your Supabase SQL Editor to enable
-- cloud sync for Photo Memories, Audiobook, and Time Capsules.
-- =========================================================

-- 1. PHOTO MEMORIES TABLE
create table if not exists public.photo_memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  diary_id uuid references public.diaries(id) on delete set null,
  caption text default '',
  memory_date date,
  storage_path text not null,
  image_url text not null,
  created_at timestamptz not null default now()
);

alter table public.photo_memories enable row level security;

create policy "Users can view their own photo memories"
  on public.photo_memories for select
  using (auth.uid() = user_id);

create policy "Users can insert their own photo memories"
  on public.photo_memories for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own photo memories"
  on public.photo_memories for delete
  using (auth.uid() = user_id);


-- 2. AUDIOBOOK / AUDIO MEMORIES TABLE
create table if not exists public.audio_memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  artist text default '',
  category text default 'Audiobook',
  duration integer default 0,
  is_favorite boolean not null default false,
  storage_path text not null,
  audio_url text not null,
  created_at timestamptz not null default now()
);

alter table public.audio_memories enable row level security;

create policy "Users can view their own audio memories"
  on public.audio_memories for select
  using (auth.uid() = user_id);

create policy "Users can insert their own audio memories"
  on public.audio_memories for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own audio memories"
  on public.audio_memories for update
  using (auth.uid() = user_id);

create policy "Users can delete their own audio memories"
  on public.audio_memories for delete
  using (auth.uid() = user_id);


-- 3. TIME CAPSULES TABLE
create table if not exists public.time_capsules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  seal_theme text default 'stardust',
  unlock_at timestamptz not null,
  opened_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.time_capsules enable row level security;

create policy "Users can view their own time capsules"
  on public.time_capsules for select
  using (auth.uid() = user_id);

create policy "Users can insert their own time capsules"
  on public.time_capsules for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own time capsules"
  on public.time_capsules for update
  using (auth.uid() = user_id);

create policy "Users can delete their own time capsules"
  on public.time_capsules for delete
  using (auth.uid() = user_id);


-- 4. STORAGE BUCKETS FOR PHOTOS & AUDIOBOOK
insert into storage.buckets (id, name, public)
values
  ('memory-photos', 'memory-photos', true),
  ('memory-audios', 'memory-audios', true)
on conflict (id) do nothing;

-- Storage policies for memory-photos
create policy "Users can upload own photos"
  on storage.objects for insert
  with check (
    bucket_id = 'memory-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Anyone can read public memory photos"
  on storage.objects for select
  using (bucket_id = 'memory-photos');

create policy "Users can delete own photos"
  on storage.objects for delete
  using (
    bucket_id = 'memory-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policies for memory-audios
create policy "Users can upload own audios"
  on storage.objects for insert
  with check (
    bucket_id = 'memory-audios'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Anyone can read public memory audios"
  on storage.objects for select
  using (bucket_id = 'memory-audios');

create policy "Users can delete own audios"
  on storage.objects for delete
  using (
    bucket_id = 'memory-audios'
    and auth.uid()::text = (storage.foldername(name))[1]
  );


-- =========================================================
-- 5. SHARED COLLAB SPACES (MAX 3 COLLABORATORS)
-- =========================================================

create table if not exists public.shared_spaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  emoji text not null default '✨',
  theme_color text not null default '#d9b8ff',
  invite_code text not null unique,
  max_members integer not null default 3 check (max_members between 2 and 3),
  created_at timestamptz not null default now()
);

create table if not exists public.shared_space_members (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.shared_spaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'Stargazer',
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  unique (space_id, user_id)
);

create table if not exists public.shared_entries (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.shared_spaces(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default 'Stargazer',
  title text not null,
  content text not null,
  mood text default '✨',
  reactions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table if not exists public.shared_photos (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.shared_spaces(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default 'Stargazer',
  caption text default '',
  memory_date date,
  storage_path text not null,
  image_url text not null,
  reactions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Recursion-free membership check helper
create or replace function public.is_space_member(p_space_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.shared_space_members
    where space_id = p_space_id
      and user_id = auth.uid()
  );
$$;

-- Create a space and auto-seat the creator as owner
create or replace function public.create_shared_space(
  p_title text,
  p_emoji text default '✨',
  p_theme_color text default '#d9b8ff',
  p_display_name text default 'Stargazer'
)
returns public.shared_spaces
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_code text;
  v_space public.shared_spaces;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  v_code := 'TL-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.shared_spaces (owner_id, title, emoji, theme_color, invite_code, max_members)
  values (v_user_id, trim(p_title), coalesce(nullif(p_emoji, ''), '✨'), coalesce(nullif(p_theme_color, ''), '#d9b8ff'), v_code, 3)
  returning * into v_space;

  insert into public.shared_space_members (space_id, user_id, display_name, role)
  values (v_space.id, v_user_id, coalesce(nullif(trim(p_display_name), ''), 'Stargazer'), 'owner');

  return v_space;
end;
$$;

-- Join a space by invite code (enforces max 3 members)
create or replace function public.join_shared_space(
  p_invite_code text,
  p_display_name text default 'Stargazer'
)
returns public.shared_spaces
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_space public.shared_spaces;
  v_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_space
  from public.shared_spaces
  where upper(invite_code) = upper(trim(p_invite_code));

  if not found then
    raise exception 'Invite code not found. Double-check with your friend.';
  end if;

  if exists (
    select 1 from public.shared_space_members
    where space_id = v_space.id and user_id = v_user_id
  ) then
    return v_space;
  end if;

  select count(*) into v_count
  from public.shared_space_members
  where space_id = v_space.id;

  if v_count >= v_space.max_members then
    raise exception 'This space already has %/% collaborators.', v_count, v_space.max_members;
  end if;

  insert into public.shared_space_members (space_id, user_id, display_name, role)
  values (v_space.id, v_user_id, coalesce(nullif(trim(p_display_name), ''), 'Stargazer'), 'member');

  return v_space;
end;
$$;

alter table public.shared_spaces enable row level security;
alter table public.shared_space_members enable row level security;
alter table public.shared_entries enable row level security;
alter table public.shared_photos enable row level security;

create policy "Members can view their shared spaces"
  on public.shared_spaces for select
  using (public.is_space_member(id));

create policy "Owner can update shared space"
  on public.shared_spaces for update
  using (auth.uid() = owner_id);

create policy "Owner can delete shared space"
  on public.shared_spaces for delete
  using (auth.uid() = owner_id);

create policy "Members can view fellow collaborators"
  on public.shared_space_members for select
  using (public.is_space_member(space_id));

create policy "Members can leave or owner can remove"
  on public.shared_space_members for delete
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.shared_spaces s
      where s.id = space_id and s.owner_id = auth.uid()
    )
  );

create policy "Members can view shared entries"
  on public.shared_entries for select
  using (public.is_space_member(space_id));

create policy "Members can write shared entries"
  on public.shared_entries for insert
  with check (public.is_space_member(space_id) and auth.uid() = author_id);

create policy "Members can edit shared entries"
  on public.shared_entries for update
  using (public.is_space_member(space_id));

create policy "Members can delete shared entries"
  on public.shared_entries for delete
  using (public.is_space_member(space_id));

create policy "Members can view shared photos"
  on public.shared_photos for select
  using (public.is_space_member(space_id));

create policy "Members can upload shared photos"
  on public.shared_photos for insert
  with check (public.is_space_member(space_id) and auth.uid() = author_id);

create policy "Members can react to shared photos"
  on public.shared_photos for update
  using (public.is_space_member(space_id));

create policy "Members can delete shared photos"
  on public.shared_photos for delete
  using (public.is_space_member(space_id));

insert into storage.buckets (id, name, public)
values ('shared-memories', 'shared-memories', true)
on conflict (id) do nothing;

create policy "Members can upload to shared space folder"
  on storage.objects for insert
  with check (
    bucket_id = 'shared-memories'
    and public.is_space_member(((storage.foldername(name))[1])::uuid)
  );

create policy "Members or public can read shared memories"
  on storage.objects for select
  using (bucket_id = 'shared-memories');

create policy "Members can delete from shared space folder"
  on storage.objects for delete
  using (
    bucket_id = 'shared-memories'
    and public.is_space_member(((storage.foldername(name))[1])::uuid)
  );

