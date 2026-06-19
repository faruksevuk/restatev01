-- 0005_seed_mock_admin.sql — mock leads (kanban) + viewings (calendar) for the admin demo.

delete from leads where source = 'demo';
insert into leads (listing_id, name, email, phone, message, locale, status, source, intent, created_at) values
  ('11111111-1111-1111-1111-111111111111','Ahmed Al-Rashid','ahmed@example.com','+971 50 123 4567','Interested in the Bosphorus residence, can I get a viewing this week?','ar','new','demo','viewing', now() - interval '6 hours'),
  ('22222222-2222-2222-2222-222222222222','John Smith','john@example.com','+1 415 555 0142','Is the Antalya land suitable for a boutique hotel?','en','new','demo','consultation', now() - interval '1 day'),
  (null,'Mehmet Yilmaz','mehmet.y@example.com','+90 533 222 1100','I would like to list my apartment in Kadikoy with you.','tr','new','demo','listing_request', now() - interval '2 days'),
  ('33333333-3333-3333-3333-333333333333','Olga Petrova','olga@example.com','+7 916 555 2233','Looking to rent the Kalkan villa for the summer season.','ru','contacted','demo','viewing', now() - interval '3 days'),
  ('11111111-1111-1111-1111-111111111111','Sarah Johnson','sarah@example.com','+44 7700 900123','Scheduled a visit, looking forward to it.','en','scheduled','demo','viewing', now() - interval '4 days'),
  ('33333333-3333-3333-3333-333333333333','Fatima Al-Sayed','fatima@example.com','+966 55 123 9876','We agreed terms on the villa rental.','ar','won','demo','viewing', now() - interval '8 days'),
  ('22222222-2222-2222-2222-222222222222','Viktor Ivanov','viktor@example.com','+7 921 555 7788','Decided to look elsewhere for now.','ru','lost','demo','consultation', now() - interval '12 days');

delete from viewings where status = 'demo' or notes like 'DEMO:%';
insert into viewings (listing_id, scheduled_at, notes, status) values
  ('11111111-1111-1111-1111-111111111111', date_trunc('day', now()) + interval '2 days' + interval '11 hours', 'DEMO: Sarah Johnson — Bosphorus apartment viewing', 'scheduled'),
  ('33333333-3333-3333-3333-333333333333', date_trunc('day', now()) + interval '4 days' + interval '14 hours', 'DEMO: Fatima Al-Sayed — Kalkan villa walkthrough', 'scheduled'),
  ('11111111-1111-1111-1111-111111111111', date_trunc('day', now()) + interval '6 days' + interval '16 hours', 'DEMO: Olga Petrova — second visit', 'scheduled'),
  ('22222222-2222-2222-2222-222222222222', date_trunc('day', now()) + interval '9 days' + interval '10 hours', 'DEMO: Antalya land site visit', 'scheduled'),
  ('33333333-3333-3333-3333-333333333333', date_trunc('day', now()) - interval '3 days' + interval '15 hours', 'DEMO: Completed villa tour', 'completed');
