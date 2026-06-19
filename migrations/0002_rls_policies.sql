-- 0002_rls_policies.sql — enable RLS, define policies, create the app_anon role
-- used to PROVE RLS via SET ROLE (the app itself connects as the Neon owner,
-- which bypasses RLS; runtime authz is enforced in app code until Neon Auth lands).

-- Non-login role that public/anon access is modeled on.
do $$ begin
  create role app_anon nologin;
exception when duplicate_object then null; end $$;

-- Let the owner SET ROLE app_anon (for the smoke test).
do $$ begin
  execute format('grant app_anon to %I', current_user);
exception when others then null; end $$;

grant usage on schema public to app_anon;
grant select on agent_profile, listings, listing_translations, listing_media to app_anon;
grant insert on leads to app_anon;

-- JWT-ready admin predicate. Returns false today (no JWT); becomes
-- `select auth.user_id() = '<owner sub>'` once Neon Auth / pg_session_jwt is wired.
create or replace function public.is_admin() returns boolean
  language sql stable
  as $$ select false $$;

alter table agent_profile        enable row level security;
alter table listings             enable row level security;
alter table listing_translations enable row level security;
alter table listing_media        enable row level security;
alter table leads                enable row level security;
alter table viewings             enable row level security;

-- agent_profile: public read
drop policy if exists agent_public_read on agent_profile;
create policy agent_public_read on agent_profile
  for select to app_anon using (true);

-- listings: public reads see published only
drop policy if exists listings_public_read on listings;
create policy listings_public_read on listings
  for select to app_anon using (status = 'published');

-- translations + media: public read only when the parent listing is published
drop policy if exists translations_public_read on listing_translations;
create policy translations_public_read on listing_translations
  for select to app_anon
  using (exists (select 1 from listings l where l.id = listing_id and l.status = 'published'));

drop policy if exists media_public_read on listing_media;
create policy media_public_read on listing_media
  for select to app_anon
  using (exists (select 1 from listings l where l.id = listing_id and l.status = 'published'));

-- leads: public may INSERT but never SELECT (no select policy -> default deny)
drop policy if exists leads_public_insert on leads;
create policy leads_public_insert on leads
  for insert to app_anon with check (true);

-- viewings: no app_anon policy -> fully denied to anon
