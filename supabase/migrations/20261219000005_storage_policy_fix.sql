-- Fix fragile storage policy on the id-photos bucket
--
-- Migration 20260117114647_1bb73053-ff64-437f-9755-ef2eb5b13ce7 created a
-- storage SELECT policy that matched photos using:
--   f.photo_url LIKE '%' || name || '%'
-- This is fragile because the storage object `name` (e.g. "user123/photo.jpg")
-- is matched as a substring anywhere inside the full photo URL, which can
-- produce false positives when one photo URL contains another photo's name.
--
-- This migration drops that fragile policy (if still present) and replaces it
-- with a robust version that anchors the match to the storage path, including
-- the bucket prefix, and checks all three ID photo URL columns.

DROP POLICY IF EXISTS "Owners and verified users can view ID photos" ON storage.objects;

CREATE POLICY "Owners and verified users can view ID photos"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'id-photos'
  AND (
    -- Owner can always view their own photos (foldername = user id)
    auth.uid()::text = (storage.foldername(name))[1]
    OR
    -- Verified users can view photos for found_ids they have approved verification for
    EXISTS (
      SELECT 1 FROM public.found_ids f
      JOIN public.verification_requests vr ON vr.found_id_ref = f.id
      WHERE (
        -- Anchor the match to the storage path suffix (bucket prefix + object name)
        -- so the object name must appear at the end of the photo URL, not anywhere.
        f.photo_url ILIKE '%' || 'id-photos/' || name
        OR f.photo_front_url ILIKE '%' || 'id-photos/' || name
        OR f.photo_back_url ILIKE '%' || 'id-photos/' || name
      )
      AND vr.requester_id = auth.uid()
      AND vr.status = 'approved'
      AND vr.expires_at > now()
    )
  )
);
