-- Migration 0011 · harden storage (advisor: public_bucket_allows_listing)
-- A public bucket serves objects via their public URL WITHOUT any SELECT policy.
-- The broad SELECT policy additionally allowed listing every file in the bucket.
-- Drop it: next/image public URLs keep working; bucket enumeration is disabled.
drop policy if exists "property_media public read" on storage.objects;
