alter table public.access_codes drop constraint bn_max_two_devices, add constraint bn_max_three_devices check(max_devices is not null and max_devices between 1 and 3);
alter table public.access_codes alter column max_devices set default 3;
update public.access_codes set max_devices=3 where max_devices=2;
CREATE OR REPLACE FUNCTION public.admin_create_code(p_password text, p_plan text, p_note text DEFAULT ''::text, p_max_devices integer DEFAULT 3)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare
  v_days int;
  v_code text;
  v_chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
  tries int := 0;
  r public.access_codes%rowtype;
begin
  if not public._admin_check(p_password) then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;
  v_days := case p_plan when '1m' then 30 when '3m' then 90 when '1y' then 365 else null end;
  if v_days is null then
    return jsonb_build_object('ok', false, 'error', 'bad_plan');
  end if;
  loop
    v_code := 'BN-';
    for i in 1..8 loop
      v_code := v_code || substr(v_chars, (get_byte(gen_random_bytes(1), 0) % 32) + 1, 1);
      if i = 4 then v_code := v_code || '-'; end if;
    end loop;
    exit when not exists (select 1 from public.access_codes where code = v_code);
    tries := tries + 1;
    if tries > 20 then
      return jsonb_build_object('ok', false, 'error', 'code_generation_failed');
    end if;
  end loop;
  insert into public.access_codes (code, plan, duration_days, max_devices, note)
  values (v_code, p_plan, v_days, case when p_max_devices=1 then 1 else 3 end, left(coalesce(p_note, ''), 200))
  returning * into r;
  return jsonb_build_object('ok', true, 'code', to_jsonb(r));
end;
$function$
;