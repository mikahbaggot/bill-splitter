-- Bill Splitter database setup.
-- Run this once in your Supabase project: Dashboard → SQL Editor → New query.

create table if not exists public.splits (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid()
                     references auth.users (id) on delete cascade,
  label            text,
  bill_cents       integer not null check (bill_cents >= 0),
  tip_percent      numeric not null check (tip_percent >= 0),
  people           integer not null check (people between 1 and 50),
  tip_cents        integer not null check (tip_cents >= 0),
  total_cents      integer not null check (total_cents >= 0),
  per_person_cents integer not null check (per_person_cents >= 0),
  created_at       timestamptz not null default now()
);

create index if not exists splits_user_created_idx
  on public.splits (user_id, created_at desc);

-- Row Level Security: each person can only see and change their own splits.
alter table public.splits enable row level security;

drop policy if exists "Users can view their own splits" on public.splits;
create policy "Users can view their own splits"
  on public.splits for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their own splits" on public.splits;
create policy "Users can add their own splits"
  on public.splits for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own splits" on public.splits;
create policy "Users can delete their own splits"
  on public.splits for delete
  to authenticated
  using ((select auth.uid()) = user_id);
