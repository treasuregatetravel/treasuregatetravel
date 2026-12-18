/**
 * Treasure Gate Travel - Global Configuration
 * SECURITY: Never place a Supabase service_role key or private API secret here.
 * Only use the public anon/publishable key in frontend code.
 */
export const APP_CONFIG = {
  appName: 'Treasure Gate Travel',
  defaultLanguage: 'en',
  supportedLanguages: ['en', 'ar'],
  defaultCurrency: 'USD',
  whatsappNumber: '971500000000',
  supabase: {
    url: 'https://jaykhsdhsaioaqhudcbi.supabase.co',
    anonKey: 'sb_publishable_rDQZS6X6TLF1KiohPK_SZA_u1-alqTH'
  }
};