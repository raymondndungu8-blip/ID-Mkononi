-- Add AI processing tracking columns to found_ids
ALTER TABLE public.found_ids
  ADD COLUMN IF NOT EXISTS ai_processing_status TEXT DEFAULT 'pending' CHECK (ai_processing_status IN ('pending', 'completed', 'failed')),
  ADD COLUMN IF NOT EXISTS face_match_confidence INTEGER,
  ADD COLUMN IF NOT EXISTS face_match_result JSONB;

-- Create face_matches table for audit history of face matching attempts
CREATE TABLE IF NOT EXISTS public.face_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  found_id_id UUID NOT NULL REFERENCES public.found_ids(id) ON DELETE CASCADE,
  selfie_url TEXT NOT NULL,
  match_confidence INTEGER NOT NULL CHECK (match_confidence >= 0 AND match_confidence <= 100),
  match_level TEXT NOT NULL CHECK (match_level IN ('high', 'medium', 'low')),
  reasoning TEXT,
  facial_similarities JSONB DEFAULT '[]'::jsonb,
  facial_differences JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_found_ids_ai_processing_status ON public.found_ids(ai_processing_status);
CREATE INDEX IF NOT EXISTS idx_found_ids_face_match_confidence ON public.found_ids(face_match_confidence);
CREATE INDEX IF NOT EXISTS idx_face_matches_found_id_id ON public.face_matches(found_id_id);
CREATE INDEX IF NOT EXISTS idx_face_matches_created_at ON public.face_matches(created_at);

-- Enable RLS on face_matches
ALTER TABLE public.face_matches ENABLE ROW LEVEL SECURITY;

-- RLS policies for face_matches
CREATE POLICY "Authenticated users can view face matches for their own reports"
ON public.face_matches FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.found_ids
    WHERE found_ids.id = face_matches.found_id_id
    AND found_ids.reporter_id = auth.uid()
  )
);

CREATE POLICY "Authenticated users can insert face matches for their own reports"
ON public.face_matches FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.found_ids
    WHERE found_ids.id = face_matches.found_id_id
    AND found_ids.reporter_id = auth.uid()
  )
);

-- Add helpful comment
COMMENT ON COLUMN public.found_ids.ai_processing_status IS 'Tracks AI OCR processing status: pending, completed, failed';
COMMENT ON COLUMN public.found_ids.face_match_confidence IS 'Confidence score (0-100) from face matching';
COMMENT ON COLUMN public.found_ids.face_match_result IS 'Full face matching result JSON from match-face edge function';
COMMENT ON TABLE public.face_matches IS 'Audit history of face matching attempts between selfies and ID photos';
