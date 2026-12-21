-- 쓰다듬기 (S21·S26·S22, Q2·Q12)
-- 누가 쓰다듬었는지 저장하지 않고 횟수도 화면에 보이지 않는다.
create table public.pets (
  id         bigint generated always as identity primary key,
  cat_id     uuid references public.cats (id) on delete cascade,
  resident   text check (resident in ('jam', 'gon', 'ses', 'ral')),
  petted_at  timestamptz not null default now(),
  check (num_nonnulls(cat_id, resident) = 1)
);
comment on table public.pets is '쓰다듬은 아이와 시각. 같은 아이는 1분에 한 건만 남긴다.';
create index pets_petted_idx on public.pets (petted_at desc);
create index pets_cat_idx on public.pets (cat_id, petted_at desc);
create index pets_resident_idx on public.pets (resident, petted_at desc);
alter table public.pets enable row level security;
revoke all on table public.pets from public, anon, authenticated;
grant select, insert, update, delete on table public.pets to service_role;

-- 하루 안에 쓰다듬은 아이마다 가장 최근 한 건. '오늘'은 보는 기기의 시계로 정한다(Q12).
create function public.meadow_pets() returns jsonb
language sql stable security invoker set search_path = ''
as $$
  with latest as (
    select coalesce('guest-' || p.cat_id::text, 'resident-' || p.resident) as owner, max(p.petted_at) as petted_at
    from public.pets p left join public.cats c on c.id = p.cat_id
    where p.petted_at > now() - interval '1 day' and (p.resident is not null or not c.hidden)
    group by 1
  )
  select coalesce(jsonb_agg(jsonb_build_object('owner', owner,
    'age', floor(extract(epoch from now() - petted_at))) order by petted_at desc), '[]'::jsonb)
  from latest
$$;

create function public.pet_cat(p_cat uuid, p_resident text) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('nyang.pet_cat'), hashtext(coalesce(p_cat::text, p_resident)));
  if p_cat is not null and not exists (select 1 from public.cats where id = p_cat and not hidden) then
    return jsonb_build_object('status', 'missing');
  end if;
  if exists (select 1 from public.pets
    where cat_id is not distinct from p_cat and resident is not distinct from p_resident
      and petted_at > now() - interval '1 minute') then
    return jsonb_build_object('status', 'existing');
  end if;
  insert into public.pets (cat_id, resident) values (p_cat, p_resident);
  return jsonb_build_object('status', 'created');
end $$;
revoke all on function public.meadow_pets() from public, anon, authenticated;
revoke all on function public.pet_cat(uuid,text) from public, anon, authenticated;
grant execute on function public.meadow_pets() to service_role;
grant execute on function public.pet_cat(uuid,text) to service_role;
