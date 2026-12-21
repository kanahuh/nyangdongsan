-- 쓰다듬은 하트 수 (12월 21일 가나 님). 하트 하나가 한 번이고 누가 했는지는 저장하지 않는다.
alter table public.pets add column times smallint not null default 1 check (times between 1 and 30);
comment on table public.pets is '쓰다듬은 아이와 시각. times는 손을 멈출 때까지 이어서 쓰다듬은 횟수.';

-- count는 지금까지의 합계, age는 마지막으로 쓰다듬은 뒤 지난 초.
create or replace function public.meadow_pets() returns jsonb
language sql stable security invoker set search_path = ''
as $$
  with latest as (
    select coalesce('guest-' || p.cat_id::text, 'resident-' || p.resident) as owner,
      max(p.petted_at) as petted_at, sum(p.times) as total
    from public.pets p left join public.cats c on c.id = p.cat_id
    where p.resident is not null or not c.hidden
    group by 1
  )
  select coalesce(jsonb_agg(jsonb_build_object('owner', owner, 'count', total,
    'age', floor(extract(epoch from now() - petted_at))) order by petted_at desc), '[]'::jsonb)
  from latest
$$;

drop function public.pet_cat(uuid, text);
create function public.pet_cat(p_cat uuid, p_resident text, p_times smallint) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('nyang.pet_cat'), hashtext(coalesce(p_cat::text, p_resident)));
  if p_cat is not null and not exists (select 1 from public.cats where id = p_cat and not hidden) then
    return jsonb_build_object('status', 'missing');
  end if;
  -- 여러 사람이 함께 쓰다듬을 여유를 두고, 한 아이에게 1분에 240번까지만 남긴다.
  if p_times + coalesce((select sum(times) from public.pets
    where cat_id is not distinct from p_cat and resident is not distinct from p_resident
      and petted_at > now() - interval '1 minute'), 0) > 240 then
    return jsonb_build_object('status', 'limited');
  end if;
  insert into public.pets (cat_id, resident, times) values (p_cat, p_resident, p_times);
  return jsonb_build_object('status', 'created');
end $$;
revoke all on function public.pet_cat(uuid, text, smallint) from public, anon, authenticated;
grant execute on function public.pet_cat(uuid, text, smallint) to service_role;
