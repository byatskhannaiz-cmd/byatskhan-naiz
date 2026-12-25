-- Dynamic QPay V2 invoices. Access is still an access_codes row (the app has no
-- login). A paid invoice is credited exactly once: qpay_credit_payment locks the
-- row and refuses to extend a code again when credited_at is already set.
--
-- Clients never read this table. The edge functions use the service role, and
-- the payer only receives a random check_token.

create table public.qpay_payments (
  id bigint generated always as identity primary key,
  sender_invoice_no text not null,
  check_token text not null,
  invoice_id text,
  plan text not null,
  amount_mnt integer not null,
  duration_days integer not null,
  status text not null default 'pending',
  sandbox boolean not null default false,
  device_id text not null,
  device_label text not null default '',
  access_code text,
  qr_text text,
  qr_image text,
  urls jsonb not null default '[]'::jsonb,
  qpay_payment_id text,
  paid_amount numeric(12, 2),
  payment_status text,
  credited_at timestamptz,
  paid_at timestamptz,
  callback_seen_at timestamptz,
  last_checked_at timestamptz,
  failure_reason text,
  raw_check jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint qpay_payments_sender_key unique (sender_invoice_no),
  constraint qpay_payments_token_key unique (check_token),
  constraint qpay_payments_invoice_key unique (invoice_id),
  constraint qpay_payments_plan_check check (plan in ('1m', '3m', '1y')),
  constraint qpay_payments_amount_check check (amount_mnt > 0),
  constraint qpay_payments_days_check check (duration_days > 0),
  constraint qpay_payments_status_check check (status in ('pending', 'paid', 'failed', 'cancelled')),
  constraint qpay_payments_device_check check (char_length(device_id) between 8 and 100),
  constraint qpay_payments_sender_check check (sender_invoice_no ~ '^[A-Za-z0-9]{6,45}$'),
  constraint qpay_payments_token_check check (check_token ~ '^[a-f0-9]{32,128}$'),
  constraint qpay_payments_access_code_fkey
    foreign key (access_code) references public.access_codes (code)
);

comment on table public.qpay_payments is
  'QPay V2 invoices. Credited once onto access_codes. Not readable by the browser.';

create index qpay_payments_device_created_idx
  on public.qpay_payments (device_id, created_at desc);

create index qpay_payments_access_code_idx
  on public.qpay_payments (access_code);

create unique index qpay_payments_qpay_payment_id_uidx
  on public.qpay_payments (qpay_payment_id)
  where qpay_payment_id is not null and qpay_payment_id <> '';

create or replace function public.qpay_payments_touch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger qpay_payments_touch
  before update on public.qpay_payments
  for each row
  execute function public.qpay_payments_touch();

alter table public.qpay_payments enable row level security;
alter table public.qpay_payments force row level security;

-- The Data API must not serve these rows. Ownership is the unguessable
-- check_token, and only the service-role edge functions can present it.
create policy qpay_payments_select_none
  on public.qpay_payments
  for select
  to anon, authenticated
  using (false);

create policy qpay_payments_insert_none
  on public.qpay_payments
  for insert
  to anon, authenticated
  with check (false);

create policy qpay_payments_update_none
  on public.qpay_payments
  for update
  to anon, authenticated
  using (false)
  with check (false);

create policy qpay_payments_delete_none
  on public.qpay_payments
  for delete
  to anon, authenticated
  using (false);

revoke all on table public.qpay_payments from public, anon, authenticated;
grant select, insert, update on table public.qpay_payments to service_role;
grant usage, select on sequence public.qpay_payments_id_seq to service_role;

revoke all on function public.qpay_payments_touch() from public, anon, authenticated;

-- Applies a QPay-confirmed payment to an access code. Idempotent: a second call
-- returns the same expiry and does not add days again.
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
          2,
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

  if not found then
    select * into c from public.access_codes where code = p.access_code;
    return jsonb_build_object(
      'ok', true,
      'status', 'paid',
      'already_credited', true,
      'extended', false,
      'code', c.code,
      'plan', c.plan,
      'expires_at', c.expires_at,
      'device_registered', v_registered
    );
  end if;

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
