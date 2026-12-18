-- Reflection photo website (Supabase)
-- Storage bucket used by the app: appreciation-photos

CREATE TABLE IF NOT EXISTS public.photo_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    photo_path TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Remove columns used by the old text/approval-based version.
-- The website now stores photos only.
ALTER TABLE public.photo_submissions
    ADD COLUMN IF NOT EXISTS photo_path TEXT;

ALTER TABLE public.photo_submissions
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.photo_submissions
    DROP COLUMN IF EXISTS recipient,
    DROP COLUMN IF EXISTS sender,
    DROP COLUMN IF EXISTS is_anonymous,
    DROP COLUMN IF EXISTS submission_type,
    DROP COLUMN IF EXISTS message,
    DROP COLUMN IF EXISTS status;

ALTER TABLE public.photo_submissions
    ALTER COLUMN photo_path SET NOT NULL;

ALTER TABLE public.photo_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can submit photos" ON public.photo_submissions;
DROP POLICY IF EXISTS "Anyone can view photos" ON public.photo_submissions;
DROP POLICY IF EXISTS "Anyone can view approved photos" ON public.photo_submissions;

CREATE POLICY "Anyone can submit reflection photos"
ON public.photo_submissions
FOR INSERT
TO anon
WITH CHECK (photo_path IS NOT NULL);

CREATE POLICY "Anyone can view reflection photos"
ON public.photo_submissions
FOR SELECT
TO anon
USING (true);

-- Create or make the image bucket public.
INSERT INTO storage.buckets (id, name, public)
VALUES ('appreciation-photos', 'appreciation-photos', TRUE)
ON CONFLICT (id) DO UPDATE SET public = TRUE;

DROP POLICY IF EXISTS "Anyone can upload reflection photos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view reflection photos" ON storage.objects;

CREATE POLICY "Anyone can upload reflection photos"
ON storage.objects
FOR INSERT
TO anon
WITH CHECK (bucket_id = 'appreciation-photos');

CREATE POLICY "Anyone can view reflection photos"
ON storage.objects
FOR SELECT
TO anon
USING (bucket_id = 'appreciation-photos');

-- Deletion is performed by the server using SUPABASE_SECRET_KEY.
-- Do not expose that key in client-side code.
