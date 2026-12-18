ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS country_of_residence TEXT,
  ADD COLUMN IF NOT EXISTS nationality TEXT;
