/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Application Bootstrap
   ========================================================================== */

import { store } from './state.js';
import { renderCurrentScreen, handleBrandHomeClick } from './router.js';
import { initAmbientLayers, initDialogEnhancements, showToast } from './animations.js';
import { sound } from './audio.js';
import { loadPreferences, savePreferences } from './storage.js';
import { initI18n, toggleLang, t, getLang } from './i18n.js';

function syncSoundButton() {
  const btn = document.getElementById('btn-sound-toggle');
  if (!btn) return;
  const on = sound.isEnabled();
  btn.querySelector('.icon-btn__glyph').textContent = on ? '🔊' : '🔇';
  btn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
}

function syncMotionButton(paused) {
  const btn = document.getElementById('btn-motion-toggle');
  document.body.classList.toggle('ambient-paused', paused);
  if (!btn) return;
  btn.querySelector('.icon-btn__glyph').textContent = paused ? '▶️' : '❄️';
  btn.setAttribute('aria-label', paused ? 'Resume background snow and lights' : 'Pause background snow and lights');
}

function syncLangButton() {
  const langBtn = document.getElementById('btn-lang-toggle');
  const backBtn = document.getElementById('btn-back-homepage');
  const lang = getLang();
  if (langBtn) {
    langBtn.setAttribute('aria-label', t('nav.toggleLangAria'));
    langBtn.setAttribute('aria-pressed', String(lang === 'si'));
  }
  if (backBtn) {
    backBtn.setAttribute('aria-label', t('nav.backHomeAria'));
  }
}

async function bootstrap() {
  initAmbientLayers();
  initDialogEnhancements();
  await initI18n();

  const prefs = loadPreferences();
  syncSoundButton();
  syncMotionButton(Boolean(prefs.motionPaused));
  syncLangButton();

  const langBtn = document.getElementById('btn-lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      sound.playClick();
      toggleLang();
      syncLangButton();
      renderCurrentScreen(store.getState());
      showToast(t('nav.langChangedToast'), 1800);
    });
  }

  const soundBtn = document.getElementById('btn-sound-toggle');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const enabled = sound.toggle();
      syncSoundButton();
      showToast(enabled ? t('nav.soundOnToast') : t('nav.soundOffToast'), 1800);
    });
  }

  const motionBtn = document.getElementById('btn-motion-toggle');
  if (motionBtn) {
    motionBtn.addEventListener('click', () => {
      const current = loadPreferences();
      current.motionPaused = !current.motionPaused;
      savePreferences(current);
      syncMotionButton(current.motionPaused);
      showToast(current.motionPaused ? t('nav.snowPausedToast') : t('nav.snowResumedToast'), 1800);
    });
  }

  const brandBtn = document.getElementById('btn-home-brand');
  if (brandBtn) {
    brandBtn.addEventListener('click', () => {
      handleBrandHomeClick();
    });
  }

  store.subscribe((state) => {
    renderCurrentScreen(state);
  });

  // Initial render
  renderCurrentScreen(store.getState());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
