/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Safe Storage Helpers
   SessionStorage for active game recovery; LocalStorage for preferences only.
   ========================================================================== */

const SESSION_KEY = 'capi_exposed_xmas2026_session_v1';
const PREF_KEY = 'capi_exposed_xmas2026_prefs_v1';

export function saveSessionState(state) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadSessionState() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function clearSessionState() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage unavailable; ignore safely
  }
}

export function loadPreferences() {
  const defaults = { soundEnabled: false, musicEnabled: false, motionPaused: false };
  try {
    const raw = window.localStorage.getItem(PREF_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return { ...defaults, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  } catch {
    return defaults;
  }
}

export function savePreferences(prefs) {
  try {
    window.localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}
