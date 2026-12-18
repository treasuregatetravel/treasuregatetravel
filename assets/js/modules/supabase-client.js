import { APP_CONFIG } from '../config.js';

let supabaseInstance = null;

export function isSupabaseConfigured() {
  return Boolean(
    APP_CONFIG.supabase?.url &&
    APP_CONFIG.supabase?.anonKey &&
    !APP_CONFIG.supabase.url.includes('YOUR_PROJECT')
  );
}

/**
 * Loads the official Supabase JS v2 ESM client from jsDelivr when configured.
 * Uses ONLY the public anon key (never service_role).
 */
export async function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (supabaseInstance) {
    return supabaseInstance;
  }

  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  supabaseInstance = createClient(APP_CONFIG.supabase.url, APP_CONFIG.supabase.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true
    }
  });
  return supabaseInstance;
}