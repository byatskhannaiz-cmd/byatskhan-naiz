-- Hidden English AI teacher for grades 3-5.
-- Flag: app_config.payment_info.ai_teacher_enabled (missing = off).
-- Daily minutes: payment_info.ai_teacher_daily_minutes (missing = 20).
-- Conversation text is never stored. Usage rows keep counts only.
-- The one text exception is a single reply a child or parent reports.
--
-- Do not apply this from the app client. Apply it in Supabase when ready.
-- Do not turn the flag on in this migration.

create table if not exists public.ai_teacher_usage (
  day date not null,
  identity_key text not null,
  device_id text not null,
  access_code text,
  child_slot smallint not null,
  request_count integer not null default 0,
  seconds_used integer not null default 0,
  tokens_in integer not null default 0,
  tokens_out integer not null default 0,
  last_request_at timestamptz,
  constraint ai_teacher_usage_pkey primary key (day, identity_key),
  constraint ai_teacher_usage_identity_check check (char_length(identity_key) between 8 and 180),
  constraint ai_teacher_usage_device_check check (char_length(device_id) between 8 and 64),
  constraint ai_teacher_usage_slot_check check (child_slot between 1 and 6),
  constraint ai_teacher_usage_counts_check check (
    request_count >= 0 and seconds_used >= 0 and tokens_in >= 0 and tokens_out >= 0
  )
);

comment on table public.ai_teacher_usage is
  'Daily AI teacher counts for cost and time limits. No conversation text.';

create index if not exists ai_teacher_usage_device_day_idx
  on public.ai_teacher_usage (device_id, day desc);

create table if not exists public.ai_teacher_rate (
  device_id text primary key,
  window_started_at timestamptz not null default now(),
  hit_count integer not null default 0,
  constraint ai_teacher_rate_device_check check (char_length(device_id) between 8 and 64),
  constraint ai_teacher_rate_hits_check check (hit_count >= 0)
);

comment on table public.ai_teacher_rate is
  'Per-device request window for the AI teacher. No conversation text.';

create table if not exists public.ai_teacher_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  device_id text not null,
  access_code text,
  grade smallint not null,
  topic text not null,
  reply_text text not null,
  reason text not null,
  reviewed boolean not null default false,
  constraint ai_teacher_reports_device_check check (char_length(device_id) between 8 and 64),
  constraint ai_teacher_reports_grade_check check (grade between 3 and 5),
  constraint ai_teacher_reports_topic_check check (char_length(topic) between 1 and 40),
  constraint ai_teacher_reports_reply_check check (char_length(reply_text) between 1 and 400),
  constraint ai_teacher_reports_reason_check check (reason in ('wrong', 'scary', 'personal', 'other'))
);

comment on table public.ai_teacher_reports is
  'One reported AI reply plus a short reason, for admin review. Not a conversation log.';

create index if not exists ai_teacher_reports_created_idx
  on public.ai_teacher_reports (created_at desc);

alter table public.ai_teacher_usage enable row level security;
alter table public.ai_teacher_usage force row level security;
alter table public.ai_teacher_rate enable row level security;
alter table public.ai_teacher_rate force row level security;
alter table public.ai_teacher_reports enable row level security;
alter table public.ai_teacher_reports force row level security;

revoke all on table public.ai_teacher_usage from public, anon, authenticated;
revoke all on table public.ai_teacher_rate from public, anon, authenticated;
revoke all on table public.ai_teacher_reports from public, anon, authenticated;

create or replace function public.ai_teacher_daily_minutes()
returns integer
language sql
stable
security definer
set search_path to 'public'
as $$
  select greatest(1, least(120, coalesce(
    nullif((select payment_info->>'ai_teacher_daily_minutes' from public.app_config where id = 1), '')::integer,
    20
  )));
$$;

create or replace function public.ai_teacher_flag_on()
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select coalesce((select payment_info->'ai_teacher_enabled' from public.app_config where id = 1), 'false'::jsonb) = 'true'::jsonb;
$$;

create or replace function public.ai_teacher_identity(
  p_device_id text,
  p_access_code text,
  p_child_slot smallint
) returns text
language plpgsql
stable
security definer
set search_path to 'public'
as $$
declare
  v_dev text := trim(coalesce(p_device_id, ''));
  v_code text := upper(trim(coalesce(p_access_code, '')));
  v_slot smallint := coalesce(p_child_slot, 1);
  c public.access_codes%rowtype;
begin
  if char_length(v_dev) < 8 or char_length(v_dev) > 64 then
    return null;
  end if;
  if v_slot < 1 or v_slot > 6 then
    v_slot := 1;
  end if;
  if v_code <> '' then
    select * into c from public.access_codes where code = v_code;
    if found and not c.revoked and c.expires_at is not null and c.expires_at > now()
       and exists (
         select 1 from public.code_devices d
          where d.code = v_code and d.device_id = v_dev
       ) then
      return 'code:' || v_code || ':d:' || v_dev || ':c:' || v_slot::text;
    end if;
  end if;
  return 'dev:' || v_dev || ':c:' || v_slot::text;
end;
$$;

create or replace function public.ai_teacher_status(
  p_device_id text,
  p_access_code text,
  p_child_slot smallint
) returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_id text;
  v_day date := (now() at time zone 'Asia/Ulaanbaatar')::date;
  v_limit integer;
  v_used integer := 0;
  v_left integer;
begin
  v_id := public.ai_teacher_identity(p_device_id, p_access_code, p_child_slot);
  if v_id is null then
    return jsonb_build_object('ok', false, 'error', 'bad_device');
  end if;
  v_limit := public.ai_teacher_daily_minutes();
  select coalesce(seconds_used, 0) into v_used
    from public.ai_teacher_usage
   where day = v_day and identity_key = v_id;
  v_left := greatest(0, v_limit * 60 - coalesce(v_used, 0));
  return jsonb_build_object(
    'ok', true,
    'enabled', public.ai_teacher_flag_on(),
    'daily_minutes', v_limit,
    'seconds_used', coalesce(v_used, 0),
    'seconds_left', v_left,
    'minutes_left', ceil(v_left / 60.0)::integer
  );
end;
$$;

create or replace function public.ai_teacher_begin_turn(
  p_device_id text,
  p_access_code text,
  p_child_slot smallint
) returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_dev text := trim(coalesce(p_device_id, ''));
  v_code text := upper(trim(coalesce(p_access_code, '')));
  v_slot smallint := coalesce(p_child_slot, 1);
  v_id text;
  v_day date := (now() at time zone 'Asia/Ulaanbaatar')::date;
  v_limit integer;
  v_used integer := 0;
  v_add integer := 15;
  v_last timestamptz;
  v_rate public.ai_teacher_rate%rowtype;
  v_left integer;
  v_code_ok text := null;
begin
  v_id := public.ai_teacher_identity(v_dev, v_code, v_slot);
  if v_id is null then
    return jsonb_build_object('ok', false, 'error', 'bad_device');
  end if;
  if v_id like 'code:%' then
    v_code_ok := split_part(v_id, ':', 2);
  end if;
  if v_slot < 1 or v_slot > 6 then
    v_slot := 1;
  end if;

  insert into public.ai_teacher_rate (device_id, window_started_at, hit_count)
  values (v_dev, now(), 1)
  on conflict (device_id) do update
    set window_started_at = case
          when public.ai_teacher_rate.window_started_at <= now() - interval '60 seconds' then now()
          else public.ai_teacher_rate.window_started_at
        end,
        hit_count = case
          when public.ai_teacher_rate.window_started_at <= now() - interval '60 seconds' then 1
          else public.ai_teacher_rate.hit_count + 1
        end
  returning * into v_rate;

  if v_rate.hit_count > 12 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  v_limit := public.ai_teacher_daily_minutes();

  insert into public.ai_teacher_usage (
    day, identity_key, device_id, access_code, child_slot,
    request_count, seconds_used, tokens_in, tokens_out, last_request_at
  ) values (
    v_day, v_id, v_dev, v_code_ok, v_slot,
    0, 0, 0, 0, null
  )
  on conflict (day, identity_key) do nothing;

  select seconds_used, last_request_at
    into v_used, v_last
    from public.ai_teacher_usage
   where day = v_day and identity_key = v_id
   for update;

  if v_last is not null and v_last > now() - interval '3 minutes' then
    v_add := least(60, greatest(12, floor(extract(epoch from (now() - v_last)))::integer));
  end if;

  if coalesce(v_used, 0) >= v_limit * 60 then
    return jsonb_build_object(
      'ok', false,
      'error', 'limit_reached',
      'daily_minutes', v_limit,
      'seconds_left', 0,
      'minutes_left', 0
    );
  end if;

  update public.ai_teacher_usage
     set request_count = request_count + 1,
         seconds_used = least(v_limit * 60, seconds_used + v_add),
         last_request_at = now(),
         access_code = coalesce(v_code_ok, access_code)
   where day = v_day and identity_key = v_id
   returning seconds_used into v_used;

  v_left := greatest(0, v_limit * 60 - v_used);
  return jsonb_build_object(
    'ok', true,
    'daily_minutes', v_limit,
    'seconds_used', v_used,
    'seconds_left', v_left,
    'minutes_left', ceil(v_left / 60.0)::integer
  );
end;
$$;

create or replace function public.ai_teacher_add_tokens(
  p_device_id text,
  p_access_code text,
  p_child_slot smallint,
  p_tokens_in integer,
  p_tokens_out integer
) returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_id text;
  v_day date := (now() at time zone 'Asia/Ulaanbaatar')::date;
begin
  v_id := public.ai_teacher_identity(p_device_id, p_access_code, p_child_slot);
  if v_id is null then
    return;
  end if;
  update public.ai_teacher_usage
     set tokens_in = tokens_in + greatest(0, coalesce(p_tokens_in, 0)),
         tokens_out = tokens_out + greatest(0, coalesce(p_tokens_out, 0))
   where day = v_day and identity_key = v_id;
end;
$$;

create or replace function public.ai_teacher_save_report(
  p_device_id text,
  p_access_code text,
  p_grade smallint,
  p_topic text,
  p_reply text,
  p_reason text
) returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_dev text := trim(coalesce(p_device_id, ''));
  v_code text := upper(trim(coalesce(p_access_code, '')));
  v_id text;
  v_reply text := left(trim(coalesce(p_reply, '')), 400);
  v_reason text := lower(trim(coalesce(p_reason, 'other')));
  v_topic text := left(trim(coalesce(p_topic, '')), 40);
begin
  if char_length(v_dev) < 8 or char_length(v_dev) > 64 then
    return jsonb_build_object('ok', false, 'error', 'bad_device');
  end if;
  if p_grade is null or p_grade < 3 or p_grade > 5 then
    return jsonb_build_object('ok', false, 'error', 'bad_grade');
  end if;
  if v_reply = '' or v_topic = '' then
    return jsonb_build_object('ok', false, 'error', 'bad_report');
  end if;
  if v_reason not in ('wrong', 'scary', 'personal', 'other') then
    v_reason := 'other';
  end if;
  v_id := public.ai_teacher_identity(v_dev, v_code, 1);
  insert into public.ai_teacher_reports (device_id, access_code, grade, topic, reply_text, reason)
  values (
    v_dev,
    case when v_id like 'code:%' then split_part(v_id, ':', 2) else null end,
    p_grade,
    v_topic,
    v_reply,
    v_reason
  );
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.admin_list_ai_reports(p_password text)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
begin
  if not public._admin_check(p_password) then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;
  return jsonb_build_object(
    'ok', true,
    'reports', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id,
        'created_at', r.created_at,
        'device_id', r.device_id,
        'access_code', r.access_code,
        'grade', r.grade,
        'topic', r.topic,
        'reply_text', r.reply_text,
        'reason', r.reason,
        'reviewed', r.reviewed
      ) order by r.created_at desc)
      from (
        select * from public.ai_teacher_reports
         order by created_at desc
         limit 50
      ) r
    ), '[]'::jsonb),
    'usage', coalesce((
      select jsonb_agg(jsonb_build_object(
        'day', u.day,
        'identity_key', u.identity_key,
        'request_count', u.request_count,
        'seconds_used', u.seconds_used,
        'tokens_in', u.tokens_in,
        'tokens_out', u.tokens_out
      ) order by u.day desc, u.request_count desc)
      from (
        select * from public.ai_teacher_usage
         where day >= ((now() at time zone 'Asia/Ulaanbaatar')::date - 7)
         order by day desc, request_count desc
         limit 40
      ) u
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.admin_mark_ai_report(p_password text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
begin
  if not public._admin_check(p_password) then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;
  update public.ai_teacher_reports set reviewed = true where id = p_id;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.ai_teacher_daily_minutes() from public, anon, authenticated;
revoke all on function public.ai_teacher_flag_on() from public, anon, authenticated;
revoke all on function public.ai_teacher_identity(text, text, smallint) from public, anon, authenticated;
revoke all on function public.ai_teacher_status(text, text, smallint) from public, anon, authenticated;
revoke all on function public.ai_teacher_begin_turn(text, text, smallint) from public, anon, authenticated;
revoke all on function public.ai_teacher_add_tokens(text, text, smallint, integer, integer) from public, anon, authenticated;
revoke all on function public.ai_teacher_save_report(text, text, smallint, text, text, text) from public, anon, authenticated;

grant execute on function public.ai_teacher_daily_minutes() to service_role;
grant execute on function public.ai_teacher_flag_on() to service_role;
grant execute on function public.ai_teacher_identity(text, text, smallint) to service_role;
grant execute on function public.ai_teacher_status(text, text, smallint) to service_role;
grant execute on function public.ai_teacher_begin_turn(text, text, smallint) to service_role;
grant execute on function public.ai_teacher_add_tokens(text, text, smallint, integer, integer) to service_role;
grant execute on function public.ai_teacher_save_report(text, text, smallint, text, text, text) to service_role;

grant execute on function public.admin_list_ai_reports(text) to anon, authenticated;
grant execute on function public.admin_mark_ai_report(text, uuid) to anon, authenticated;

comment on function public.admin_list_ai_reports(text) is
  'Admin lists recent AI teacher reports and 7-day usage counts.';
comment on function public.ai_teacher_begin_turn(text, text, smallint) is
  'Service role only. Counts one AI teacher turn and enforces the daily minute limit.';
