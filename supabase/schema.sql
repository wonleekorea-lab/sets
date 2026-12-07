-- =============================================================
-- SETS cloud sync — table and Row Level Security
-- =============================================================
-- Run once: Supabase dashboard (the SOKUGAN project) > SQL Editor > paste this whole file > Run.
-- Idempotent: running it again is safe.
--
-- Same design as SOKUGAN's sokugan_state:
--   · one row per user, the whole training record as JSONB
--   · merging happens in the app (index.html: mergeState) — sessions and tests are matched by id,
--     the newer edit wins, deleted ids stay deleted. Nothing is ever overwritten wholesale.
--   · rev = optimistic lock. A PATCH only updates the row whose rev it read; if another phone wrote
--     in between, 0 rows change and the app pulls, merges and tries again.
--   · RLS: a signed-in user can touch only their own row. The publishable key in sets-config.js
--     is public by design; without a login it can read nothing.

create table if not exists public.sets_state (
  user_id    uuid        primary key references auth.users(id) on delete cascade,
  state      jsonb       not null default '{}'::jsonb,
  rev        bigint      not null default 1,
  device_id  text,
  updated_at timestamptz not null default now()
);

comment on table public.sets_state is 'SETS training record (one row per user). Merged in the app.';

alter table public.sets_state enable row level security;

drop policy if exists "sets_state_select_own" on public.sets_state;
drop policy if exists "sets_state_insert_own" on public.sets_state;
drop policy if exists "sets_state_update_own" on public.sets_state;
drop policy if exists "sets_state_delete_own" on public.sets_state;

create policy "sets_state_select_own" on public.sets_state for select using (auth.uid() = user_id);
create policy "sets_state_insert_own" on public.sets_state for insert with check (auth.uid() = user_id);
create policy "sets_state_update_own" on public.sets_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sets_state_delete_own" on public.sets_state for delete using (auth.uid() = user_id);

revoke all on public.sets_state from anon;
grant select, insert, update, delete on public.sets_state to authenticated;
-- read-only for the analysis tool on the Mac (tools/fetch-records.js, secret key kept in the Mac's env)
grant select on public.sets_state to service_role;

create or replace function public.sets_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists sets_state_touch on public.sets_state;
create trigger sets_state_touch before update on public.sets_state
  for each row execute function public.sets_touch_updated_at();

-- Check: rowsecurity = true and 4 policies
--   select relname, relrowsecurity from pg_class where relname = 'sets_state';
--   select policyname, cmd from pg_policies where tablename = 'sets_state';
