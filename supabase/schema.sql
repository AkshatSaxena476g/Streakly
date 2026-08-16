-- ============================================================================
-- Streakly — database schema
-- Run this once in the Supabase SQL editor (Dashboard -> SQL Editor -> New query).
-- It is written to be safe to re-run on a fresh project.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Profiles: mirrors auth.users so each user has a display_name.
-- Rows are auto-created by the trigger below whenever a user signs up.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Tasks: one row per habit. start_date..end_date is the task period and
-- duration is the total number of days in it.
-- ---------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  description text not null default '',
  start_date date not null,
  end_date date not null,
  duration integer not null check (duration > 0 and duration <= 3650),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create index if not exists tasks_user_id_idx on public.tasks (user_id);

-- Keep updated_at fresh whenever a task row changes.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Task completions: one row per completed day. An absent row means the day
-- is pending or missed — the app computes that from the calendar, not from
-- stored "false" rows. unique (task_id, date) prevents double-completing.
-- ---------------------------------------------------------------------------
create table if not exists public.task_completions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  date date not null,
  completed boolean not null default true,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (task_id, date)
);

create index if not exists completions_task_date_idx
  on public.task_completions (task_id, date);

-- ---------------------------------------------------------------------------
-- Row Level Security: every table is private to its owner. Even if someone
-- guesses another user's task id, the policies below return no rows.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.task_completions enable row level security;

drop policy if exists "profiles are private" on public.profiles;
create policy "profiles are private"
  on public.profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "users manage own tasks" on public.tasks;
create policy "users manage own tasks"
  on public.tasks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "users manage own completions" on public.task_completions;
create policy "users manage own completions"
  on public.task_completions
  for all
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Grants: let the anon (logged-out) and authenticated (logged-in) Postgres
-- roles use these tables through Supabase's PostgREST API. RLS still enforces
-- that users can only reach their own data.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant all on public.profiles, public.tasks, public.task_completions
  to anon, authenticated;
