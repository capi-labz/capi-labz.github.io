/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Application Bootstrap
   ========================================================================== */

import { store } from './state.js';
import { renderCurrentScreen, handleBrandHomeClick } from './router.js';
import { initAmbientLayers, initDialogEnhancements, showToast } from './animations.js';
import { sound } from './audio.js';
import { loadPreferences, savePreferences } from './storage.js';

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

function bootstrap() {
  initAmbientLayers();
  initDialogEnhancements();

  const prefs = loadPreferences();
  syncSoundButton();
  syncMotionButton(Boolean(prefs.motionPaused));

  const soundBtn = document.getElementById('btn-sound-toggle');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const enabled = sound.toggle();
      syncSoundButton();
      showToast(enabled ? 'Festive sound & bells ON 🔊' : 'Sound muted 🔇', 1800);
    });
  }

  const motionBtn = document.getElementById('btn-motion-toggle');
  if (motionBtn) {
    motionBtn.addEventListener('click', () => {
      const current = loadPreferences();
      current.motionPaused = !current.motionPaused;
      savePreferences(current);
      syncMotionButton(current.motionPaused);
      showToast(current.motionPaused ? 'Background snow paused' : 'Background snow resumed ❄️', 1800);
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
