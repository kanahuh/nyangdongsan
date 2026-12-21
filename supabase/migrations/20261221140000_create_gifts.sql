-- 모두가 함께 보는 선물 (S14·S17·S22, Q2·Q3·Q12·Q13·Q19)
-- 보낸 사람을 구분하는 값은 저장하지 않는다. 등록한 보호자일 때만 '콩이네' 같은 표시 이름을 남긴다.
create table public.gifts (
  id            uuid primary key,
  cat_id        uuid references public.cats (id) on delete cascade,
  resident      text check (resident in ('jam', 'gon', 'ses', 'ral')),
  kind          text not null check (kind in ('churu', 'house', 'scratch', 'mouse', 'peanut', 'bowl')),
  variant       smallint not null default 0 check (variant between 0 and 2),
  sender_label  text check (char_length(sender_label) between 2 and 11),
  placed_at     timestamptz not null default now(),
  check (num_nonnulls(cat_id, resident) = 1)
);
comment on table  public.gifts is '아이가 받은 선물. 화면에서 사라져도 기록은 남긴다.';
comment on column public.gifts.resident is '처음부터 있던 네 아이. 등록한 아이는 cat_id를 쓴다.';
create index gifts_placed_idx on public.gifts (placed_at desc);
create index gifts_cat_idx on public.gifts (cat_id, kind, placed_at desc);
create index gifts_resident_idx on public.gifts (resident, kind, placed_at desc);
alter table public.gifts enable row level security;
revoke all on table public.gifts from public, anon, authenticated;
grant select, insert, update, delete on table public.gifts to service_role;

-- 최근 7일 동안 받은 선물을 아이와 종류마다 가장 최근 한 건씩 준다.
-- 새 츄르를 먹는 중에도 앞서 먹은 기록이 이어지도록 다 먹은 츄르 한 건을 더한다.
-- 시계가 다른 기기도 같게 보도록 시각 대신 지난 시간(초)을 보낸다.
create function public.meadow_gifts() returns jsonb
language sql stable security invoker set search_path = ''
as $$
  with live as (
    select g.id, coalesce('guest-' || g.cat_id::text, 'resident-' || g.resident) as owner,
           g.kind, g.variant, g.sender_label, g.placed_at
    from public.gifts g left join public.cats c on c.id = g.cat_id
    where g.placed_at > now() - interval '7 days' and (g.resident is not null or not c.hidden)
  ), latest as (
    (select distinct on (owner, kind) * from live order by owner, kind, placed_at desc)
    union
    (select distinct on (owner) * from live
     where kind = 'churu' and placed_at <= now() - interval '3 minutes' order by owner, placed_at desc)
  ), recent as (select * from latest order by placed_at desc limit 500)
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'owner', owner, 'kind', kind, 'variant', variant, 'from', sender_label,
    'age', floor(extract(epoch from now() - placed_at))) order by placed_at desc), '[]'::jsonb)
  from recent
$$;

-- 같은 아이에게 같은 선물을 10초 안에 또 두면 앞의 한 건으로 묶는다.
create function public.give_gift(
  p_id uuid, p_cat uuid, p_resident text, p_kind text, p_variant smallint, p_guardian text
) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  prev public.gifts;
  label text;
begin
  perform pg_advisory_xact_lock(hashtext('nyang.give_gift'), hashtext(coalesce(p_cat::text, p_resident)));
  if p_cat is not null and not exists (select 1 from public.cats where id = p_cat and not hidden) then
    return jsonb_build_object('status', 'missing');
  end if;
  select * into prev from public.gifts where id = p_id;
  if not found then
    select * into prev from public.gifts
    where cat_id is not distinct from p_cat and resident is not distinct from p_resident
      and kind = p_kind and placed_at > now() - interval '10 seconds'
    order by placed_at desc limit 1;
  end if;
  if found then
    return jsonb_build_object('status', 'existing', 'id', prev.id, 'from', prev.sender_label);
  end if;
  if p_guardian is not null then
    select name || '네' into label from public.cats
    where guardian = p_guardian and not hidden order by seq limit 1;
  end if;
  insert into public.gifts (id, cat_id, resident, kind, variant, sender_label)
  values (p_id, p_cat, p_resident, p_kind, p_variant, label);
  return jsonb_build_object('status', 'created', 'id', p_id, 'from', label);
end $$;
revoke all on function public.meadow_gifts() from public, anon, authenticated;
revoke all on function public.give_gift(uuid,uuid,text,text,smallint,text) from public, anon, authenticated;
grant execute on function public.meadow_gifts() to service_role;
grant execute on function public.give_gift(uuid,uuid,text,text,smallint,text) to service_role;
