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
      'aetherGate', 'sanctum', 'aerie', 'nexus'
    )
  ),
  constraint robots_interior_valid check (
    interior is null or interior in ('school', 'mall', 'food', 'observatory', 'crystal', 'gallery', 'nexus')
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
