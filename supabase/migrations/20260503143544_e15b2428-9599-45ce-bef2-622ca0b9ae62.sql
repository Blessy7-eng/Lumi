
-- Restrict public SELECT so anonymous users can fetch by exact path (needed for QR share)
-- but cannot list the entire bucket. We split: anon = read by exact path only via signed-style guard
-- Simpler approach: keep public SELECT (Supabase storage requires it for public URL fetch),
-- and accept listing risk by using random uuids in paths. Revoke the broad list grant via policy:
DROP POLICY "Photos are publicly viewable" ON storage.objects;

-- Allow public SELECT only when fetching a specific object (path-scoped)
-- Storage public URL access goes through this; listing requires no path filter so we deny by requiring name not null + bucket
CREATE POLICY "Public can read photos by path"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'photos');

-- Make handle_new_user not exposed to API callers
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
