-- ─────────────────────────────────────────────────────────────────────────────
-- Portfolio initial schema
-- Tables: profiles, guestbook_entries, guestbook_likes, contact_messages,
--         analytics_events, portfolio_admins
-- Includes RLS policies, updated_at triggers, new-user profile bootstrap and
-- the aggregate-only portfolio_analytics_summary() RPC.
--
-- Apply with:  supabase db push
-- (or paste into the Supabase SQL editor)
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists pgcrypto;

-- ── Helper: updated_at ───────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Tables ───────────────────────────────────────────────────────────────────

-- Public profile mirror of auth.users (minimal data).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) between 1 and 80),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null check (char_length(trim(author_name)) between 1 and 60),
  author_avatar_url text,
  message text not null check (char_length(trim(message)) between 2 and 500),
  is_approved boolean not null default true,
  is_hidden boolean not null default false,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.guestbook_likes (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.guestbook_entries (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (entry_id, user_id)
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 80),
  email text not null check (char_length(email) between 3 and 160 and position('@' in email) > 1),
  message text not null check (char_length(trim(message)) between 10 and 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null check (char_length(visitor_id) between 16 and 64),
  event_type text not null default 'pageview' check (event_type in ('pageview')),
  path text not null check (char_length(path) between 1 and 300 and left(path, 1) = '/'),
  referrer_host text check (referrer_host is null or char_length(referrer_host) <= 120),
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  note text,
  created_at timestamptz not null default now()
);

-- ── Indexes ──────────────────────────────────────────────────────────────────
create index if not exists guestbook_entries_public_idx
  on public.guestbook_entries (is_approved, is_hidden, is_pinned desc, created_at desc);
create index if not exists guestbook_entries_user_idx
  on public.guestbook_entries (user_id);
create index if not exists guestbook_likes_entry_idx
  on public.guestbook_likes (entry_id);
create index if not exists guestbook_likes_user_idx
  on public.guestbook_likes (user_id);
create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);
create index if not exists contact_messages_unread_idx
  on public.contact_messages (is_read) where is_read = false;
create index if not exists analytics_events_type_created_idx
  on public.analytics_events (event_type, created_at desc);
create index if not exists analytics_events_visitor_idx
  on public.analytics_events (visitor_id);
create index if not exists analytics_events_path_idx
  on public.analytics_events (path);

-- ── updated_at triggers ──────────────────────────────────────────────────────
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists guestbook_entries_set_updated_at on public.guestbook_entries;
create trigger guestbook_entries_set_updated_at
  before update on public.guestbook_entries
  for each row execute function public.set_updated_at();

-- ── New auth user → profile row ──────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(new.raw_user_meta_data ->> 'user_name', ''),
      split_part(coalesce(new.email, 'guest@example.com'), '@', 1)
    ),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'avatar_url', ''),
      nullif(new.raw_user_meta_data ->> 'picture', '')
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Admin predicate (security definer so policies can call it) ───────────────
create or replace function public.is_portfolio_admin(check_user uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.portfolio_admins where user_id = check_user
  );
$$;

revoke all on function public.is_portfolio_admin(uuid) from public;
grant execute on function public.is_portfolio_admin(uuid) to authenticated, service_role;

-- ── Row Level Security ───────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.guestbook_entries enable row level security;
alter table public.guestbook_likes enable row level security;
alter table public.contact_messages enable row level security;
alter table public.analytics_events enable row level security;
alter table public.portfolio_admins enable row level security;

-- Note: the Next.js server uses the service_role key (which bypasses RLS) for
-- guestbook writes, likes, contact persistence and analytics ingestion. These
-- policies protect the data if the publishable (anon) key is ever used
-- directly against the database.

-- profiles -------------------------------------------------------------------
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_portfolio_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

-- guestbook_entries ----------------------------------------------------------
drop policy if exists "guestbook_select_visible" on public.guestbook_entries;
create policy "guestbook_select_visible" on public.guestbook_entries
  for select to anon, authenticated
  using (is_approved = true and is_hidden = false);

drop policy if exists "guestbook_select_own_or_admin" on public.guestbook_entries;
create policy "guestbook_select_own_or_admin" on public.guestbook_entries
  for select to authenticated
  using (user_id = auth.uid() or public.is_portfolio_admin());

drop policy if exists "guestbook_insert_own" on public.guestbook_entries;
create policy "guestbook_insert_own" on public.guestbook_entries
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and is_pinned = false
    and is_approved = true
    and is_hidden = false
  );

drop policy if exists "guestbook_update_own_or_admin" on public.guestbook_entries;
create policy "guestbook_update_own_or_admin" on public.guestbook_entries
  for update to authenticated
  using (user_id = auth.uid() or public.is_portfolio_admin())
  with check (
    public.is_portfolio_admin()
    or (user_id = auth.uid() and is_approved = true and is_hidden = false and is_pinned = false)
  );

drop policy if exists "guestbook_delete_own_or_admin" on public.guestbook_entries;
create policy "guestbook_delete_own_or_admin" on public.guestbook_entries
  for delete to authenticated
  using (user_id = auth.uid() or public.is_portfolio_admin());

-- guestbook_likes ------------------------------------------------------------
drop policy if exists "guestbook_likes_select_visible" on public.guestbook_likes;
create policy "guestbook_likes_select_visible" on public.guestbook_likes
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.guestbook_entries e
      where e.id = entry_id and e.is_approved = true and e.is_hidden = false
    )
    or user_id = auth.uid()
    or public.is_portfolio_admin()
  );

drop policy if exists "guestbook_likes_insert_own" on public.guestbook_likes;
create policy "guestbook_likes_insert_own" on public.guestbook_likes
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.guestbook_entries e
      where e.id = entry_id and e.is_approved = true and e.is_hidden = false
    )
  );

drop policy if exists "guestbook_likes_delete_own" on public.guestbook_likes;
create policy "guestbook_likes_delete_own" on public.guestbook_likes
  for delete to authenticated
  using (user_id = auth.uid());

-- contact_messages / analytics_events ----------------------------------------
-- Intentionally no policies: only the service_role key (server-only) may read
-- or write these tables. RLS therefore denies all anon/authenticated access.

-- portfolio_admins -----------------------------------------------------------
drop policy if exists "portfolio_admins_select_own" on public.portfolio_admins;
create policy "portfolio_admins_select_own" on public.portfolio_admins
  for select to authenticated
  using (user_id = auth.uid());

-- ── Aggregate analytics RPC ─────────────────────────────────────────────────
-- Returns only aggregates (daily counts + window totals + all-time unique
-- visitor count). Raw rows never leave the database through this function.
create or replace function public.portfolio_analytics_summary(p_days integer default 7)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with params as (
    select
      greatest(1, least(coalesce(p_days, 7), 90))::integer as days,
      (date_trunc('day', now() at time zone 'UTC')) as today
  ),
  bounds as (
    select
      days,
      today,
      (today - make_interval(days => days - 1)) as current_start,
      (today - make_interval(days => days * 2 - 1)) as previous_start,
      (today + interval '1 day') as end_exclusive
    from params
  ),
  scoped as (
    select
      a.visitor_id,
      (a.created_at at time zone 'UTC')::date as day,
      a.created_at
    from public.analytics_events a
    cross join bounds b
    where a.event_type = 'pageview'
      and a.created_at >= (b.previous_start at time zone 'UTC')
      and a.created_at < (b.end_exclusive at time zone 'UTC')
  ),
  day_series as (
    select generate_series(
      (select current_start from bounds),
      (select today from bounds),
      interval '1 day'
    )::date as day
  ),
  daily as (
    select
      d.day,
      count(s.visitor_id) as views,
      count(distinct s.visitor_id) as visitors
    from day_series d
    left join scoped s on s.day = d.day
    group by d.day
  ),
  days_json as (
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'date', to_char(day, 'YYYY-MM-DD'),
          'views', views,
          'visitors', visitors
        )
        order by day
      ),
      '[]'::jsonb
    ) as value
    from daily
  ),
  current_window as (
    select
      count(s.visitor_id) as views,
      count(distinct s.visitor_id) as visitors
    from scoped s
    cross join bounds b
    where s.day >= b.current_start
  ),
  previous_window as (
    select
      count(s.visitor_id) as views,
      count(distinct s.visitor_id) as visitors
    from scoped s
    cross join bounds b
    where s.day >= b.previous_start and s.day < b.current_start
  ),
  all_time as (
    select count(distinct visitor_id) as visitors
    from public.analytics_events
    where event_type = 'pageview'
  )
  select jsonb_build_object(
    'days', (select value from days_json),
    'current', jsonb_build_object(
      'views', (select coalesce(views, 0) from current_window),
      'visitors', (select coalesce(visitors, 0) from current_window)
    ),
    'previous', jsonb_build_object(
      'views', (select coalesce(views, 0) from previous_window),
      'visitors', (select coalesce(visitors, 0) from previous_window)
    ),
    'totalVisitors', (select coalesce(visitors, 0) from all_time)
  );
$$;

revoke all on function public.portfolio_analytics_summary(integer) from public;
grant execute on function public.portfolio_analytics_summary(integer) to anon, authenticated, service_role;

-- ── Grants (defense in depth; RLS still applies) ─────────────────────────────
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.guestbook_entries to authenticated;
grant select on public.guestbook_entries to anon;
grant select, insert, update, delete on public.guestbook_likes to authenticated;
grant select on public.guestbook_likes to anon;
grant select on public.portfolio_admins to authenticated;
grant all on public.profiles, public.guestbook_entries, public.guestbook_likes,
  public.contact_messages, public.analytics_events, public.portfolio_admins
  to service_role;
