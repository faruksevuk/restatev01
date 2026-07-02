-- 0013 · Agent brand & credibility fields + logo storage bucket
--
-- The "Güven & Vitrin" (Trust & Showcase) prestige wedge: let an emlakçı brand
-- their surfaces and show credibility signals (MYK / yetki belgesi, experience,
-- served regions) that win trust in the Turkish market. brand_color/logo_url
-- already exist (migration 0001).

alter table public.agents
  add column if not exists tagline          text,
  add column if not exists banner_url       text,
  add column if not exists whatsapp         text,
  add column if not exists instagram        text,
  add column if not exists website_url      text,
  add column if not exists regions          text,
  add column if not exists experience_years int,
  add column if not exists cert_myk         boolean not null default false,
  add column if not exists cert_yetki       boolean not null default false;

-- Public bucket for agent logos/banners. Keyed by {agent_id}/{filename} so RLS
-- confines each agent to their own prefix (mirrors property-media, migration 0004).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'agent-logos', 'agent-logos', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

create policy "agent_logos public read"
  on storage.objects for select
  using (bucket_id = 'agent-logos');

create policy "agent_logos agent insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'agent-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "agent_logos agent update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'agent-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "agent_logos agent delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'agent-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
