/**
 * Treasure Gate Travel - Security, Accessibility & SEO Helpers
 * Defense-in-depth utilities for plain HTML/CSS/ES6+ frontend.
 */

export function escapeHtml(input) {
  return String(input ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

/**
 * Allows only safe http(s), relative paths, or mailto/tel links.
 * Blocks dangerous javascript: or data: URIs.
 */
export function sanitizeUrl(url, fallback = '#') {
  const raw = String(url || '').trim();
  if (!raw) return fallback;
  if (
    raw.startsWith('./') ||
    raw.startsWith('../') ||
    raw.startsWith('/') ||
    raw.startsWith('https://') ||
    raw.startsWith('http://') ||
    raw.startsWith('mailto:') ||
    raw.startsWith('tel:')
  ) {
    return raw;
  }
  return fallback;
}

/**
 * Client-side rate limit guard (e.g., max 3 submissions per 60 seconds per key).
 * Complements database RLS and edge/backend protections.
 */
export function checkRateLimit(actionKey, maxAttempts = 3, windowMs = 60000) {
  const storageKey = `wgt_rl_${actionKey}`;
  const now = Date.now();
  let timestamps = [];

  try {
    timestamps = JSON.parse(sessionStorage.getItem(storageKey) || '[]').filter(
      (t) => now - t < windowMs
    );
  } catch (_) {
    timestamps = [];
  }

  if (timestamps.length >= maxAttempts) {
    const waitSeconds = Math.ceil((windowMs - (now - timestamps[0])) / 1000);
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, waitSeconds)
    };
  }

  timestamps.push(now);
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(timestamps));
  } catch (_) {
    // Ignore storage quota errors
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Updates document title, meta description, canonical URL, and JSON-LD TravelAgency schema.
 */
export function applySeoMetadata({ title, description, canonicalPath = '' }) {
  if (title) {
    document.title = title;
  }

  if (description) {
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = description;
  }

  const baseUrl = window.location.origin || 'https://treasuregatetravel.com';
  const cleanPath = canonicalPath || window.location.pathname;
  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.href = `${baseUrl}${cleanPath}`;

  if (!document.getElementById('wgt-jsonld')) {
    const script = document.createElement('script');
    script.id = 'wgt-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'TravelAgency',
      name: 'Treasure Gate Travel',
      url: baseUrl,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Sharjah',
        addressCountry: 'AE'
      }
    });
    document.head.appendChild(script);
  }
}

/**
 * Enhances keyboard navigation by closing mobile nav on Escape key.
 */
export function initAccessibilityGuards() {
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      document.getElementById('navLinks')?.classList.remove('open');
    }
  });
}