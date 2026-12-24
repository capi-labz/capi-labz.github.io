/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — i18n JSON Loader (English & Sinhala)
   ========================================================================== */

import { loadPreferences, savePreferences } from './storage.js';

const SUPPORTED_LANGS = ['en', 'si'];
const dictionaries = {
  en: {},
  si: {},
};

let currentLang = 'en';

function resolvePath(obj, key) {
  if (!obj || !key) return undefined;
  return key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export async function initI18n() {
  const prefs = loadPreferences();
  try {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    if (urlLang && SUPPORTED_LANGS.includes(urlLang)) {
      currentLang = urlLang;
      prefs.lang = urlLang;
      savePreferences(prefs);
    } else if (prefs.lang && SUPPORTED_LANGS.includes(prefs.lang)) {
      currentLang = prefs.lang;
    }
  } catch {
    if (prefs.lang && SUPPORTED_LANGS.includes(prefs.lang)) {
      currentLang = prefs.lang;
    }
  }

  try {
    const [enRes, siRes] = await Promise.all([
      fetch('./i18n/en.json'),
      fetch('./i18n/si.json'),
    ]);
    if (enRes.ok) dictionaries.en = await enRes.json();
    if (siRes.ok) dictionaries.si = await siRes.json();
  } catch {
    // Graceful fallback if opened without HTTP server
  }

  applyDocumentLang();
  applyStaticI18n();
  return currentLang;
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) return currentLang;
  currentLang = lang;
  const prefs = loadPreferences();
  prefs.lang = lang;
  savePreferences(prefs);
  applyDocumentLang();
  applyStaticI18n();
  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === 'en' ? 'si' : 'en');
}

export function t(key, vars = null, fallback = '') {
  const primary = resolvePath(dictionaries[currentLang], key);
  const enFallback = resolvePath(dictionaries.en, key);
  let text = primary !== undefined ? primary : (enFallback !== undefined ? enFallback : fallback || key);

  if (vars && typeof text === 'string') {
    Object.keys(vars).forEach((k) => {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
    });
  }
  return text;
}

function applyDocumentLang() {
  document.documentElement.lang = currentLang;
  document.body.classList.toggle('lang-si', currentLang === 'si');
}

export function applyStaticI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;
    const val = t(key, null, el.textContent);
    if (val) el.textContent = val;
  });
}
