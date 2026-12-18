import { initPage } from './common-page.js';
import { HOTELS } from '../modules/catalog.js';

document.addEventListener('DOMContentLoaded', async () => {
  await initPage('hotels');
  const grid = document.getElementById('hotelsGrid');
  if (!grid) return;

  grid.innerHTML = HOTELS.map((hotel) => `
    <article class="card">
      <div class="card-media">
        <span class="card-badge">${hotel.stars}</span>
        <img src="${hotel.image}" alt="${hotel.name}" loading="lazy" />
      </div>
      <div class="card-body">
        <span class="card-meta">${hotel.location}</span>
        <h3 class="card-title">${hotel.name}</h3>
        <p class="card-text">${hotel.summary}</p>
        <div class="card-footer">
          <span class="price">$${hotel.pricePerNight} <small>/ night</small></span>
          <a href="./hotel-details.html?slug=${encodeURIComponent(hotel.slug)}" class="btn btn-outline">View Hotel</a>
        </div>
      </div>
    </article>
  `).join('');
});