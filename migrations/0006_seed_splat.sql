-- 0006_seed_splat.sql — attach a sample 3DGS asset to the apartment listing so the
-- Spark viewer is demonstrable. Replace with the property's real scan in production.
update listings
set splat_url = 'https://sparkjs.dev/assets/splats/butterfly.spz',
    splat_format = 'spz',
    splat_status = 'ready'
where id = '11111111-1111-1111-1111-111111111111';
