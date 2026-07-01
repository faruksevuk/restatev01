-- Migration 0000 · M0 skeleton
-- A trivial, RLS-free RPC used to prove end-to-end DB connectivity from the
-- web app's /api/health route. No tables yet — the real schema lands in M1.

create or replace function public.health()
returns text
language sql
stable
as $$
  select 'ok'::text;
$$;

-- Executable by anonymous + authenticated callers (health is public).
grant execute on function public.health() to anon, authenticated;
