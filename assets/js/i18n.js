import { APP_CONFIG } from './config.js';

const STORAGE_KEY = 'wgt_language';

/**
 * Determine the base path to /assets/i18n/ depending on page depth.
 */
function getI18nPath(lang) {
  const path = window.location.pathname;
  const isNested = path.includes('/pages/') || path.includes('/admin/');
  return `${isNested ? '..' : '.'}/assets/i18n/${lang}.json`;
}

/**
 * Load translation JSON and apply to DOM elements with [data-i18n].
 */
export async function setLanguage(lang) {
  const selectedLang = APP_CONFIG.supportedLanguages.includes(lang)
    ? lang
    : APP_CONFIG.defaultLanguage;

  try {
    const response = await fetch(getI18nPath(selectedLang));
    if (!response.ok) {
      throw new Error(`Failed to load translation file for: ${selectedLang}`);
    }

    const translations = await response.json();

    // Apply document direction and lang attribute
    const dir = selectedLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = selectedLang;
    document.documentElement.dir = dir;

    // Update all text elements marked with data-i18n
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (translations[key]) {
        el.textContent = translations[key];
      }
    });

    // Save preference
    localStorage.setItem(STORAGE_KEY, selectedLang);
    return selectedLang;
  } catch (error) {
    console.error('i18n Error:', error);
    return APP_CONFIG.defaultLanguage;
  }
}

export function getCurrentLanguage() {
  return localStorage.getItem(STORAGE_KEY) || APP_CONFIG.defaultLanguage;
}

export async function toggleLanguage() {
  const current = getCurrentLanguage();
  const next = current === 'en' ? 'ar' : 'en';
  return setLanguage(next);
}

export async function initI18n() {
  const savedLang = getCurrentLanguage();
  await setLanguage(savedLang);
}