import { initPage } from './common-page.js';
import { DESTINATIONS } from '../modules/catalog.js';

document.addEventListener('DOMContentLoaded', async () => {
  await initPage('destinations');
  const grid = document.getElementById('destinationsGrid');
  if (!grid) return;

  grid.innerHTML = DESTINATIONS.map((dest) => `
    <article class="card">
      <div class="card-media">
        <img src="${dest.image}" alt="${dest.name}" loading="lazy" />
      </div>
      <div class="card-body">
        <span class="card-meta">${dest.region} &bull; Best: ${dest.season}</span>
        <h3 class="card-title">${dest.name}</h3>
        <p class="card-text">${dest.summary}</p>
        <div class="card-footer">
          <a href="./destination-details.html?slug=${encodeURIComponent(dest.slug)}" class="btn btn-outline">Read Guide</a>
        </div>
      </div>
    </article>
  `).join('');
});