import { initPage } from './common-page.js';
import { showToast } from '../modules/toast.js';
import { submitTravelRequest } from '../modules/requests.js';
import { getCurrentUser, fetchMyProfile } from '../modules/auth.js';

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function renderConfirmationReceipt(result) {
  const container = document.getElementById('requestConfirmation');
  const form = document.getElementById('travelRequestForm');
  if (!container || !form) return;

  form.style.display = 'none';
  container.style.display = 'block';

  container.innerHTML = `
    <div class="detail-card" style="border-top: 5px solid var(--color-success); max-width: 720px; margin-inline: auto;">
      <span class="card-meta">ENQUIRY REGISTERED &bull; STATUS: ${escapeHtml(result.status)}</span>
      <h2 style="margin-top: 0.35rem;">Reference Code: <span style="color: var(--color-turquoise-600);">${escapeHtml(result.reference_code)}</span></h2>
      <p style="color: var(--color-text-secondary); margin: 0.75rem 0 1.25rem;">
        Thank you, <strong>${escapeHtml(result.customer_name)}</strong>. Your travel request has been recorded.
        Please note that an initial travel enquiry is <strong>not yet a confirmed reservation</strong>—our specialists will review availability and send a quotation.
      </p>
      <div style="background: var(--color-bg-light); padding: 1rem; border-radius: var(--radius-sm); margin-bottom: 1.25rem; font-size: 0.92rem;">
        <p><strong>Destination / Package:</strong> ${escapeHtml(result.destination_text || 'To be advised')}</p>
        <p><strong>Departure Date:</strong> ${escapeHtml(result.departure_date || 'Flexible')}</p>
        <p><strong>Travellers:</strong> ${result.adults_count} Adult(s)${result.children_count ? `, ${result.children_count} Child(ren)` : ''}</p>
        <p><strong>Storage Status:</strong> ${result.persisted ? 'Saved to Supabase Database' : 'Preview mode (configure Supabase in Phase 5)'}</p>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
        <button type="button" id="newRequestBtn" class="btn btn-primary">Submit Another Request</button>
        <a href="./account.html" class="btn btn-outline">Track in My Account</a>
      </div>
    </div>
  `;

  document.getElementById('newRequestBtn')?.addEventListener('click', () => {
    container.style.display = 'none';
    form.reset();
    form.style.display = 'block';
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  await initPage('');

  // Pre-fill package slug from URL query if present
  const params = new URLSearchParams(window.location.search);
  const pkgParam = params.get('package');
  if (pkgParam) {
    document.getElementById('trDest').value = pkgParam.replace(/-/g, ' ');
  }

  // Auto-fill customer details if signed in
  const user = await getCurrentUser().catch(() => null);
  if (user) {
    const profile = await fetchMyProfile(user.id).catch(() => null);
    document.getElementById('trName').value = profile?.full_name || user.user_metadata?.full_name || '';
    document.getElementById('trEmail').value = user.email || '';
    document.getElementById('trPhone').value = profile?.phone || user.user_metadata?.phone || '';
  }

  const form = document.getElementById('travelRequestForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      const result = await submitTravelRequest({
        requestType: 'standard',
        customerName: document.getElementById('trName').value,
        customerEmail: document.getElementById('trEmail').value,
        customerPhone: document.getElementById('trPhone').value,
        destinationText: document.getElementById('trDest').value,
        departureDate: document.getElementById('trDepart').value,
        adultsCount: Number(document.getElementById('trTravelers').value) || 1,
        budgetLabel: document.getElementById('trBudget')?.value || '',
        notes: document.getElementById('trNotes').value
      });

      showToast(`Request submitted! Ref: ${result.reference_code}`, 'success', 4500);
      renderConfirmationReceipt(result);
    } catch (err) {
      showToast(err.message || 'Could not submit travel request.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Travel Request';
    }
  });
});