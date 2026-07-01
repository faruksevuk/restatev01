-- Migration 0002 · M1 Row-Level Security (PRD §08, FR-1)
-- RLS on every table. Writes require agent_id = auth.uid(). Public read is
-- limited to published properties + their children. leads/appointments/events
-- are public-insert (guarded to published properties) but owner-only select.
-- The worker uses the service_role key, which bypasses RLS by design.

alter table public.agents             enable row level security;
alter table public.properties         enable row level security;
alter table public.property_media     enable row level security;
alter table public.jobs               enable row level security;
alter table public.tours              enable row level security;
alter table public.leads              enable row level security;
alter table public.appointments       enable row level security;
alter table public.analytics_events   enable row level security;
alter table public.feasibility_studies enable row level security;

-- Table-level grants (RLS then narrows what each role can actually touch).
grant select on public.agents, public.properties, public.property_media, public.tours to anon, authenticated;
grant insert on public.leads, public.appointments, public.analytics_events to anon, authenticated;
grant select, insert, update, delete
  on public.properties, public.property_media, public.jobs, public.tours,
     public.leads, public.appointments, public.analytics_events, public.feasibility_studies
  to authenticated;
grant update, delete on public.agents to authenticated;

-- ---------------------------------------------------------------------------
-- agents — public profiles; a user mutates only their own row.
-- ---------------------------------------------------------------------------
create policy agents_select_public on public.agents
  for select using (true);
create policy agents_update_own on public.agents
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy agents_delete_own on public.agents
  for delete to authenticated using (id = auth.uid());

-- ---------------------------------------------------------------------------
-- properties — public sees published; owner sees/mutates all their own.
-- ---------------------------------------------------------------------------
create policy properties_select on public.properties
  for select using (status = 'published' or agent_id = auth.uid());
create policy properties_insert_own on public.properties
  for insert to authenticated with check (agent_id = auth.uid());
create policy properties_update_own on public.properties
  for update to authenticated using (agent_id = auth.uid()) with check (agent_id = auth.uid());
create policy properties_delete_own on public.properties
  for delete to authenticated using (agent_id = auth.uid());

-- ---------------------------------------------------------------------------
-- property_media — public sees media of published properties; owner all theirs.
-- ---------------------------------------------------------------------------
create policy property_media_select on public.property_media
  for select using (
    agent_id = auth.uid()
    or exists (select 1 from public.properties p
               where p.id = property_id and p.status = 'published')
  );
create policy property_media_insert_own on public.property_media
  for insert to authenticated with check (agent_id = auth.uid());
create policy property_media_update_own on public.property_media
  for update to authenticated using (agent_id = auth.uid()) with check (agent_id = auth.uid());
create policy property_media_delete_own on public.property_media
  for delete to authenticated using (agent_id = auth.uid());

-- ---------------------------------------------------------------------------
-- jobs — owner only, no public visibility.
-- ---------------------------------------------------------------------------
create policy jobs_select_own on public.jobs
  for select to authenticated using (agent_id = auth.uid());
create policy jobs_insert_own on public.jobs
  for insert to authenticated with check (agent_id = auth.uid());
create policy jobs_update_own on public.jobs
  for update to authenticated using (agent_id = auth.uid()) with check (agent_id = auth.uid());
create policy jobs_delete_own on public.jobs
  for delete to authenticated using (agent_id = auth.uid());

-- ---------------------------------------------------------------------------
-- tours — public sees tours of published properties; owner all theirs.
-- ---------------------------------------------------------------------------
create policy tours_select on public.tours
  for select using (
    agent_id = auth.uid()
    or exists (select 1 from public.properties p
               where p.id = property_id and p.status = 'published')
  );
create policy tours_insert_own on public.tours
  for insert to authenticated with check (agent_id = auth.uid());
create policy tours_update_own on public.tours
  for update to authenticated using (agent_id = auth.uid()) with check (agent_id = auth.uid());
create policy tours_delete_own on public.tours
  for delete to authenticated using (agent_id = auth.uid());

-- ---------------------------------------------------------------------------
-- leads — public insert (only for published properties, agent must match);
--         owner-only select + update (mini-CRM status).
-- ---------------------------------------------------------------------------
create policy leads_insert_public on public.leads
  for insert with check (
    exists (select 1 from public.properties p
            where p.id = property_id and p.status = 'published' and p.agent_id = leads.agent_id)
  );
create policy leads_select_own on public.leads
  for select to authenticated using (agent_id = auth.uid());
create policy leads_update_own on public.leads
  for update to authenticated using (agent_id = auth.uid()) with check (agent_id = auth.uid());

-- ---------------------------------------------------------------------------
-- appointments — same shape as leads.
-- ---------------------------------------------------------------------------
create policy appointments_insert_public on public.appointments
  for insert with check (
    exists (select 1 from public.properties p
            where p.id = property_id and p.status = 'published' and p.agent_id = appointments.agent_id)
  );
create policy appointments_select_own on public.appointments
  for select to authenticated using (agent_id = auth.uid());
create policy appointments_update_own on public.appointments
  for update to authenticated using (agent_id = auth.uid()) with check (agent_id = auth.uid());

-- ---------------------------------------------------------------------------
-- analytics_events — public insert for published properties; owner-only read.
-- ---------------------------------------------------------------------------
create policy analytics_insert_public on public.analytics_events
  for insert with check (
    property_id is null
    or exists (select 1 from public.properties p
               where p.id = property_id and p.status = 'published')
  );
create policy analytics_select_own on public.analytics_events
  for select to authenticated using (agent_id = auth.uid());

-- ---------------------------------------------------------------------------
-- feasibility_studies — owner only.
-- ---------------------------------------------------------------------------
create policy feasibility_select_own on public.feasibility_studies
  for select to authenticated using (agent_id = auth.uid());
create policy feasibility_insert_own on public.feasibility_studies
  for insert to authenticated with check (agent_id = auth.uid());
create policy feasibility_update_own on public.feasibility_studies
  for update to authenticated using (agent_id = auth.uid()) with check (agent_id = auth.uid());
create policy feasibility_delete_own on public.feasibility_studies
  for delete to authenticated using (agent_id = auth.uid());
