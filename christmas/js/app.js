/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Application Bootstrap
   ========================================================================== */

import { store } from './state.js';
import { renderCurrentScreen } from './router.js';
import { initAmbientLayers, initDialogEnhancements, showToast } from './animations.js';
import { sound } from './audio.js';
import { loadPreferences, savePreferences } from './storage.js';
import { initI18n, toggleLang, t, getLang } from './i18n.js';

const SOUND_ON_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E8B84B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#E8B84B"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
const SOUND_OFF_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,244,220,0.65)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15" stroke="#D63B45"/><line x1="17" y1="9" x2="23" y2="15" stroke="#D63B45"/></svg>`;

function syncSoundButton() {
  const btn = document.getElementById('btn-sound-toggle');
  if (!btn) return;
  const on = sound.isEnabled();
  btn.querySelector('.icon-btn__glyph').innerHTML = on ? SOUND_ON_SVG : SOUND_OFF_SVG;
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
