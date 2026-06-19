-- 0011_batch_c.sql — lead "done" lifecycle, photo labels, land cadastral fields.
-- Idempotent: the runner re-applies every migration on each run.

-- #1 Kanban: timestamp for 24h auto-removal of finished leads.
alter table leads add column if not exists done_at timestamptz;
-- Retire the old won/lost columns into "done". Leave done_at null so these
-- seeded examples persist on the board (only cards finished from now on expire).
update leads set status = 'done' where status in ('won', 'lost');

-- #4 Optional per-photo labels (kitchen, master bedroom, …).
alter table listing_media add column if not exists label text;

-- #7 Land cadastral identifiers + demo values.
alter table listings add column if not exists ada_no text;
alter table listings add column if not exists parsel_no text;
update listings set ada_no = '1453', parsel_no = '27'
  where property_type = 'land' and ada_no is null;

-- Demo photo labels (matched by file so they survive id regeneration).
update listing_media set label = 'Living room'    where url like '%listing-1.jpg'  and label is null;
update listing_media set label = 'Kitchen'        where url like '%listing-1b%'     and label is null;
update listing_media set label = 'Master bedroom' where url like '%listing-1c%'     and label is null;
update listing_media set label = 'Bathroom'       where url like '%listing-1d%'     and label is null;
update listing_media set label = 'Balcony view'   where url like '%listing-1e%'     and label is null;

update listing_media set label = 'Aerial view'    where url like '%listing-2.jpg'  and label is null;
update listing_media set label = 'Plot boundary'  where url like '%listing-2b%'     and label is null;
update listing_media set label = 'Road frontage'  where url like '%listing-2c%'     and label is null;

update listing_media set label = 'Facade'         where url like '%listing-3.jpg'  and label is null;
update listing_media set label = 'Pool & garden'  where url like '%listing-3b%'     and label is null;
update listing_media set label = 'Living room'    where url like '%listing-3c%'     and label is null;
update listing_media set label = 'Master suite'   where url like '%listing-3d%'     and label is null;
update listing_media set label = 'Sea terrace'    where url like '%listing-3e%'     and label is null;
