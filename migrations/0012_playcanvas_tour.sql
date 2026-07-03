-- 0012_playcanvas_tour.sql — swap the 3D tour to the PlayCanvas viewer.
-- Point ready tours at the self-hosted, PlayCanvas-compatible compressed-PLY
-- splat (the old Spark .spz asset isn't readable by the PlayCanvas gsplat
-- loader). Idempotent.
update listings set splat_url = '/demo/tour.compressed.ply' where splat_status = 'ready';
