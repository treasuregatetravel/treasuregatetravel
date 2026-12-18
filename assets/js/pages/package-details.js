import { initPage } from './common-page.js';
import { PACKAGES } from '../modules/catalog.js';

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

document.addEventListener('DOMContentLoaded', async () => {
  await initPage('packages');

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  const pkg = PACKAGES.find((p) => p.slug === slug) || PACKAGES[0];

  document.title = `${pkg.title} | Treasure Gate Travel`;

  const container = document.getElementById('packageDetailsContainer');
  if (!container) return;

  container.innerHTML = `
    <div>
      <img src="${escapeHtml(pkg.image)}" alt="${escapeHtml(pkg.title)}" class="detail-hero-img" />
      <div class="detail-card">
        <span class="card-meta">${escapeHtml(pkg.category.toUpperCase())} &bull; ${escapeHtml(pkg.country)} &bull; ${escapeHtml(pkg.duration)}</span>
        <h1 style="color: var(--color-navy-900); margin: 0.4rem 0 1rem;">${escapeHtml(pkg.title)}</h1>
        <p style="color: var(--color-text-secondary);">${escapeHtml(pkg.summary)}</p>
      </div>

      <div class="detail-card">
        <h2>Itinerary Highlights</h2>
        <ul class="check-list">
          ${pkg.itinerary.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </div>

      <div class="grid-2">
        <div class="detail-card">
          <h3>Included</h3>
          <ul class="check-list">
            ${pkg.included.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>
        <div class="detail-card">
          <h3>Excluded</h3>
          <ul class="check-list x-list">
            ${pkg.excluded.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </div>

    <aside class="detail-card" style="position: sticky; top: 96px;">
      <span class="card-meta">Starting From</span>
      <div class="price" style="font-size: 2rem; margin: 0.35rem 0 1rem;">
        $${pkg.price.toLocaleString()} <small>/ person</small>
      </div>
      <p style="font-size: 0.9rem; color: var(--color-text-secondary); margin-bottom: 1.25rem;">
        Travel enquiries are not automatically confirmed bookings. Our team will send you a tailored quotation.
      </p>
      <a href="./travel-request.html?package=${encodeURIComponent(pkg.slug)}" class="btn btn-primary" style="width: 100%; margin-bottom: 0.75rem;">
        Send Booking Enquiry
      </a>
      <a href="./contact.html" class="btn btn-accent" style="width: 100%;">
        WhatsApp Enquiry
      </a>
    </aside>
  `;
});