-- 0004_seed_demo.sql — demo content (idempotent: clears then re-inserts the demo rows).
-- Placeholder brand/listings/images to be replaced with the agent's real content.

-- Agent (singleton)
delete from agent_profile;
insert into agent_profile (id, name, title, photo_url, phone, whatsapp, email, socials, bio) values (
  gen_random_uuid(),
  'Mehmet Vefa',
  'Luxury Property Consultant',
  '/demo/agent.svg',
  '+90 532 000 00 00',
  '905320000000',
  'mehmet@example.com',
  '{"instagram":"https://instagram.com/","linkedin":"https://linkedin.com/"}'::jsonb,
  '{
    "tr":"Istanbul ve Antalya genelinde uluslararasi yatirimcilara birinci sinif mulkler sunan luks gayrimenkul danismani.",
    "en":"Luxury property consultant pairing international investors with first-class homes across Istanbul and Antalya.",
    "ar":"مستشار عقارات فاخرة يربط المستثمرين الدوليين بأرقى المنازل في إسطنبول وأنطاليا.",
    "ru":"Консультант по элитной недвижимости, подбирающий первоклассное жилье в Стамбуле и Анталии для международных инвесторов."
  }'::jsonb
);

-- Listings
delete from listings where id in (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333'
);

insert into listings
  (id, slug, status, transaction_type, property_type, city, price, currency, bedrooms, bathrooms, area_m2, lat, lng, features, cover_image, splat_status)
values
  ('11111111-1111-1111-1111-111111111111','bosphorus-view-residence','published','sale','apartment','Istanbul',1850000,'USD',4,3,240,41.0850,29.0510,
   '{"amenities":["Bosphorus view","Private pool","Smart home","24/7 concierge","Covered parking"]}'::jsonb,'/demo/listing-1.svg','ready'),
  ('22222222-2222-2222-2222-222222222222','antalya-coastal-land','published','sale','land','Antalya',720000,'USD',null,null,1200,36.8841,30.7056,
   '{"zoning":"Konut A-3","frontage_m":30,"buildable":true}'::jsonb,'/demo/listing-2.svg','none'),
  ('33333333-3333-3333-3333-333333333333','kalkan-sea-villa','published','rent','villa','Antalya',4500,'USD',5,4,420,36.2655,29.4140,
   '{"amenities":["Infinity pool","Panoramic sea view","Private garden","Staff quarters"],"rent_period":"month","deposit":9000,"min_term_months":12}'::jsonb,'/demo/listing-3.svg','none');

-- Translations (tr default, en, ar RTL, ru)
delete from listing_translations where listing_id in (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333'
);

insert into listing_translations (listing_id, locale, title, description, neighborhood_blurb, slug) values
  ('11111111-1111-1111-1111-111111111111','tr','Bogaz Manzarali Rezidans','Bogaz manzarali, ozel havuzlu ve akilli ev sistemli birinci sinif rezidans.','Sariyer kiyisinda, sosyal olanaklara yakin prestijli bir konum.','bogaz-manzarali-rezidans'),
  ('11111111-1111-1111-1111-111111111111','en','Bosphorus-View Residence','A first-class residence with a private pool, smart-home systems and uninterrupted Bosphorus views.','A prestigious address on the Sariyer shoreline, close to every amenity.','bosphorus-view-residence'),
  ('11111111-1111-1111-1111-111111111111','ar','إقامة بإطلالة على البوسفور','إقامة من الطراز الأول بمسبح خاص وأنظمة منزل ذكي وإطلالة دائمة على مضيق البوسفور.','عنوان مرموق على ساحل سارير قريب من جميع الخدمات.','bosphorus-view-residence'),
  ('11111111-1111-1111-1111-111111111111','ru','Резиденция с видом на Босфор','Первоклассная резиденция с собственным бассейном, системами умного дома и панорамным видом на Босфор.','Престижный адрес на берегу Сарыера рядом со всей инфраструктурой.','bosphorus-view-residence'),

  ('22222222-2222-2222-2222-222222222222','tr','Antalya Sahil Arsasi','Imar izinli, genis cepheli ve denize yakin yatirimlik arsa.','Gelisen Antalya sahil hattinda yuksek potansiyelli bir parsel.','antalya-sahil-arsasi'),
  ('22222222-2222-2222-2222-222222222222','en','Antalya Coastal Land','A buildable investment plot with wide frontage, residential zoning and proximity to the sea.','A high-potential parcel on Antalya''s growing coastal strip.','antalya-coastal-land'),
  ('22222222-2222-2222-2222-222222222222','ar','أرض ساحلية في أنطاليا','قطعة أرض استثمارية قابلة للبناء بواجهة واسعة وتصنيف سكني وقريبة من البحر.','قطعة واعدة على الشريط الساحلي المتنامي في أنطاليا.','antalya-coastal-land'),
  ('22222222-2222-2222-2222-222222222222','ru','Прибрежный участок в Анталии','Инвестиционный участок под застройку с широким фасадом, жилым зонированием и близостью к морю.','Перспективный участок на растущем побережье Анталии.','antalya-coastal-land'),

  ('33333333-3333-3333-3333-333333333333','tr','Kalkan Deniz Villasi','Sonsuzluk havuzlu, panoramik deniz manzarali, kiralik luks villa.','Kalkan tepelerinde sakin ve ozel bir konum.','kalkan-deniz-villasi'),
  ('33333333-3333-3333-3333-333333333333','en','Kalkan Sea Villa','A luxury villa for rent with an infinity pool, panoramic sea views and a private garden.','A quiet, exclusive position in the Kalkan hills.','kalkan-sea-villa'),
  ('33333333-3333-3333-3333-333333333333','ar','فيلا كالكان البحرية','فيلا فاخرة للإيجار بمسبح لا متناهٍ وإطلالات بانورامية على البحر وحديقة خاصة.','موقع هادئ وحصري في تلال كالكان.','kalkan-sea-villa'),
  ('33333333-3333-3333-3333-333333333333','ru','Морская вилла в Калкане','Роскошная вилла в аренду с бесконечным бассейном, панорамным видом на море и собственным садом.','Тихое эксклюзивное место на холмах Калкана.','kalkan-sea-villa');

-- Media (gallery placeholders — reuse the cover for now)
delete from listing_media where listing_id in (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333'
);

insert into listing_media (listing_id, type, url, sort_order, alt) values
  ('11111111-1111-1111-1111-111111111111','image','/demo/listing-1.svg',0,'{}'::jsonb),
  ('11111111-1111-1111-1111-111111111111','image','/demo/listing-3.svg',1,'{}'::jsonb),
  ('22222222-2222-2222-2222-222222222222','image','/demo/listing-2.svg',0,'{}'::jsonb),
  ('33333333-3333-3333-3333-333333333333','image','/demo/listing-3.svg',0,'{}'::jsonb),
  ('33333333-3333-3333-3333-333333333333','image','/demo/listing-1.svg',1,'{}'::jsonb);
