-- ============================================================================
-- Finora — database schema + RLS  (source of truth: Architecture.md §6, §13)
--
-- How to run: Supabase Dashboard → SQL Editor → New query → paste → Run.
-- The script is idempotent — safe to re-run (uses if not exists and
-- drop-if-exists before every policy/trigger).
--
-- Rules.md §12: RLS is enabled on EVERY table before any code touches it.
-- There is no service-role bypass in this project, ever.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

-- profiles: 1:1 with auth.users (row created by the trigger in §4)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- transactions: the core table
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  category text not null,
  amount numeric(12,2) not null check (amount > 0),
  transaction_date date not null,
  description text,
  created_at timestamptz not null default now()
);

-- budgets: one row per user per month ('YYYY-MM')
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  month char(7) not null check (month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  amount numeric(12,2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  unique (user_id, month)
);

-- messages: AI chat thread (table exists either way — Architecture.md A-3)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. Indexes (one query pattern each — Rules.md §11)
-- ----------------------------------------------------------------------------

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, transaction_date desc);

create index if not exists budgets_user_month_idx
  on public.budgets (user_id, month desc);

create index if not exists messages_user_created_idx
  on public.messages (user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 3. Row Level Security — enabled on every table (Rules.md §12)
-- ----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.messages enable row level security;

-- ----------------------------------------------------------------------------
-- 4. Policies — 4 per table (select / insert / update / delete)
--    profiles keys on `id` (1:1 with auth.users); the rest key on `user_id`.
--    drop-if-exists first so the script can be re-run safely.
-- ----------------------------------------------------------------------------

-- profiles
drop policy if exists "own row select" on public.profiles;
create policy "own row select" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "own row insert" on public.profiles;
create policy "own row insert" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "own row update" on public.profiles;
create policy "own row update" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own row delete" on public.profiles;
create policy "own row delete" on public.profiles
  for delete using (auth.uid() = id);

-- transactions
drop policy if exists "own rows select" on public.transactions;
create policy "own rows select" on public.transactions
  for select using (auth.uid() = user_id);

drop policy if exists "own rows insert" on public.transactions;
create policy "own rows insert" on public.transactions
  for insert with check (auth.uid() = user_id);

drop policy if exists "own rows update" on public.transactions;
create policy "own rows update" on public.transactions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows delete" on public.transactions;
create policy "own rows delete" on public.transactions
  for delete using (auth.uid() = user_id);

-- budgets
drop policy if exists "own rows select" on public.budgets;
create policy "own rows select" on public.budgets
  for select using (auth.uid() = user_id);

drop policy if exists "own rows insert" on public.budgets;
create policy "own rows insert" on public.budgets
  for insert with check (auth.uid() = user_id);

drop policy if exists "own rows update" on public.budgets;
create policy "own rows update" on public.budgets
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows delete" on public.budgets;
create policy "own rows delete" on public.budgets
  for delete using (auth.uid() = user_id);

-- messages
drop policy if exists "own rows select" on public.messages;
create policy "own rows select" on public.messages
  for select using (auth.uid() = user_id);

drop policy if exists "own rows insert" on public.messages;
create policy "own rows insert" on public.messages
  for insert with check (auth.uid() = user_id);

drop policy if exists "own rows update" on public.messages;
create policy "own rows update" on public.messages
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows delete" on public.messages;
create policy "own rows delete" on public.messages
  for delete using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 6. Privileges — new Supabase projects do NOT auto-grant table access to the
--    anon/authenticated roles. RLS still gates every row (Rules.md §12).
--    Without these, PostgREST returns 42501 "permission denied" even though
--    the policies are correct.
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to anon, authenticated;
grant select, insert, update, delete on public.transactions to anon, authenticated;
grant select, insert, update, delete on public.budgets to anon, authenticated;
grant select, insert, update, delete on public.messages to anon, authenticated;

-- PostgREST reloads its schema cache after grants/DDL.
notify pgrst, 'reload schema';

-- ----------------------------------------------------------------------------
-- 5. New signups automatically get a profile row.
--    ONE mechanism only (Architecture.md §7): a trigger on auth.users insert.
--    `security definer` runs the insert as the function owner so it works
--    before the new user has a session; `search_path` is pinned for safety.
-- ----------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
