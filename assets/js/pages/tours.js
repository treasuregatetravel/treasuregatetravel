import { initPage } from './common-page.js';
import { TOURS } from '../modules/catalog.js';

document.addEventListener('DOMContentLoaded', async () => {
  await initPage('tours');
  const grid = document.getElementById('toursGrid');
  if (!grid) return;

  grid.innerHTML = TOURS.map((tour) => `
    <article class="card">
      <div class="card-media">
        <span class="card-badge">${tour.duration}</span>
        <img src="${tour.image}" alt="${tour.title}" loading="lazy" />
      </div>
      <div class="card-body">
        <span class="card-meta">${tour.location}</span>
        <h3 class="card-title">${tour.title}</h3>
        <p class="card-text">${tour.summary}</p>
        <div class="card-footer">
          <span class="price">$${tour.price} <small>/ person</small></span>
          <a href="./travel-request.html" class="btn btn-outline">Enquire</a>
        </div>
      </div>
    </article>
  `).join('');
});