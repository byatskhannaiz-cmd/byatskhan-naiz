-- Placement / level test flag.
-- Stored in app_config.payment_info.placement_test_enabled and read by the
-- existing get_payment_info() RPC, the same way paywall_enabled is read.
-- Missing key means OFF. This migration does not turn the test on.
--
-- admin_set_payment_info previously replaced the whole payment_info object.
-- Merge keeps placement_test_enabled if an older admin page saves payment
-- fields without that key. Explicit keys in p_info still overwrite.
--
-- Do not apply this from the app client. Apply it in Supabase when ready.
-- The website toggle works even before this migration, because
-- admin_set_payment_info already stores whatever JSON the admin page sends.
-- Apply this so a cached older admin page cannot wipe the new flag.

create or replace function public.admin_set_payment_info(p_password text, p_info jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
begin
  if not public._admin_check(p_password) then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;
  update public.app_config
     set payment_info = coalesce(payment_info, '{}'::jsonb) || coalesce(p_info, '{}'::jsonb),
         updated_at = now()
   where id = 1;
  return jsonb_build_object('ok', true);
end;
$$;

comment on function public.admin_set_payment_info(text, jsonb) is
  'Admin saves payment_info. Merges keys so placement_test_enabled is not dropped by an older client.';
