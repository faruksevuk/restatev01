-- Migration 0004 · M2 storage for property photos
-- Public bucket `property-media`; objects are keyed by agent id folder so RLS
-- lets an agent write only under their own prefix. Public read for listing pages.
-- Path convention: {agent_id}/{property_id}/{filename}

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-media', 'property-media', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

-- Public can read media (listing pages are public).
create policy "property_media public read"
  on storage.objects for select
  using (bucket_id = 'property-media');

-- Authenticated agents may write only under their own {agent_id}/ prefix.
create policy "property_media agent insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'property-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "property_media agent update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'property-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "property_media agent delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'property-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
