-- Lightweight ephemeral DM inbox for MeRobot (auto-deleted after recipient pulls to localStorage).
-- Deployed via Supabase migration `dm_messages_inbox` on project djrcjazhlomofjoamczl.

create table if not exists public.dm_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null check (char_length(btrim(sender_name)) between 1 and 10),
  sender_color text not null default 'blue' check (sender_color in ('blue','mint','orange','pink','purple','red')),
  body text not null check (char_length(btrim(body)) between 1 and 280),
  created_at timestamptz not null default now(),
  check (sender_id <> recipient_id)
);

create index if not exists dm_messages_recipient_created_idx
  on public.dm_messages (recipient_id, created_at asc);

create index if not exists dm_messages_sender_idx
  on public.dm_messages (sender_id);

alter table public.dm_messages enable row level security;

revoke all on table public.dm_messages from public, anon;
grant select, insert, delete on table public.dm_messages to authenticated;

drop policy if exists "dm_insert_own" on public.dm_messages;
create policy "dm_insert_own" on public.dm_messages
  for insert to authenticated
  with check ((select auth.uid()) = sender_id and sender_id <> recipient_id);

drop policy if exists "dm_select_recipient" on public.dm_messages;
create policy "dm_select_recipient" on public.dm_messages
  for select to authenticated
  using ((select auth.uid()) = recipient_id);

drop policy if exists "dm_delete_recipient" on public.dm_messages;
create policy "dm_delete_recipient" on public.dm_messages
  for delete to authenticated
  using ((select auth.uid()) = recipient_id);
