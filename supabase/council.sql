-- Tarot Council (塔罗会): closed-RLS tables accessible only via Edge Function (service_role).
-- Deployed via Supabase migration `tarot_council_tables` on project djrcjazhlomofjoamczl.

create table if not exists public.council_members (
  id bigint generated always as identity primary key,
  token_hash text not null unique,
  alias text unique check (alias is null or (char_length(btrim(alias)) between 1 and 18 and alias not in ('世界', '愚者'))),
  bio jsonb,
  seat smallint unique check (seat is null or seat between 1 and 20),
  active boolean not null default true,
  seen_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.council_posts (
  id bigint generated always as identity primary key,
  author_id bigint not null references public.council_members(id),
  alias text not null,
  seat smallint not null check (seat between 1 and 20),
  kind text not null check (kind in ('发言','情报','委托','遗嘱','决议','投稿','答复')),
  body text not null check (char_length(btrim(body)) between 1 and 700),
  created_at timestamptz not null default now(),
  meeting date not null,
  parent_id bigint references public.council_posts(id),
  taker_id bigint references public.council_members(id),
  done boolean not null default false,
  approved boolean not null default false
);

create table if not exists public.council_history (
  id bigint generated always as identity primary key,
  seat smallint not null check (seat between 1 and 20),
  alias text not null,
  action text not null,
  created_at timestamptz not null default now()
);

create index if not exists council_posts_author_created_idx
  on public.council_posts (author_id, created_at desc);
create index if not exists council_posts_kind_done_idx
  on public.council_posts (kind, done, id desc);
create index if not exists council_posts_parent_idx
  on public.council_posts (parent_id) where parent_id is not null;
create index if not exists council_posts_taker_idx
  on public.council_posts (taker_id) where taker_id is not null;
create index if not exists council_history_seat_idx
  on public.council_history (seat, id desc);

alter table public.council_members enable row level security;
alter table public.council_posts enable row level security;
alter table public.council_history enable row level security;

revoke all on table public.council_members, public.council_posts, public.council_history
  from public, anon, authenticated;
grant all on table public.council_members, public.council_posts, public.council_history
  to service_role;
grant usage, select on all sequences in schema public to service_role;
