-- Migration 0003 · M1 security hardening (resolves get_advisors WARN lints)
-- - Pin an immutable search_path on our functions (prevents search_path attacks).
-- - Revoke EXECUTE on the trigger-only function from API roles; triggers still
--   fire (trigger execution does not check EXECUTE), but it can no longer be
--   called directly via /rest/v1/rpc.

alter function public.health() set search_path = '';
alter function public.set_updated_at() set search_path = '';

revoke execute on function public.handle_new_user() from public, anon, authenticated;
