-- Migration 0010 · security + reliability fixes (from adversarial code review)

-- [F1] analytics_events INSERT: bind agent_id to the published property's owner
-- so anon cannot forge analytics attributed to a victim tenant.
drop policy if exists analytics_insert_public on public.analytics_events;
create policy analytics_insert_public on public.analytics_events
  for insert with check (
    (property_id is null and agent_id is null)
    or exists (
      select 1 from public.properties p
      where p.id = property_id and p.status = 'published'
        and p.agent_id = analytics_events.agent_id
    )
  );

-- [F12] leads INSERT: enforce KVKK consent at the RLS layer (not just Zod), and
-- keep the owner binding, so a direct PostgREST insert can't bypass consent.
drop policy if exists leads_insert_public on public.leads;
create policy leads_insert_public on public.leads
  for insert with check (
    kvkk_consent = true
    and exists (
      select 1 from public.properties p
      where p.id = property_id and p.status = 'published'
        and p.agent_id = leads.agent_id
    )
  );

-- [F2] agent_email_for_property leaked agent PII to anon. Restrict to service_role.
-- NB: functions default-grant EXECUTE to PUBLIC, so PUBLIC must be revoked too.
revoke execute on function public.agent_email_for_property(uuid) from public, anon, authenticated;
grant execute on function public.agent_email_for_property(uuid) to service_role;

-- [F4] one active (non-terminal) job per property — atomic dedupe (TOCTOU fix).
create unique index if not exists jobs_one_active_per_property
  on public.jobs (property_id)
  where state not in ('ready', 'failed');

-- [F7] one tour per job — makes publish idempotent under retry/reclaim.
create unique index if not exists tours_job_id_key on public.tours (job_id);

-- [F5] claim_job: retry-aware stale reclaim so a crash-looping (poison) job is
-- eventually dead-lettered instead of restarting forever.
create or replace function public.claim_job()
returns public.jobs
language plpgsql
security definer
set search_path = ''
as $$
declare
  claimed public.jobs;
begin
  select * into claimed
  from public.jobs
  where state = 'queued'
     or (state <> 'ready' and state <> 'failed'
         and updated_at < now() - interval '2 hours')
  order by created_at
  for update skip locked
  limit 1;

  if not found then
    return null;
  end if;

  if claimed.state = 'queued' then
    update public.jobs
    set state = 'extracting', progress = 5, updated_at = now()
    where id = claimed.id
    returning * into claimed;
    return claimed;
  end if;

  -- Reclaiming a stale in-flight job: count it as a retry; dead-letter at cap.
  if claimed.retries >= 2 then
    update public.jobs
    set state = 'failed',
        error = 'dead-lettered after stale reclaim (retries exhausted)',
        updated_at = now()
    where id = claimed.id;
    return null; -- skip; worker picks the next job on its next poll
  end if;

  update public.jobs
  set state = 'extracting', progress = 5,
      retries = claimed.retries + 1, updated_at = now()
  where id = claimed.id
  returning * into claimed;
  return claimed;
end;
$$;
