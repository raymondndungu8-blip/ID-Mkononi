-- Add missing columns to profiles table used by Settings.tsx (Profile tab)
-- Settings.tsx reads/writes profile.phone and profile.avatar_url
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;
