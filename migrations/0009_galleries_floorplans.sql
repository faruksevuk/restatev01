-- 0009_galleries_floorplans.sql — richer galleries + floor plans.
alter table listings add column if not exists floorplan_url text;
update listings set floorplan_url = '/demo/floorplan-1.svg' where id = '11111111-1111-1111-1111-111111111111';
update listings set floorplan_url = '/demo/floorplan-3.svg' where id = '33333333-3333-3333-3333-333333333333';

delete from listing_media where listing_id in (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333'
);
insert into listing_media (listing_id, type, url, sort_order, alt) values
  ('11111111-1111-1111-1111-111111111111','image','/demo/listing-1.jpg',0,'{}'::jsonb),
  ('11111111-1111-1111-1111-111111111111','image','/demo/listing-1c.jpg',1,'{}'::jsonb),
  ('11111111-1111-1111-1111-111111111111','image','/demo/listing-1b.jpg',2,'{}'::jsonb),
  ('11111111-1111-1111-1111-111111111111','image','/demo/listing-1d.jpg',3,'{}'::jsonb),
  ('11111111-1111-1111-1111-111111111111','image','/demo/listing-1e.jpg',4,'{}'::jsonb),
  ('22222222-2222-2222-2222-222222222222','image','/demo/listing-2.jpg',0,'{}'::jsonb),
  ('22222222-2222-2222-2222-222222222222','image','/demo/listing-2b.jpg',1,'{}'::jsonb),
  ('22222222-2222-2222-2222-222222222222','image','/demo/listing-2c.jpg',2,'{}'::jsonb),
  ('33333333-3333-3333-3333-333333333333','image','/demo/listing-3.jpg',0,'{}'::jsonb),
  ('33333333-3333-3333-3333-333333333333','image','/demo/listing-3c.jpg',1,'{}'::jsonb),
  ('33333333-3333-3333-3333-333333333333','image','/demo/listing-3b.jpg',2,'{}'::jsonb),
  ('33333333-3333-3333-3333-333333333333','image','/demo/listing-3d.jpg',3,'{}'::jsonb),
  ('33333333-3333-3333-3333-333333333333','image','/demo/listing-3e.jpg',4,'{}'::jsonb);
