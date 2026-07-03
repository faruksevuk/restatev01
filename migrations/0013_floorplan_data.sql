-- 0013_floorplan_data.sql — store the editable floor-plan model alongside the
-- rendered SVG (floorplan_url). Lets the generator tool reopen & re-edit a plan.
alter table listings add column if not exists floorplan_data jsonb;
