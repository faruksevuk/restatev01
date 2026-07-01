-- Migration 0001 · M1 core schema (PRD §08)
-- All tables use exact names/columns from the PRD data model. RLS is enabled in
-- 0002. Enums model the fixed value sets; timestamps are added for auditing.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.property_type as enum ('konut', 'isyeri', 'arsa');
create type public.property_status as enum ('draft', 'published');
create type public.media_kind as enum ('photo', 'cover', 'floorplan');
create type public.job_kind as enum ('splat');
create type public.job_state as enum (
  'queued', 'extracting', 'reconstructing', 'training', 'optimizing', 'qa', 'ready', 'failed'
);
create type public.qa_status as enum ('pass', 'review', 'fail');
create type public.lead_status as enum ('new', 'contacted', 'closed');
create type public.appointment_status as enum ('requested', 'confirmed', 'cancelled');
create type public.analytics_type as enum ('page_view', 'tour_open', 'lead', 'share');

-- ---------------------------------------------------------------------------
-- agents (tenant; id = auth user id)
-- ---------------------------------------------------------------------------
create table public.agents (
  id           uuid primary key references auth.users (id) on delete cascade,
  full_name    text not null default '',
  phone        text,
  slug         text not null unique,
  agency_name  text,
  logo_url     text,
  brand_color  text,
  bio          text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- properties
-- ---------------------------------------------------------------------------
create table public.properties (
  id          uuid primary key default gen_random_uuid(),
  agent_id    uuid not null references public.agents (id) on delete cascade,
  title       text not null,
  description text,
  type        public.property_type not null default 'konut',
  status      public.property_status not null default 'draft',
  price       numeric(14, 2),
  currency    text not null default 'TRY',
  address     text,
  district    text,
  city        text,
  lat         double precision,
  lng         double precision,
  area_m2     numeric(10, 2),
  rooms       text,
  has_tour    boolean not null default false,
  cover_url   text,
  slug        text not null unique,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index properties_agent_id_idx on public.properties (agent_id);
create index properties_status_idx on public.properties (status);
create index properties_district_idx on public.properties (district);

-- ---------------------------------------------------------------------------
-- property_media
-- ---------------------------------------------------------------------------
create table public.property_media (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  agent_id    uuid not null references public.agents (id) on delete cascade,
  kind        public.media_kind not null default 'photo',
  url         text not null,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index property_media_property_id_idx on public.property_media (property_id);

-- ---------------------------------------------------------------------------
-- jobs (splat pipeline)
-- ---------------------------------------------------------------------------
create table public.jobs (
  id               uuid primary key default gen_random_uuid(),
  property_id      uuid not null references public.properties (id) on delete cascade,
  agent_id         uuid not null references public.agents (id) on delete cascade,
  kind             public.job_kind not null default 'splat',
  state            public.job_state not null default 'queued',
  progress         integer not null default 0,
  error            text,
  retries          integer not null default 0,
  gpu_minutes      numeric(10, 2),
  source_video_url text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index jobs_state_idx on public.jobs (state);
create index jobs_property_id_idx on public.jobs (property_id);

-- ---------------------------------------------------------------------------
-- tours
-- ---------------------------------------------------------------------------
create table public.tours (
  id               uuid primary key default gen_random_uuid(),
  property_id      uuid not null references public.properties (id) on delete cascade,
  job_id           uuid references public.jobs (id) on delete set null,
  agent_id         uuid not null references public.agents (id) on delete cascade,
  splat_url        text not null,
  lod_manifest_url text,
  gaussian_count   bigint,
  file_bytes       bigint,
  qa_status        public.qa_status not null default 'review',
  created_at       timestamptz not null default now()
);
create index tours_property_id_idx on public.tours (property_id);

-- ---------------------------------------------------------------------------
-- leads (mini-CRM)
-- ---------------------------------------------------------------------------
create table public.leads (
  id           uuid primary key default gen_random_uuid(),
  property_id  uuid not null references public.properties (id) on delete cascade,
  agent_id     uuid not null references public.agents (id) on delete cascade,
  name         text not null,
  phone        text not null,
  message      text,
  kvkk_consent boolean not null default false,
  status       public.lead_status not null default 'new',
  created_at   timestamptz not null default now()
);
create index leads_agent_id_idx on public.leads (agent_id);
create index leads_property_id_idx on public.leads (property_id);

-- ---------------------------------------------------------------------------
-- appointments (P1 — schema present from day one)
-- ---------------------------------------------------------------------------
create table public.appointments (
  id           uuid primary key default gen_random_uuid(),
  property_id  uuid not null references public.properties (id) on delete cascade,
  agent_id     uuid not null references public.agents (id) on delete cascade,
  visitor_name text not null,
  phone        text not null,
  slot_at      timestamptz not null,
  status       public.appointment_status not null default 'requested',
  created_at   timestamptz not null default now()
);
create index appointments_agent_id_idx on public.appointments (agent_id);

-- ---------------------------------------------------------------------------
-- analytics_events
-- ---------------------------------------------------------------------------
create table public.analytics_events (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties (id) on delete cascade,
  agent_id    uuid references public.agents (id) on delete cascade,
  type        public.analytics_type not null,
  ts          timestamptz not null default now(),
  meta        jsonb not null default '{}'::jsonb
);
create index analytics_events_property_id_idx on public.analytics_events (property_id);
create index analytics_events_agent_id_idx on public.analytics_events (agent_id);

-- ---------------------------------------------------------------------------
-- feasibility_studies (P1 — schema present from day one)
-- ---------------------------------------------------------------------------
create table public.feasibility_studies (
  id            uuid primary key default gen_random_uuid(),
  agent_id      uuid not null references public.agents (id) on delete cascade,
  property_id   uuid references public.properties (id) on delete set null,
  parcel_m2     numeric(12, 2) not null,
  emsal         numeric(6, 2) not null,
  taks          numeric(6, 2),
  avg_unit_m2   numeric(10, 2),
  efficiency    numeric(5, 2),
  unit_price_m2 numeric(14, 2),
  created_at    timestamptz not null default now()
);
create index feasibility_studies_agent_id_idx on public.feasibility_studies (agent_id);

-- ---------------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger agents_set_updated_at
  before update on public.agents
  for each row execute function public.set_updated_at();
create trigger properties_set_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();
create trigger jobs_set_updated_at
  before update on public.jobs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Auto-provision an agents row when a new auth user signs up.
-- Slug is a unique, URL-safe handle derived from the email local-part.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_slug text;
  final_slug text;
  suffix int := 0;
begin
  base_slug := regexp_replace(lower(split_part(new.email, '@', 1)), '[^a-z0-9]+', '-', 'g');
  base_slug := trim(both '-' from base_slug);
  if base_slug = '' or base_slug is null then
    base_slug := 'agent';
  end if;
  final_slug := base_slug;
  while exists (select 1 from public.agents where slug = final_slug) loop
    suffix := suffix + 1;
    final_slug := base_slug || '-' || suffix::text;
  end loop;

  insert into public.agents (id, full_name, slug)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    final_slug
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
