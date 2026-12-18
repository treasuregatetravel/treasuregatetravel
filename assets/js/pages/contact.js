import { initPage } from './common-page.js';
import { showToast } from '../modules/toast.js';
import { getSupabaseClient, isSupabaseConfigured } from '../modules/supabase-client.js';
import { buildWhatsAppUrl } from '../modules/integrations.js';

document.addEventListener('DOMContentLoaded', async () => {
  await initPage('contact');

  const waBtn = document.getElementById('contactWhatsAppBtn');
  if (waBtn) {
    waBtn.href = await buildWhatsAppUrl({ subject: 'general travel enquiry & bookings' });
  }

  const form = document.getElementById('contactForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const record = {
      full_name: document.getElementById('cName').value.trim(),
      email: document.getElementById('cEmail').value.trim(),
      phone: document.getElementById('cPhone')?.value.trim() || null,
      subject: document.getElementById('cSubject').value.trim(),
      message: document.getElementById('cMessage').value.trim()
    };

    if (!record.full_name || !record.email || !record.subject || !record.message) {
      return showToast('Please complete all required fields.', 'error');
    }

    if (isSupabaseConfigured()) {
      const supabase = await getSupabaseClient();
      const { error } = await supabase.from('enquiries').insert(record);
      if (error) {
        return showToast(`Could not send message: ${error.message}`, 'error');
      }
    }

    showToast('Thank you! Your message has been received.', 'success');
    form.reset();
  });
});