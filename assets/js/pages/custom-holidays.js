import { initPage } from './common-page.js';
import { showToast } from '../modules/toast.js';
import { submitTravelRequest, calculateTripDuration } from '../modules/requests.js';

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

document.addEventListener('DOMContentLoaded', async () => {
  await initPage('custom');

  const departInput = document.getElementById('chDepart');
  const returnInput = document.getElementById('chReturn');
  const preview = document.getElementById('durationPreview');

  function updateDuration() {
    if (!departInput.value || !returnInput.value) {
      preview.textContent = '';
      return;
    }
    const duration = calculateTripDuration(departInput.value, returnInput.value);
    if (!duration) {
      preview.style.color = 'var(--color-danger)';
      preview.textContent = 'Return date must be after the departure date.';
    } else {
      preview.style.color = 'var(--color-turquoise-600)';
      preview.textContent = `Calculated Trip Duration: ${duration.nights} Nights / ${duration.days} Days`;
    }
  }

  departInput?.addEventListener('change', updateDuration);
  returnInput?.addEventListener('change', updateDuration);

  const form = document.getElementById('customHolidayForm');
  const receiptBox = document.getElementById('customHolidayReceipt');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting Request...';

    try {
      const duration = calculateTripDuration(departInput.value, returnInput.value);
      const result = await submitTravelRequest({
        requestType: 'custom_holiday',
        customerName: document.getElementById('chName').value,
        customerEmail: document.getElementById('chEmail').value,
        customerPhone: document.getElementById('chPhone').value,
        destinationText: document.getElementById('chDest').value,
        departureDate: departInput.value,
        returnDate: returnInput.value,
        adultsCount: Number(document.getElementById('chAdults').value) || 1,
        childrenCount: Number(document.getElementById('chChildren').value) || 0,
        preferredHotelStars: document.getElementById('chHotel').value,
        budgetLabel: document.getElementById('chBudget').value,
        notes: document.getElementById('chNotes').value
      });

      showToast(`Custom holiday enquiry saved! Ref: ${result.reference_code}`, 'success', 4500);
      form.style.display = 'none';
      receiptBox.style.display = 'block';
      receiptBox.innerHTML = `
        <div class="detail-card" style="border-top: 5px solid var(--color-gold-500); max-width: 720px; margin-inline: auto;">
          <span class="card-meta">CUSTOM HOLIDAY ENQUIRY &bull; ${escapeHtml(result.status)}</span>
          <h2 style="margin-top: 0.35rem;">Reference Code: <span style="color: var(--color-turquoise-600);">${escapeHtml(result.reference_code)}</span></h2>
          <p style="color: var(--color-text-secondary); margin: 0.75rem 0 1.25rem;">
            Your custom trip to <strong>${escapeHtml(result.destination_text)}</strong>
            ${duration ? `(${duration.nights} nights / ${duration.days} days)` : ''} has been logged.
            This enquiry is a request for a tailored quotation—not an automatic booking confirmation.
          </p>
          <button type="button" id="planAnotherBtn" class="btn btn-primary">Plan Another Custom Trip</button>
        </div>
      `;

      document.getElementById('planAnotherBtn')?.addEventListener('click', () => {
        receiptBox.style.display = 'none';
        form.reset();
        preview.textContent = '';
        form.style.display = 'block';
      });
    } catch (err) {
      showToast(err.message || 'Could not submit custom holiday request.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Custom Holiday Request';
    }
  });
});