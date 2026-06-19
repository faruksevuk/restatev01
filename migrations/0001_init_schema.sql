-- 0001_init_schema.sql — core 6-table schema (idempotent)

do $$ begin
  create type listing_status as enum ('draft','published','sold','reserved');
exception when duplicate_object then null; end $$;

do $$ begin
  create type lead_status as enum ('new','contacted','scheduled','won','lost');
exception when duplicate_object then null; end $$;

do $$ begin
  create type media_type as enum ('image','video','floorplan');
exception when duplicate_object then null; end $$;

create table if not exists agent_profile (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text,
  photo_url text,
  phone text,
  whatsapp text,
  email text,
  socials jsonb not null default '{}'::jsonb,
  bio jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  status listing_status not null default 'draft',
  price numeric,
  currency text not null default 'USD',
  property_type text,
  bedrooms int,
  bathrooms int,
  area_m2 numeric,
  lat double precision,
  lng double precision,
  features jsonb not null default '{}'::jsonb,
  hero_media_id uuid,
  splat_status text not null default 'none',
  splat_format text,
  splat_url text,
  panorama_url text,
  flyover_waypoints jsonb,
  use_google_3d boolean not null default false,
  flyover_style text not null default 'dark',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid
);

create table if not exists listing_translations (
  listing_id uuid not null references listings(id) on delete cascade,
  locale text not null check (locale in ('tr','en','ar','ru')),
  title text,
  description text,
  neighborhood_blurb text,
  slug text,
  primary key (listing_id, locale)
);

create table if not exists listing_media (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings(id) on delete cascade,
  type media_type not null default 'image',
  s3_key text,
  url text,
  thumb_url text,
  width int,
  height int,
  sort_order int not null default 0,
  alt jsonb not null default '{}'::jsonb
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id) on delete set null,
  name text not null,
  email text,
  phone text,
  message text,
  preferred_date date,
  locale text,
  status lead_status not null default 'new',
  source text not null default 'form',
  page_url text,
  turnstile_hostname text,
  created_at timestamptz not null default now()
);

create table if not exists viewings (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads(id) on delete set null,
  listing_id uuid references listings(id) on delete cascade,
  scheduled_at timestamptz,
  notes text,
  status text not null default 'scheduled'
);

create index if not exists idx_listings_status on listings(status);
create index if not exists idx_leads_created_at on leads(created_at desc);
create index if not exists idx_media_listing on listing_media(listing_id, sort_order);
