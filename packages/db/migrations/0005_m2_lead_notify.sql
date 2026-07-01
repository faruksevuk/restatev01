-- Migration 0005 · M2 lead-notification helper
-- Returns the owning agent's email for a PUBLISHED property, so the public
-- /api/leads route can notify the agent (Resend) without a service-role key in
-- the web app. SECURITY DEFINER reads auth.users.
-- NOTE (M4 hardening): this is callable by anon; add rate-limit/captcha or move
-- notification to a DB trigger + pg_net before heavy production use.

create or replace function public.agent_email_for_property(p_property_id uuid)
returns text
language sql
security definer
set search_path = ''
as $$
  select u.email
  from public.properties p
  join auth.users u on u.id = p.agent_id
  where p.id = p_property_id and p.status = 'published'
  limit 1;
$$;

grant execute on function public.agent_email_for_property(uuid) to anon, authenticated;
