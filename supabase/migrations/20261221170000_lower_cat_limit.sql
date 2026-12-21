-- 가나 님 결정(12-21, Q5): 한 브라우저에서 데려다줄 수 있는 아이를 20마리에서 5마리로 낮춘다(그림 생성 비용).
create or replace function public.register_cat(
  p_id uuid, p_submission text, p_guardian text, p_name text,
  p_age smallint, p_arrived_on date, p_look text, p_appearance jsonb
) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  prev public.cats;
begin
  perform pg_advisory_xact_lock(hashtext('nyang.register_cat'));
  select * into prev from public.cats where submission = p_submission;
  if found then
    if (prev.name, prev.look, prev.appearance) is distinct from (p_name, p_look, p_appearance)
       or prev.age is distinct from p_age or prev.arrived_on is distinct from p_arrived_on then
      return jsonb_build_object('status', 'conflict');
    end if;
    return jsonb_build_object('status', 'existing', 'id', prev.id, 'guardian', prev.guardian);
  end if;
  if (select count(*) from public.cats where guardian = p_guardian) >= 5 then
    return jsonb_build_object('status', 'limit');
  end if;
  insert into public.cats (id, submission, guardian, name, age, arrived_on, look, appearance)
  values (p_id, p_submission, p_guardian, p_name, p_age, p_arrived_on, p_look, p_appearance);
  return jsonb_build_object('status', 'created', 'id', p_id, 'guardian', p_guardian);
end $$;
