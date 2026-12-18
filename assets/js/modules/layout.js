import { toggleLanguage } from '../i18n.js';
import { buildWhatsAppUrl } from './integrations.js';

function getRootPrefix() {
  const path = window.location.pathname;
  return path.includes('/pages/') || path.includes('/admin/') ? '..' : '.';
}

export function renderLayout(activePage = 'home') {
  const prefix = getRootPrefix();

  const headerTarget = document.getElementById('site-header');
  if (headerTarget) {
    headerTarget.innerHTML = `
      <header class="site-header">
        <div class="container header-inner">
          <a href="${prefix}/index.html" class="brand-link" aria-label="Treasure Gate Travel">
            <img src="${prefix}/assets/images/logo.png" width="52" height="52" alt="" />
            <span class="brand-wordmark">
              <strong>Treasure Gate</strong>
              <span>Travel</span>
            </span>
          </a>

          <nav aria-label="Main navigation">
            <ul class="nav-links" id="navLinks">
              <li><a href="${prefix}/index.html" class="${activePage === 'home' ? 'active' : ''}" data-i18n="nav_home">Home</a></li>
              <li><a href="${prefix}/pages/packages.html" class="${activePage === 'packages' ? 'active' : ''}" data-i18n="nav_packages">Packages</a></li>
              <li><a href="${prefix}/pages/destinations.html" class="${activePage === 'destinations' ? 'active' : ''}" data-i18n="nav_destinations">Destinations</a></li>
              <li><a href="${prefix}/pages/hotels.html" class="${activePage === 'hotels' ? 'active' : ''}" data-i18n="nav_hotels">Hotels</a></li>
              <li><a href="${prefix}/pages/tours.html" class="${activePage === 'tours' ? 'active' : ''}" data-i18n="nav_tours">Tours</a></li>
              <li><a href="${prefix}/pages/custom-holidays.html" class="${activePage === 'custom' ? 'active' : ''}" data-i18n="nav_custom">Custom Holidays</a></li>
              <li><a href="${prefix}/pages/contact.html" class="${activePage === 'contact' ? 'active' : ''}" data-i18n="nav_contact">Contact</a></li>
            </ul>
          </nav>

          <div class="header-actions">
            <button id="langToggleBtn" class="btn btn-outline" type="button" data-i18n="lang_toggle">العربية</button>
            <a href="${prefix}/pages/account.html" class="btn btn-primary" data-i18n="nav_account">Account</a>
            <button id="mobileMenuBtn" class="mobile-menu-btn" type="button" aria-label="Toggle Menu">&#9776;</button>
          </div>
        </div>
      </header>
    `;

    document.getElementById('langToggleBtn')?.addEventListener('click', () => {
      toggleLanguage();
    });

    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
      document.getElementById('navLinks')?.classList.toggle('open');
    });
  }

  const footerTarget = document.getElementById('site-footer');
  if (footerTarget) {
    footerTarget.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <h3 class="footer-heading" data-i18n="brand_name">Treasure Gate Travel</h3>
              <p style="font-size: 0.92rem; line-height: 1.7;" data-i18n="footer_desc">
                Your trusted partner for luxury international holidays, family escapes, curated tours, and bespoke travel experiences worldwide.
              </p>
            </div>

            <div>
              <h4 class="footer-heading" data-i18n="footer_explore">Explore</h4>
              <ul class="footer-links">
                <li><a href="${prefix}/pages/packages.html" data-i18n="nav_packages">Packages</a></li>
                <li><a href="${prefix}/pages/destinations.html" data-i18n="nav_destinations">Destinations</a></li>
                <li><a href="${prefix}/pages/hotels.html" data-i18n="nav_hotels">Hotels</a></li>
                <li><a href="${prefix}/pages/tours.html" data-i18n="nav_tours">Tours</a></li>
              </ul>
            </div>

            <div>
              <h4 class="footer-heading" data-i18n="footer_company">Company</h4>
              <ul class="footer-links">
                <li><a href="${prefix}/pages/about.html" data-i18n="nav_about">About Us</a></li>
                <li><a href="${prefix}/pages/custom-holidays.html" data-i18n="nav_custom">Custom Holidays</a></li>
                <li><a href="${prefix}/pages/travel-request.html" data-i18n="nav_request">Travel Request</a></li>
                <li><a href="${prefix}/pages/contact.html" data-i18n="nav_contact">Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 class="footer-heading" data-i18n="footer_legal">Legal</h4>
              <ul class="footer-links">
                <li><a href="${prefix}/pages/privacy.html" data-i18n="legal_privacy">Privacy Policy</a></li>
                <li><a href="${prefix}/pages/terms.html" data-i18n="legal_terms">Terms & Conditions</a></li>
                <li><a href="${prefix}/pages/cookies.html" data-i18n="legal_cookies">Cookie Policy</a></li>
                <li><a href="${prefix}/pages/cancellation.html" data-i18n="legal_cancellation">Booking & Cancellation</a></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span data-i18n="footer_rights">&copy; 2026 Treasure Gate Travel. All rights reserved.</span>
            <span>Sharjah &bull; UAE &bull; Worldwide</span>
          </div>
        </div>
      </footer>
      <a id="floatingWhatsAppBtn" href="https://wa.me/971500000000" target="_blank" rel="noopener noreferrer" class="whatsapp-float" aria-label="Chat on WhatsApp">
        <span>WhatsApp</span>
      </a>
    `;

    buildWhatsAppUrl({ subject: 'holiday packages & travel advice' }).then((url) => {
      const btn = document.getElementById('floatingWhatsAppBtn');
      if (btn) btn.href = url;
    });
  }
}