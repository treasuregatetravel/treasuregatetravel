import { getSupabaseClient } from '../modules/supabase-client.js';

const ALLOWED_BUCKETS = ['logos', 'destinations', 'packages', 'hotels', 'tours', 'testimonials'];
const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Validates and uploads an image file to a Supabase Storage bucket, returning its public URL.
 */
export async function uploadImageToBucket(bucket, file) {
  if (!ALLOWED_BUCKETS.includes(bucket)) {
    throw new Error(`Invalid storage bucket: ${bucket}`);
  }
  if (!file) {
    throw new Error('Please choose an image file.');
  }
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error('Unsupported file type. Use PNG, JPG, WEBP, or SVG.');
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('File exceeds the 5 MB size limit.');
  }

  const supabase = await getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `${bucket}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, { cacheControl: '3600', upsert: false });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
}