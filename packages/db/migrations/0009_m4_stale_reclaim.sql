-- Migration 0009 · M4 reliability — reclaim stale jobs (no data loss on crash)
-- If a worker dies mid-job, its job's updated_at goes stale. claim_job now also
-- reclaims any non-terminal job whose heartbeat is older than 2h and restarts
-- it from the top. Healthy jobs heartbeat every ~60s, so this only fires on a
-- genuinely dead worker.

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

  update public.jobs
  set state = 'extracting', progress = 5, updated_at = now()
  where id = claimed.id
  returning * into claimed;

  return claimed;
end;
$$;
