-- Migration 0006 · M2 — let an agent delete their own leads + analytics rows
-- (e.g. clearing spam leads). Owner-scoped; public still cannot delete.

grant delete on public.leads, public.analytics_events to authenticated;

create policy leads_delete_own on public.leads
  for delete to authenticated using (agent_id = auth.uid());

create policy analytics_delete_own on public.analytics_events
  for delete to authenticated using (agent_id = auth.uid());
