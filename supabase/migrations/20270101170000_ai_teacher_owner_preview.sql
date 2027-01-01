-- Let the AI teacher Edge Function check the existing admin password.
-- The public site still cannot call _admin_check. Only the service role can.
-- This does not turn ai_teacher_enabled on.
--
-- Do not apply this from the app client. Apply it in Supabase, then redeploy
-- the ai-teacher function.

revoke all on function public._admin_check(text) from public, anon, authenticated;
grant execute on function public._admin_check(text) to service_role;

comment on function public._admin_check(text) is
  'Admin password check. Callable by the service role for owner-only AI teacher preview.';
