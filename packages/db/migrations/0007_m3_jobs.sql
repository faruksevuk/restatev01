-- Migration 0007 · M3 tour pipeline plumbing
-- 1) private raw-videos bucket (source uploads; never public)
-- 2) claim_job(): atomic FOR UPDATE SKIP LOCKED claim so the GPU worker can
--    safely pull one queued job at a time using only the service-role key.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'raw-videos', 'raw-videos', false, 524288000,
  array['video/mp4', 'video/quicktime', 'video/webm']
)
on conflict (id) do nothing;

create policy "raw_videos agent insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'raw-videos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "raw_videos agent read"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'raw-videos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "raw_videos agent delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'raw-videos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Atomic claim of the next queued job. Worker-only (service_role).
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

revoke execute on function public.claim_job() from public, anon, authenticated;
grant execute on function public.claim_job() to service_role;
