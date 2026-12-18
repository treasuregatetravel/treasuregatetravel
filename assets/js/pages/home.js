import { initI18n } from '../i18n.js';
import { renderLayout } from '../modules/layout.js';
import { showToast } from '../modules/toast.js';

function initHeroCarousel() {
  const carousel = document.getElementById('homeHeroCarousel');
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll('.hero-slide'));
  const dots = Array.from(carousel.querySelectorAll('.hero-dot'));
  const previousButton = document.getElementById('heroPreviousSlide');
  const nextButton = document.getElementById('heroNextSlide');
  if (slides.length < 2 || dots.length !== slides.length || !previousButton || !nextButton) return;

  let activeIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains('is-active')));
  let autoplayTimer = null;

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle('is-active', slideIndex === activeIndex);
      dots[slideIndex].setAttribute('aria-pressed', String(slideIndex === activeIndex));
    });
  }

  function stopAutoplay() {
    if (autoplayTimer !== null) {
      window.clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  function startAutoplay() {
    stopAutoplay();
    if (!document.hidden) {
      autoplayTimer = window.setInterval(() => showSlide(activeIndex + 1), 6000);
    }
  }

  previousButton.addEventListener('click', () => {
    showSlide(activeIndex - 1);
    startAutoplay();
  });
  nextButton.addEventListener('click', () => {
    showSlide(activeIndex + 1);
    startAutoplay();
  });
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      showSlide(index);
      startAutoplay();
    });
  });

  carousel.addEventListener('focusin', stopAutoplay);
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) startAutoplay();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
  });

  showSlide(activeIndex);
  startAutoplay();
}

document.addEventListener('DOMContentLoaded', async () => {
  renderLayout('home');
  initHeroCarousel();
  await initI18n();

  const searchForm = document.getElementById('heroSearchForm');
  searchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const destination = document.getElementById('searchDestination').value.trim();
    const params = new URLSearchParams();
    if (destination) params.set('destination', destination);
    window.location.href = `./pages/packages.html?${params.toString()}`;
  });

  const newsletterForm = document.getElementById('newsletterForm');
  newsletterForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('newsletterEmail');
    if (!emailInput.value.trim()) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast('Thank you for subscribing! (Will sync to Supabase in Phase 5)', 'success');
    newsletterForm.reset();
  });
});