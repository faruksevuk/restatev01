-- 0003_demo_fields.sql — VISION deltas: transaction type, lead intents, demo-friendly columns.

do $$ begin
  create type transaction_type as enum ('sale','rent');
exception when duplicate_object then null; end $$;

do $$ begin
  create type lead_intent as enum ('viewing','consultation','listing_request');
exception when duplicate_object then null; end $$;

alter table listings add column if not exists transaction_type transaction_type not null default 'sale';
alter table listings add column if not exists city text;
alter table listings add column if not exists cover_image text;

alter table leads add column if not exists intent lead_intent not null default 'viewing';

create index if not exists idx_listings_txn on listings(transaction_type);
create index if not exists idx_listings_type on listings(property_type);
