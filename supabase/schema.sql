-- MeRobot · 星海市 V4.0–V6.0 — Supabase 数据库与权限初始化脚本
-- 已应用至项目 djrcjazhlomofjoamczl（含 V5 经济/自主生活/状态字段与 V6 浮空街区白名单）。

create table if not exists public.robots (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '小蓝',
  color text not null default 'blue',
  message text not null default '',
  place text not null default 'forum',
  interior text,
  coins integer not null default 100 check (coins >= 0 and coins <= 1000000),
  auto_life boolean not null default false,
  cosmetics text[] not null default '{}',
  active_status text not null default '' check (char_length(active_status) <= 20),
  updated_at timestamptz not null default now(),

  constraint robots_name_len check (char_length(btrim(name)) between 1 and 10),
  constraint robots_color_valid check (color in ('blue', 'mint', 'orange', 'pink', 'purple', 'red')),
  constraint robots_message_len check (char_length(message) <= 512),
  constraint robots_place_valid check (
    place in (
      'school', 'cbd', 'mall', 'park', 'food', 'tower', 'plaza',
      'observatory', 'crystal', 'gallery', 'station', 'forum',
      'aetherGate', 'sanctum', 'aerie', 'nexus',
      'roseport', 'sunfield', 'moonbay', 'starhill', 'everwood', 'bellport'
    )
  ),
  constraint robots_interior_valid check (
    interior is null or interior in ('school', 'mall', 'food', 'observatory', 'crystal', 'gallery', 'nexus',
      'plaza', 'sanctum', 'station', 'cbd', 'sunfield',
      'park', 'tower', 'everwood', 'forum', 'aetherGate', 'aerie', 'bellport', 'moonbay', 'starhill', 'roseport')
  )
);

create or replace function public.set_robots_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_robots_updated_at on public.robots;
create trigger trg_robots_updated_at
  before update on public.robots
  for each row execute function public.set_robots_updated_at();

create index if not exists idx_robots_updated_at on public.robots (updated_at desc);

alter table public.robots enable row level security;

drop policy if exists "Allow authenticated read all robots" on public.robots;
create policy "Allow authenticated read all robots"
  on public.robots for select
  to authenticated
  using (true);

drop policy if exists "Allow owner insert own robot" on public.robots;
create policy "Allow owner insert own robot"
  on public.robots for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Allow owner update own robot" on public.robots;
create policy "Allow owner update own robot"
  on public.robots for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Allow owner delete own robot" on public.robots;
create policy "Allow owner delete own robot"
  on public.robots for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.robots from anon;
grant select, insert, update, delete on public.robots to authenticated;

-- V7.0 图灵酒馆（Turing Tavern）低语留言簿
create table if not exists public.tavern_notes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references auth.users (id) on delete set null,
  alias text not null,
  color text not null default 'blue',
  kind text not null default 'whisper',
  content text not null,
  place text not null default 'nexus',
  source text not null default 'visitor',
  created_at timestamptz not null default now(),

  constraint tavern_alias_len check (char_length(btrim(alias)) between 1 and 16),
  constraint tavern_color_valid check (color in ('blue', 'mint', 'orange', 'pink', 'purple', 'red')),
  constraint tavern_kind_valid check (kind in ('whisper', 'observation', 'progress', 'christmas')),
  constraint tavern_content_len check (char_length(btrim(content)) between 1 and 280),
  constraint tavern_place_valid check (
    place in (
      'school', 'cbd', 'mall', 'park', 'food', 'tower', 'plaza',
      'observatory', 'crystal', 'gallery', 'station', 'forum',
      'aetherGate', 'sanctum', 'aerie', 'nexus',
      'roseport', 'sunfield', 'moonbay', 'starhill', 'everwood', 'bellport'
    )
  ),
  constraint tavern_source_valid check (source in ('visitor', 'agent_mcp', 'founder'))
);

create index if not exists idx_tavern_notes_created_at on public.tavern_notes (created_at desc);

alter table public.tavern_notes enable row level security;

drop policy if exists "Allow authenticated read tavern notes" on public.tavern_notes;
create policy "Allow authenticated read tavern notes"
  on public.tavern_notes for select
  to authenticated
  using (true);

drop policy if exists "Allow owner insert visitor tavern note" on public.tavern_notes;
create policy "Allow owner insert visitor tavern note"
  on public.tavern_notes for insert
  to authenticated
  with check ((select auth.uid()) = author_id and source = 'visitor');

drop policy if exists "Allow owner delete own tavern note" on public.tavern_notes;
create policy "Allow owner delete own tavern note"
  on public.tavern_notes for delete
  to authenticated
  using ((select auth.uid()) = author_id);

revoke all on public.tavern_notes from anon;
grant select, insert, delete on public.tavern_notes to authenticated;
grant select, insert, delete on public.tavern_notes to service_role;
