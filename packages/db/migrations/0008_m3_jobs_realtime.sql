-- Migration 0008 · M3 live job progress
-- Stream jobs changes to the owning agent's panel via Supabase Realtime.
-- RLS still applies, so an agent only receives their own job rows.
alter publication supabase_realtime add table public.jobs;
