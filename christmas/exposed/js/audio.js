/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Procedural Web Audio SFX & Music Box
   Zero external audio files; starts only on user interaction; pauses when hidden.
   ========================================================================== */

import { loadPreferences, savePreferences } from './storage.js';

class SoundEngine {
  constructor() {
    this.prefs = loadPreferences();
    this.enabled = Boolean(this.prefs.soundEnabled);
    this.ctx = null;
    this.musicTimer = null;
    this.noteStep = 0;

    if (this.enabled) {
      // Try starting immediately on load (handles both sync running and async resume)
      this.unlockAndStart();

      // Fallback if browser keeps AudioContext suspended until first user gesture
      // iOS Safari requires touchend/click + a silent buffer playback to unlock Web Audio.
      const unlockOnFirstGesture = (event) => {
        if (event.target && event.target.closest && event.target.closest('#btn-sound-toggle')) {
          return;
        }
        if (!this.enabled) return;
        this.unlockAndStart(() => {
          window.removeEventListener('pointerdown', unlockOnFirstGesture, true);
          window.removeEventListener('touchstart', unlockOnFirstGesture, true);
          window.removeEventListener('touchend', unlockOnFirstGesture, true);
          window.removeEventListener('click', unlockOnFirstGesture, true);
          window.removeEventListener('keydown', unlockOnFirstGesture, true);
        });
      };
      window.addEventListener('pointerdown', unlockOnFirstGesture, true);
      window.addEventListener('touchstart', unlockOnFirstGesture, true);
      window.addEventListener('touchend', unlockOnFirstGesture, true);
      window.addEventListener('click', unlockOnFirstGesture, true);
      window.addEventListener('keydown', unlockOnFirstGesture, true);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stopMusicLoop();
        if (this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else if (this.enabled) {
        this.unlockAndStart();
      }
    });
  }

  playSilentUnlock(ctx) {
    try {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch {}
  }

  unlockAndStart(onRunning) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playSilentUnlock(ctx);
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        this.playSilentUnlock(ctx);
        if (this.enabled && !document.hidden) {
          this.startMusicLoop();
        }
        if (ctx.state === 'running' && typeof onRunning === 'function') {
          onRunning();
        }
      }).catch(() => {});
    } else {
      this.startMusicLoop();
      if (typeof onRunning === 'function') onRunning();
    }
  }

  ensureContext() {
    if (!this.enabled) return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  toggle() {
    // If sound is marked ON but the browser suspended autoplay after a refresh,
    // one click on the sound button unlocks & starts it instead of turning it off.
    if (this.enabled && (!this.ctx || this.ctx.state !== 'running' || !this.musicTimer)) {
      this.unlockAndStart();
      this.playBells();
      return true;
    }

    this.enabled = !this.enabled;
    this.prefs.soundEnabled = this.enabled;
    savePreferences(this.prefs);

    if (this.enabled) {
      this.unlockAndStart();
      this.playBells();
    } else {
      this.stopMusicLoop();
    }
    return this.enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  tone(freq, { duration = 0.12, type = 'sine', gain = 0.12, delay = 0, slideTo = null } = {}) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors gracefully
    }
  }

  playClick() {
    this.tone(540, { duration: 0.06, type: 'triangle', gain: 0.14, slideTo: 720 });
  }

  playPaper() {
    this.tone(320, { duration: 0.09, type: 'sine', gain: 0.11, slideTo: 210 });
  }

  playTick() {
    this.tone(880, { duration: 0.07, type: 'triangle', gain: 0.16 });
  }

  playStamp() {
    this.tone(150, { duration: 0.18, type: 'sawtooth', gain: 0.22, slideTo: 52 });
    this.tone(95, { duration: 0.22, type: 'triangle', gain: 0.24, delay: 0.02, slideTo: 40 });
  }

  playGift() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.tone(freq, { duration: 0.18, type: 'triangle', gain: 0.2, delay: idx * 0.06 });
    });
  }

  playBells() {
    [1046.5, 1318.5, 1568].forEach((freq, idx) => {
      this.tone(freq, { duration: 0.28, type: 'sine', gain: 0.18, delay: idx * 0.08 });
      this.tone(freq * 2, { duration: 0.2, type: 'triangle', gain: 0.06, delay: idx * 0.08 });
    });
  }

  playBetrayal() {
    this.tone(311.13, { duration: 0.24, type: 'sawtooth', gain: 0.16, slideTo: 220 });
    this.tone(207.65, { duration: 0.35, type: 'triangle', gain: 0.18, delay: 0.18, slideTo: 155 });
  }

  playCelebrate() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      this.tone(freq, { duration: 0.28, type: 'triangle', gain: 0.2, delay: idx * 0.075 });
    });
  }

  startMusicLoop() {
    if (!this.enabled || this.musicTimer || document.hidden) return;
    // Rich festive Christmas music-box & bell chime loop
    const melody = [
      659.25, 659.25, 659.25, 0,
      659.25, 659.25, 659.25, 0,
      659.25, 783.99, 523.25, 587.33,
      659.25, 0, 0, 0,
      698.46, 698.46, 698.46, 698.46,
      698.46, 659.25, 659.25, 659.25,
      783.99, 783.99, 698.46, 587.33,
      523.25, 0, 0, 0,
    ];
    this.musicTimer = window.setInterval(() => {
      if (!this.enabled || document.hidden) return;
      const step = this.noteStep % melody.length;
      const freq = melody[step];
      this.noteStep += 1;
      if (freq > 0) {
        // Primary festive music-box tone (boosted from 0.022 to 0.13)
        this.tone(freq, { duration: 0.36, type: 'triangle', gain: 0.13 });
        // Crisp sleigh-bell / chime harmonic shimmer
        this.tone(freq * 2, { duration: 0.22, type: 'sine', gain: 0.045 });
        // Warm festive bass note on downbeats
        if (step % 4 === 0) {
          this.tone(freq * 0.5, { duration: 0.42, type: 'sine', gain: 0.065 });
        }
      }
    }, 380);
  }

  stopMusicLoop() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new SoundEngine();
