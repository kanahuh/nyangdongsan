-- 문의하기 횟수 제한: 한 사람 1시간 3통, 전체 하루 50통
-- 문의 내용과 메일 주소는 저장하지 않는다. sender는 서버의 비밀 키로 바꾼 값이라 누구인지 되돌릴 수 없다.
create table public.contact_sends (
  id       uuid primary key,
  sender   text not null check (sender ~ '^[0-9a-f]{64}$'),
  sent_at  timestamptz not null default now()
);
comment on table  public.contact_sends is '문의 메일을 보낸 횟수. 하루가 지난 줄은 다음 문의 때 지운다.';
comment on column public.contact_sends.id is '문의 요청 번호. 같은 요청은 한 번만 센다.';
create index contact_sends_sent_idx on public.contact_sends (sent_at);
alter table public.contact_sends enable row level security;
revoke all on table public.contact_sends from public, anon, authenticated;
grant select, insert, delete on table public.contact_sends to service_role;

create function public.take_contact(p_id uuid, p_sender text) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
begin
  -- 서버가 여러 개여도 한 줄로 서서 센다.
  perform pg_advisory_xact_lock(hashtext('nyang.take_contact'));
  delete from public.contact_sends where sent_at <= now() - interval '1 day';
  if exists (select 1 from public.contact_sends where id = p_id) then
    return jsonb_build_object('status', 'existing');
  end if;
  if (select count(*) from public.contact_sends
      where sender = p_sender and sent_at > now() - interval '1 hour') >= 3 then
    return jsonb_build_object('status', 'limited');
  end if;
  if (select count(*) from public.contact_sends) >= 50 then
    return jsonb_build_object('status', 'full');
  end if;
  insert into public.contact_sends (id, sender) values (p_id, p_sender);
  return jsonb_build_object('status', 'created');
end $$;
revoke all on function public.take_contact(uuid, text) from public, anon, authenticated;
grant execute on function public.take_contact(uuid, text) to service_role;
