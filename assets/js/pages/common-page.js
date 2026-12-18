import { initI18n } from '../i18n.js';
import { renderLayout } from '../modules/layout.js';

export async function initPage(activeNav = '') {
  renderLayout(activeNav);
  await initI18n();
}