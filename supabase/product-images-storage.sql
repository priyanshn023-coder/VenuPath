-- DMart Navigator product image storage support.
-- Run manually only after confirming the existing schema and product-images bucket.
-- This migration does not recreate or seed any tables.

BEGIN;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS image_path text;

UPDATE storage.buckets
SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
WHERE id = 'product-images';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM storage.buckets WHERE id = 'product-images'
  ) THEN
    RAISE EXCEPTION 'The existing product-images storage bucket was not found.';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_product_image(
  p_product_id text,
  p_image_path text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator access is required.'
      USING ERRCODE = '42501';
  END IF;

  IF p_image_path IS NOT NULL AND (
    p_product_id IS NULL
    OR char_length(p_image_path) > 512
    OR char_length(p_image_path) <= char_length(p_product_id) + 1
    OR left(p_image_path, char_length(p_product_id) + 1) <> (p_product_id || '/')
    OR position('/' IN substring(p_image_path FROM char_length(p_product_id) + 2)) > 0
  ) THEN
    RAISE EXCEPTION 'The product image path is invalid.'
      USING ERRCODE = '22023';
  END IF;

  UPDATE public.products
  SET image_path = p_image_path
  WHERE id = p_product_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product % does not exist.', p_product_id
      USING ERRCODE = 'P0002';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_product_image(text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_product_image(text, text)
  TO authenticated;

DROP POLICY IF EXISTS "product_images_public_read" ON storage.objects;
CREATE POLICY "product_images_public_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "product_images_admin_insert" ON storage.objects;
CREATE POLICY "product_images_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'product-images'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "product_images_admin_update" ON storage.objects;
CREATE POLICY "product_images_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'product-images'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'product-images'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "product_images_admin_delete" ON storage.objects;
CREATE POLICY "product_images_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'product-images'
    AND public.is_admin()
  );

-- Restrictive guards ensure a pre-existing permissive Storage policy cannot
-- grant non-admin write access to this bucket. Other buckets are unaffected.
DROP POLICY IF EXISTS "product_images_admin_insert_guard" ON storage.objects;
CREATE POLICY "product_images_admin_insert_guard"
  ON storage.objects
  AS RESTRICTIVE
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id <> 'product-images' OR public.is_admin());

DROP POLICY IF EXISTS "product_images_admin_update_guard" ON storage.objects;
CREATE POLICY "product_images_admin_update_guard"
  ON storage.objects
  AS RESTRICTIVE
  FOR UPDATE
  TO anon, authenticated
  USING (bucket_id <> 'product-images' OR public.is_admin())
  WITH CHECK (bucket_id <> 'product-images' OR public.is_admin());

DROP POLICY IF EXISTS "product_images_admin_delete_guard" ON storage.objects;
CREATE POLICY "product_images_admin_delete_guard"
  ON storage.objects
  AS RESTRICTIVE
  FOR DELETE
  TO anon, authenticated
  USING (bucket_id <> 'product-images' OR public.is_admin());

COMMIT;
