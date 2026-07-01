-- Run this once in the Supabase SQL Editor (Project > SQL Editor > New query).
-- Safe to re-run: uses IF NOT EXISTS / OR REPLACE where possible.

do $$
begin
  if not exists (select 1 from pg_type where typname = 'media_type') then
    create type media_type as enum ('movie', 'tv', 'game');
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'watch_status') then
    create type watch_status as enum ('to_consume', 'in_progress', 'completed', 'abandoned');
  end if;
end $$;

create table if not exists public.titles (
  id uuid primary key default gen_random_uuid(),

  -- data from the external API (TMDB or RAWG), filled in automatically on add
  media_type media_type not null,
  source text not null,                  -- 'tmdb' | 'rawg'
  source_id text not null,                -- id of the title in the external API
  title text not null,
  release_year integer,
  poster_url text,
  synopsis text,
  genres text[] not null default '{}',
  director text,                          -- movies/tv only
  runtime_minutes integer,                -- movies/tv only
  platforms text[],                       -- games only
  developer text,                         -- games only

  -- personal data, filled in manually by the user
  status watch_status not null default 'to_consume',
  rating smallint check (rating between 1 and 10),
  notes text,
  completed_at date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists titles_media_type_idx on public.titles (media_type);
create index if not exists titles_status_idx on public.titles (status);
create index if not exists titles_release_year_idx on public.titles (release_year);
create index if not exists titles_genres_idx on public.titles using gin (genres);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists titles_set_updated_at on public.titles;
create trigger titles_set_updated_at
  before update on public.titles
  for each row execute function public.set_updated_at();

-- Row Level Security.
-- This is a single-user personal app: access is gated by a shared-password
-- middleware at the application level (see proxy.ts), not by Supabase Auth.
-- The anon key is therefore given full read/write access to this table.
alter table public.titles enable row level security;

drop policy if exists "Allow all for anon" on public.titles;
create policy "Allow all for anon"
  on public.titles
  for all
  to anon
  using (true)
  with check (true);
