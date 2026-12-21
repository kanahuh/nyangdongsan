-- 공용 초원에 등록한 아이 (S10, Q4·Q5·Q7·Q26)
-- 브라우저는 이 표에 직접 닿지 못한다. 서버(app/api/cats)만 읽고 쓴다.
create table public.cats (
  seq         bigint generated always as identity unique,
  id          uuid primary key default gen_random_uuid(),
  submission  text not null unique check (submission ~ '^[0-9a-f]{64}$'),
  guardian    text not null check (guardian ~ '^[0-9a-f]{64}$'),
  name        text not null check (name = btrim(name) and char_length(name) between 1 and 10),
  age         smallint check (age between 0 and 30),
  arrived_on  date check (arrived_on >= date '1980-01-01'),
  look        text not null check (char_length(look) between 1 and 60),
  appearance  jsonb not null check (jsonb_typeof(appearance) = 'object'),
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);
comment on table  public.cats is '공용 초원의 아이. 사진은 저장하지 않는다.';
comment on column public.cats.guardian is '보호자 쿠키의 해시. 밖으로 내보내지 않는다.';
comment on column public.cats.submission is '등록 요청 번호의 해시. 같은 요청을 한 번만 저장한다.';
comment on column public.cats.hidden is '가나 님이 대시보드에서 켜면 초원에서 숨긴다.';
create index cats_guardian_idx on public.cats (guardian);

alter table public.cats enable row level security;
revoke all on table public.cats from public, anon, authenticated;
grant select, insert, update, delete on table public.cats to service_role;

-- 중복 요청 확인, 다섯 마리 한도, 저장을 한 번에 처리한다.
-- 잠금으로 등록을 차례로 처리해 한도를 넘거나 seq 순서가 뒤바뀌지 않게 한다.
create function public.register_cat(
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
revoke all on function public.register_cat(uuid,text,text,text,smallint,date,text,jsonb) from public, anon, authenticated;
grant execute on function public.register_cat(uuid,text,text,text,smallint,date,text,jsonb) to service_role;
