import { APP_CONFIG } from '../config.js';
import { getSupabaseClient, isSupabaseConfigured } from './supabase-client.js';

let cachedWhatsappNumber = null;

export async function getConfiguredWhatsappNumber() {
  if (cachedWhatsappNumber) return cachedWhatsappNumber;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await getSupabaseClient();
      const { data } = await supabase
        .from('website_settings')
        .select('whatsapp_number')
        .eq('id', 1)
        .single();
      if (data?.whatsapp_number) {
        cachedWhatsappNumber = String(data.whatsapp_number).replace(/[^\d]/g, '');
        return cachedWhatsappNumber;
      }
    } catch (_) {
      // Fallback to APP_CONFIG
    }
  }

  cachedWhatsappNumber = String(APP_CONFIG.whatsappNumber || '971500000000').replace(/[^\d]/g, '');
  return cachedWhatsappNumber;
}

export async function buildWhatsAppUrl({ subject = 'general holiday enquiry', referenceCode = '' } = {}) {
  const phone = await getConfiguredWhatsappNumber();
  const refPart = referenceCode ? ` (Ref: ${referenceCode})` : '';
  const text = `Hello Treasure Gate Travel, I would like assistance regarding: ${subject}${refPart}.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/**
 * Triggers a notification via Supabase Edge Function if available,
 * with a clean fallback when no email service secret is configured.
 */
export async function triggerNotification({ notificationType, recipientEmail, referenceCode = '', payload = {} }) {
  if (!isSupabaseConfigured()) {
    return { sent: false, mode: 'fallback_preview', note: 'Email service not configured yet.' };
  }

  try {
    const supabase = await getSupabaseClient();
    const { data, error } = await supabase.functions.invoke('send-notification', {
      body: {
        notification_type: notificationType,
        recipient_email: recipientEmail,
        reference_code: referenceCode,
        payload
      }
    });

    if (error) {
      return { sent: false, mode: 'fallback_logged', note: error.message };
    }
    return { sent: true, mode: 'edge_function', data };
  } catch (err) {
    return { sent: false, mode: 'fallback_logged', note: err.message };
  }
}