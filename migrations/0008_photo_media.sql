-- 0008_photo_media.sql — point listings at the self-hosted mockup photos.
update listings set cover_image = '/demo/listing-1.jpg' where id = '11111111-1111-1111-1111-111111111111';
update listings set cover_image = '/demo/listing-2.jpg' where id = '22222222-2222-2222-2222-222222222222';
update listings set cover_image = '/demo/listing-3.jpg' where id = '33333333-3333-3333-3333-333333333333';

delete from listing_media where listing_id in (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333'
);
insert into listing_media (listing_id, type, url, sort_order, alt) values
  ('11111111-1111-1111-1111-111111111111','image','/demo/listing-1.jpg',0,'{}'::jsonb),
  ('11111111-1111-1111-1111-111111111111','image','/demo/listing-1b.jpg',1,'{}'::jsonb),
  ('22222222-2222-2222-2222-222222222222','image','/demo/listing-2.jpg',0,'{}'::jsonb),
  ('33333333-3333-3333-3333-333333333333','image','/demo/listing-3.jpg',0,'{}'::jsonb),
  ('33333333-3333-3333-3333-333333333333','image','/demo/listing-3b.jpg',1,'{}'::jsonb);
