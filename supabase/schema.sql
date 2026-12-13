-- ============================================================================
-- Vreyan & the Continent of Lausier — Supabase PostgreSQL Schema
-- ============================================================================
-- Run this script in the Supabase SQL Editor to provision the four core tables
-- and enable public read-only Row Level Security (RLS) policies.

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. lexicon_entries
-- ----------------------------------------------------------------------------
create table if not exists public.lexicon_entries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  headword text not null,
  ipa text not null,
  pos text not null check (
    pos in (
      'n.', 'prop.n.', 'v.', 'adv.', 'adj.', 'conj.', 'postp.', 'num.',
      'interj.', 'clf.', 'pref.', 'suff.', 'hon.', 'part.',
      'dem.pron.', 'interrog.pron.', 'interrog.adv.', 'pron.'
    )
  ),
  definitions jsonb not null default '[]'::jsonb,
  etymology text,
  example jsonb,
  see_also text[] not null default '{}'::text[],
  audio_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_lexicon_entries_slug on public.lexicon_entries (slug);
create index if not exists idx_lexicon_entries_pos on public.lexicon_entries (pos);
create index if not exists idx_lexicon_entries_headword on public.lexicon_entries (lower(headword));

alter table public.lexicon_entries enable row level security;

drop policy if exists "Public read access for lexicon_entries" on public.lexicon_entries;
create policy "Public read access for lexicon_entries"
  on public.lexicon_entries
  for select
  to anon, authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- 2. characters
-- ----------------------------------------------------------------------------
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  vreyan_name text not null,
  title text not null,
  faction text not null,
  region text not null,
  summary text not null,
  portrait_url text,
  accent_color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_characters_slug on public.characters (slug);
create index if not exists idx_characters_region on public.characters (region);

alter table public.characters enable row level security;

drop policy if exists "Public read access for characters" on public.characters;
create policy "Public read access for characters"
  on public.characters
  for select
  to anon, authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- 3. locations
-- ----------------------------------------------------------------------------
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  vreyan_name text not null,
  region text not null,
  category text not null,
  description text not null,
  coordinates jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_locations_slug on public.locations (slug);
create index if not exists idx_locations_region on public.locations (region);

alter table public.locations enable row level security;

drop policy if exists "Public read access for locations" on public.locations;
create policy "Public read access for locations"
  on public.locations
  for select
  to anon, authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- 4. timeline_eras
-- ----------------------------------------------------------------------------
create table if not exists public.timeline_eras (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  vreyan_title text not null,
  date_range text not null,
  sort_order integer not null default 0,
  summary text not null,
  key_events jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_timeline_eras_slug on public.timeline_eras (slug);
create index if not exists idx_timeline_eras_sort_order on public.timeline_eras (sort_order);

alter table public.timeline_eras enable row level security;

drop policy if exists "Public read access for timeline_eras" on public.timeline_eras;
create policy "Public read access for timeline_eras"
  on public.timeline_eras
  for select
  to anon, authenticated
  using (true);
