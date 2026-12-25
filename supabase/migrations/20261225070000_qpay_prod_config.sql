-- QPay production server config + cached token.
-- The Supabase connector cannot set Edge Function secrets, so the merchant
-- credentials live in Supabase Vault (encrypted at rest). Only a SECURITY
-- DEFINER function executable by service_role can read them. Edge Function
-- secrets (QPAY_CLIENT_ID / QPAY_CLIENT_SECRET / QPAY_INVOICE_CODE /
-- QPAY_BASE_URL) take priority when they are set.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.qpay_token_cache (
  id int primary key default 1 check (id = 1),
  access_token text,
  access_until timestamptz,
  refresh_token text,
  refresh_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table private.qpay_token_cache enable row level security;
revoke all on table private.qpay_token_cache from public, anon, authenticated;

create or replace function public.qpay_server_config()
returns jsonb
language plpgsql
security definer
set search_path = public, vault
as $$
declare
  v_role text := coalesce(auth.jwt() ->> 'role', '');
  v jsonb := '{}'::jsonb;
  r record;
  t private.qpay_token_cache%rowtype;
begin
  if v_role <> '' and v_role <> 'service_role' then
    return jsonb_build_object('ok', false, 'error', 'forbidden');
  end if;
  for r in
    select name, decrypted_secret
      from vault.decrypted_secrets
     where name in ('QPAY_CLIENT_ID', 'QPAY_CLIENT_SECRET', 'QPAY_INVOICE_CODE', 'QPAY_BASE_URL')
  loop
    v := v || jsonb_build_object(r.name, r.decrypted_secret);
  end loop;
  select * into t from private.qpay_token_cache where id = 1;
  return jsonb_build_object(
    'ok', true,
    'config', v,
    'token', case when t.id is null then null else jsonb_build_object(
      'access_token', t.access_token,
      'access_until', t.access_until,
      'refresh_token', t.refresh_token,
      'refresh_until', t.refresh_until
    ) end
  );
end;
$$;

create or replace function public.qpay_server_save_token(
  p_access_token text,
  p_access_until timestamptz,
  p_refresh_token text,
  p_refresh_until timestamptz
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text := coalesce(auth.jwt() ->> 'role', '');
begin
  if v_role <> '' and v_role <> 'service_role' then
    raise exception 'forbidden';
  end if;
  insert into private.qpay_token_cache (id, access_token, access_until, refresh_token, refresh_until, updated_at)
  values (1, p_access_token, p_access_until, p_refresh_token, p_refresh_until, now())
  on conflict (id) do update
    set access_token = excluded.access_token,
        access_until = excluded.access_until,
        refresh_token = excluded.refresh_token,
        refresh_until = excluded.refresh_until,
        updated_at = now();
end;
$$;

revoke all on function public.qpay_server_config() from public, anon, authenticated;
grant execute on function public.qpay_server_config() to service_role;
revoke all on function public.qpay_server_save_token(text, timestamptz, text, timestamptz) from public, anon, authenticated;
grant execute on function public.qpay_server_save_token(text, timestamptz, text, timestamptz) to service_role;

-- Same code system as Admin, and the same device limit Admin gives by default (3).
-- The paywall promises 2 devices; 3 leaves room for one replacement device.
create or replace function public.qpay_credit_payment(
  p_sender_invoice_no text,
  p_qpay_payment_id text,
  p_paid_amount numeric,
  p_payment_status text,
  p_raw jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_role text := coalesce(auth.jwt() ->> 'role', '');
  p public.qpay_payments%rowtype;
  c public.access_codes%rowtype;
  v_code text;
  v_chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
  tries int := 0;
  n int;
  v_registered boolean := false;
  v_extended boolean := false;
  v_have_code boolean := false;
  v_paid boolean := upper(coalesce(p_payment_status, '')) = 'PAID';
begin
  if v_role <> '' and v_role <> 'service_role' then
    return jsonb_build_object('ok', false, 'error', 'forbidden');
  end if;

  select * into p
    from public.qpay_payments
   where sender_invoice_no = p_sender_invoice_no
   for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  if p.credited_at is not null then
    select * into c from public.access_codes where code = p.access_code;
    v_have_code := found;
    return jsonb_build_object(
      'ok', true,
      'status', 'paid',
      'already_credited', true,
      'extended', false,
      'code', case when v_have_code then c.code else p.access_code end,
      'plan', case when v_have_code then c.plan else p.plan end,
      'expires_at', case when v_have_code then c.expires_at else null end,
      'device_registered', case when v_have_code then exists (
        select 1 from public.code_devices
         where code = c.code and device_id = p.device_id
      ) else false end
    );
  end if;

  if nullif(btrim(coalesce(p_qpay_payment_id, '')), '') is not null and exists (
    select 1 from public.qpay_payments other
     where other.qpay_payment_id = btrim(p_qpay_payment_id)
       and other.id <> p.id
  ) then
    return jsonb_build_object('ok', false, 'error', 'payment_reused');
  end if;

  if not v_paid or p_paid_amount is null or p_paid_amount + 0.001 < p.amount_mnt then
    update public.qpay_payments
       set payment_status = nullif(upper(coalesce(p_payment_status, '')), ''),
           failure_reason = case when v_paid then 'underpaid' else null end,
           raw_check = coalesce(p_raw, raw_check),
           last_checked_at = now()
     where id = p.id;
    return jsonb_build_object(
      'ok', true,
      'status', 'pending',
      'error', case when v_paid then 'underpaid' else null end
    );
  end if;

  if p.access_code is not null then
    select * into c
      from public.access_codes
     where code = p.access_code
     for update;
    if found and not c.revoked then
      update public.access_codes
         set expires_at = greatest(coalesce(expires_at, now()), now())
                          + make_interval(days => p.duration_days),
             activated_at = coalesce(activated_at, now()),
             plan = p.plan,
             duration_days = p.duration_days
       where code = c.code
       returning * into c;
      v_extended := true;
      v_have_code := true;
    end if;
  end if;

  if not v_have_code then
    loop
      v_code := 'BN-';
      for i in 1..8 loop
        v_code := v_code || substr(v_chars, (get_byte(gen_random_bytes(1), 0) % 32) + 1, 1);
        if i = 4 then
          v_code := v_code || '-';
        end if;
      end loop;
      begin
        insert into public.access_codes (
          code, plan, duration_days, max_devices, note, activated_at, expires_at
        ) values (
          v_code,
          p.plan,
          p.duration_days,
          3,
          left('QPay ' || p.sender_invoice_no, 200),
          now(),
          now() + make_interval(days => p.duration_days)
        )
        returning * into c;
        exit;
      exception
        when unique_violation then
          tries := tries + 1;
          if tries > 20 then
            return jsonb_build_object('ok', false, 'error', 'code_generation_failed');
          end if;
      end;
    end loop;
    v_extended := false;
  end if;

  if exists (
    select 1 from public.code_devices
     where code = c.code and device_id = p.device_id
  ) then
    update public.code_devices
       set last_seen_at = now()
     where code = c.code and device_id = p.device_id;
    v_registered := true;
  else
    select count(*) into n from public.code_devices where code = c.code;
    if n < c.max_devices then
      insert into public.code_devices (code, device_id, device_label)
      values (c.code, p.device_id, left(coalesce(p.device_label, ''), 120));
      v_registered := true;
    end if;
  end if;

  update public.qpay_payments
     set status = 'paid',
         credited_at = now(),
         paid_at = coalesce(paid_at, now()),
         qpay_payment_id = nullif(btrim(coalesce(p_qpay_payment_id, '')), ''),
         paid_amount = p_paid_amount,
         payment_status = 'PAID',
         access_code = c.code,
         failure_reason = null,
         raw_check = coalesce(p_raw, raw_check),
         last_checked_at = now()
   where id = p.id
     and credited_at is null;

  return jsonb_build_object(
    'ok', true,
    'status', 'paid',
    'already_credited', false,
    'extended', v_extended,
    'code', c.code,
    'plan', c.plan,
    'expires_at', c.expires_at,
    'device_registered', v_registered
  );
end;
$$;

revoke all on function public.qpay_credit_payment(text, text, numeric, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.qpay_credit_payment(text, text, numeric, text, jsonb)
  to service_role;
