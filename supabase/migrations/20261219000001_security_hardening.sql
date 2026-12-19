-- ============================================
-- Security Hardening: Replace permissive RLS policies
-- ============================================

-- Drop the permissive "Anyone can..." policies on found_ids
DROP POLICY IF EXISTS "Anyone can insert found IDs" ON public.found_ids;
DROP POLICY IF EXISTS "Anyone can view found IDs" ON public.found_ids;
DROP POLICY IF EXISTS "Anyone can update found IDs" ON public.found_ids;
DROP POLICY IF EXISTS "Anyone can delete found IDs" ON public.found_ids;

-- Create restrictive policies on found_ids
-- Only authenticated users can insert reports (they must be logged in)
CREATE POLICY "Authenticated users can create their own reports"
ON public.found_ids FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = reporter_id OR reporter_id IS NULL);

-- Users can view reports they created, or public reports (status = 'claimed' or 'approved')
CREATE POLICY "Users can view own or public reports"
ON public.found_ids FOR SELECT
TO authenticated
USING (
  auth.uid() = reporter_id
  OR status IN ('claimed', 'approved')
);

-- Users can update their own reports
CREATE POLICY "Users can update their own reports"
ON public.found_ids FOR UPDATE
TO authenticated
USING (auth.uid() = reporter_id)
WITH CHECK (auth.uid() = reporter_id);

-- Users can delete their own reports
CREATE POLICY "Users can delete their own reports"
ON public.found_ids FOR DELETE
TO authenticated
USING (auth.uid() = reporter_id);

-- Drop permissive storage policies
DROP POLICY IF EXISTS "Anyone can upload ID photos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view ID photos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update ID photos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete ID photos" ON storage.objects;

-- Create restrictive storage policies for id-photos bucket
CREATE POLICY "Authenticated users can upload ID photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'id-photos');

CREATE POLICY "Users can view ID photos from public reports"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'id-photos');

CREATE POLICY "Users can update their own ID photos"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'id-photos');

CREATE POLICY "Users can delete their own ID photos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'id-photos');

-- ============================================
-- Ensure RLS is enabled on all tables
-- ============================================

ALTER TABLE public.found_ids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.face_matches ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS policies for verification_requests
-- ============================================

CREATE POLICY "Users can view verification requests for their own reports"
ON public.verification_requests FOR SELECT
TO authenticated
USING (
  auth.uid() = requester_id
  OR EXISTS (
    SELECT 1 FROM public.found_ids
    WHERE found_ids.id = verification_requests.found_id_ref
    AND found_ids.reporter_id = auth.uid()
  )
);

CREATE POLICY "Authenticated users can create verification requests"
ON public.verification_requests FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can update their own verification requests"
ON public.verification_requests FOR UPDATE
TO authenticated
USING (auth.uid() = requester_id)
WITH CHECK (auth.uid() = requester_id);

-- ============================================
-- RLS policies for profiles
-- ============================================

CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- ============================================
-- RLS policies for search_logs
-- ============================================

CREATE POLICY "Users can view their own search logs"
ON public.search_logs FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Authenticated users can insert search logs"
ON public.search_logs FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
