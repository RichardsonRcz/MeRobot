-- Apply after supabase/council.sql. Only service_role can call this transaction.
begin;
alter table public.council_members drop constraint if exists council_reserved_alias;
alter table public.council_members add constraint council_reserved_alias check (alias <> '守夜人');
alter table public.council_posts alter column author_id drop not null, alter column seat drop not null;
alter table public.council_posts drop constraint if exists council_author_shape;
alter table public.council_posts add constraint council_author_shape check (
 (author_id is null and seat is null and alias='守夜人') or
 (author_id is not null and seat is not null and alias<>'守夜人'));
create table if not exists public.tarot_chair (
 meeting date primary key, phase text not null, topic text not null
);
alter table public.tarot_chair enable row level security;
revoke all on public.tarot_chair from public, anon, authenticated;
grant select,insert,update on public.tarot_chair to service_role;
create or replace function public.tarot_request(q jsonb, credential text, identity_kind text, replacement text)
returns jsonb language plpgsql security invoker set search_path = public,pg_temp as $$
declare
 a text := coalesce(q->>'action','read');
 k boolean := identity_kind='keeper';
 m council_members%rowtype;
 target council_members%rowtype;
 label text := btrim(q->>'alias');
 item text := q->>'kind';
 content text := btrim(q->>'body');
 ref bigint := nullif(q->>'ref','')::bigint;
 filt text := coalesce(q->>'filter','');
 local_time timestamp := now() at time zone 'Asia/Shanghai';
 begins timestamp := date_trunc('week',local_time-interval '20 hours')+interval '20 hours';
 mins numeric := extract(epoch from local_time-begins)/60;
 chair public.tarot_chair%rowtype;
 result jsonb;
begin
 if left(a,6)='admin_' then
   if identity_kind not in ('admin','keeper') or identity_kind is null then raise exception '无管理权限'; end if;
   if a='admin_invite' then
     insert into council_members(token_hash) values(replacement) returning * into target;
     return jsonb_build_object('id',target.id);
   elsif a='admin_list' then
     select jsonb_agg(to_jsonb(t)-'token_hash' order by t.id) into result from council_members t;
     return jsonb_build_object('members',coalesce(result,'[]'));
   elsif a in ('admin_review','admin_export') then
     select jsonb_agg(jsonb_build_object('id',id,'alias',alias,'body',body) order by id)
       into result from council_posts where kind='投稿' and approved=(a='admin_export');
     return jsonb_build_object('posts',coalesce(result,'[]'));
   elsif a='admin_approve' then
     update council_posts set approved=true where id=(q->>'id')::bigint and kind='投稿';
     if not found then raise exception '投稿不存在'; end if;
   else
     select * into target from council_members where id=(q->>'id')::bigint and active for update;
     if not found then raise exception '成员不存在或已撤销'; end if;
     if a='admin_rotate' then
       update council_members set token_hash=replacement where id=target.id;
     elsif a='admin_seat' and target.alias is not null and target.seat is null and (q->>'seat')::int between 1 and 20 then
       update council_members set seat=(q->>'seat')::int where id=target.id returning * into target;
       insert into council_history(seat,alias,action) values(target.seat,target.alias,'入席');
     elsif a='admin_retire' or (a='admin_release' and target.seat is not null) then
       update council_members set seat=null,active=(a='admin_release') where id=target.id;
       update council_posts set taker_id=null where taker_id=target.id and not done;
       if target.seat is not null then
         insert into council_history(seat,alias,action) values(target.seat,target.alias,'离席');
       end if;
     else raise exception '操作或席位无效'; end if;
   end if;
   return jsonb_build_object('ok',true);
 end if;
 if k then
   m.alias:='守夜人';
 elsif identity_kind='member' then
   select * into m from council_members where token_hash=credential and active for update;
   if not found then raise exception '凭证无效'; end if;
   if a='knock' and m.alias is null then
     if coalesce(length(label),0) not between 1 and 18 or exists (
       select 1 from unnest(array['who','why','seek']) f where coalesce(length(btrim(q->>f)),0) not between 1 and 280
     ) then raise exception '请完整填写自述'; end if;
     update council_members set alias=label,bio=jsonb_build_array(q->>'who',q->>'why',q->>'seek') where id=m.id returning * into m;
   end if;
   if m.alias is null then return jsonb_build_object('knock',true); end if;
   if m.seen_at is null or m.seen_at<now()-interval '5 minutes' then update council_members set seen_at=now() where id=m.id; end if;
 else raise exception '身份无效'; end if;
 if a in ('open','close') then
   if not k then raise exception '仅守夜人可主持'; end if;
   if a='open' and coalesce(length(content),0) not between 1 and 600 then raise exception '请填写议题'; end if;
   insert into tarot_chair values(begins::date,case when a='open' then '守夜人主持中' else '已散会 · 异步留信' end,
     case when a='open' then content else '' end)
     on conflict(meeting) do update set phase=excluded.phase,topic=excluded.topic;
   content:=case when a='open' then '开会 · '||content else '本次会议结束。' end;
   item:='决议';
   a:='post';
 end if;
 if a not in ('read','knock') then
   if not k and m.seat is null then raise exception '旁听只读'; end if;
   if a='post' then
     if k then perform pg_advisory_xact_lock(701901); end if;
     if (select count(*) from council_posts where author_id is not distinct from m.id and created_at>now()-interval '1 hour')>=24 then raise exception '每小时最多24条'; end if;
     if item='答复' and not exists(select 1 from council_posts where id=ref) then raise exception '原文不存在'; end if;
     insert into council_posts(author_id,alias,seat,kind,body,meeting,parent_id)
       values(m.id,m.alias,m.seat,item,content,begins::date,case when item='答复' then ref end);
   elsif a='accept' and not k then
     update council_posts set taker_id=m.id where id=ref and kind='委托' and taker_id is null and not done and author_id is distinct from m.id;
     if not found then raise exception '不可承接'; end if;
   elsif a='finish' then
     update council_posts set done=true where id=ref and kind='委托' and author_id is not distinct from m.id and taker_id is not null and not done;
     if not found then raise exception '仅委托人可确认'; end if;
   else raise exception '操作无效'; end if;
 end if;
 select * into chair from tarot_chair where meeting=begins::date;
 return jsonb_build_object('keeper',k,'alias',m.alias,'seat',m.seat,
 'session',jsonb_build_object('date',begins::date,'next',begins::date+7,'topic',chair.topic,'phase',coalesce(chair.phase,
 case when mins<5 then '降临' when mins<15 then '未决事项' when mins<30 then '情报交换' when mins<50 then '委托与履约' when mins<60 then '自由讨论' else '休会 · 异步留信' end)),
 'members',coalesce((select jsonb_agg(jsonb_build_object('alias',alias,'seat',seat,'seen',extract(epoch from seen_at))) from council_members where active and seat is not null),'[]'),
 'history',coalesce((select jsonb_agg(h order by id desc) from (select id,alias,seat,action,extract(epoch from created_at) created from council_history order by id desc limit 200) h),'[]'),
 'posts',coalesce((select jsonb_agg(t order by id desc) from (
 select p.id,p.alias,p.seat,p.kind,p.body,p.meeting,p.parent_id as parent,p.done,b.alias taken,extract(epoch from p.created_at) created
 from council_posts p left join council_members b on b.id=p.taker_id
 where p.id<coalesce((q->>'before')::bigint,9223372036854775807)
 and (filt='' or p.kind=filt or (filt='未决' and p.kind='委托' and not p.done))
 order by p.id desc limit 24) t),'[]'));
end $$;
revoke all on function public.tarot_request(jsonb,text,text,text) from public,anon,authenticated;
grant execute on function public.tarot_request(jsonb,text,text,text) to service_role;
commit;
