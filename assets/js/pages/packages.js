import { initPage } from './common-page.js';
import { PACKAGES } from '../modules/catalog.js';

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function renderPackages(items) {
  const grid = document.getElementById('packagesGrid');
  if (!grid) return;

  if (!items.length) {
    grid.innerHTML = `
      <div class="detail-card" style="grid-column: 1 / -1; text-align: center;">
        <h3>No packages found</h3>
        <p style="color: var(--color-text-secondary);">Try adjusting your search or filter criteria.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map((pkg) => `
    <article class="card">
      <div class="card-media">
        <span class="card-badge">${escapeHtml(pkg.duration.split('/')[0].trim())}</span>
        <img src="${escapeHtml(pkg.image)}" alt="${escapeHtml(pkg.title)}" loading="lazy" />
      </div>
      <div class="card-body">
        <span class="card-meta">${escapeHtml(pkg.category.toUpperCase())} &bull; ${escapeHtml(pkg.country)}</span>
        <h3 class="card-title">${escapeHtml(pkg.title)}</h3>
        <p class="card-text">${escapeHtml(pkg.summary)}</p>
        <div class="card-footer">
          <span class="price">$${pkg.price.toLocaleString()} <small>/ person</small></span>
          <a href="./package-details.html?slug=${encodeURIComponent(pkg.slug)}" class="btn btn-outline">View Details</a>
        </div>
      </div>
    </article>
  `).join('');
}

function applyFilters() {
  const query = document.getElementById('pkgSearch').value.trim().toLowerCase();
  const category = document.getElementById('pkgCategory').value;
  const maxPrice = Number(document.getElementById('pkgMaxPrice').value) || Infinity;
  const sort = document.getElementById('pkgSort').value;

  let filtered = PACKAGES.filter((pkg) => {
    const matchesQuery =
      !query ||
      pkg.title.toLowerCase().includes(query) ||
      pkg.destination.toLowerCase().includes(query) ||
      pkg.country.toLowerCase().includes(query);
    const matchesCategory = category === 'all' || pkg.category === category;
    const matchesPrice = pkg.price <= maxPrice;
    return matchesQuery && matchesCategory && matchesPrice;
  });

  if (sort === 'price_asc') filtered.sort((a, b) => a.price - b.price);
  if (sort === 'price_desc') filtered.sort((a, b) => b.price - a.price);

  renderPackages(filtered);
}

document.addEventListener('DOMContentLoaded', async () => {
  await initPage('packages');

  // Pre-fill destination search if navigated from homepage search bar
  const params = new URLSearchParams(window.location.search);
  const dest = params.get('destination');
  if (dest) {
    document.getElementById('pkgSearch').value = dest;
  }

  applyFilters();

  document.getElementById('packageFilterForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    applyFilters();
  });
});