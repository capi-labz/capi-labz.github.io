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

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stopMusicLoop();
        if (this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else if (this.enabled) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.startMusicLoop();
      }
    });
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
    this.enabled = !this.enabled;
    this.prefs.soundEnabled = this.enabled;
    savePreferences(this.prefs);

    if (this.enabled) {
      this.ensureContext();
      this.playBells();
      this.startMusicLoop();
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
    this.tone(540, { duration: 0.06, type: 'triangle', gain: 0.09, slideTo: 720 });
  }

  playPaper() {
    this.tone(320, { duration: 0.09, type: 'sine', gain: 0.06, slideTo: 210 });
  }

  playTick() {
    this.tone(880, { duration: 0.07, type: 'triangle', gain: 0.11 });
  }

  playStamp() {
    this.tone(150, { duration: 0.18, type: 'sawtooth', gain: 0.16, slideTo: 52 });
    this.tone(95, { duration: 0.22, type: 'triangle', gain: 0.18, delay: 0.02, slideTo: 40 });
  }

  playGift() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.tone(freq, { duration: 0.16, type: 'triangle', gain: 0.11, delay: idx * 0.06 });
    });
  }

  playBells() {
    [1046.5, 1318.5, 1568].forEach((freq, idx) => {
      this.tone(freq, { duration: 0.24, type: 'sine', gain: 0.07, delay: idx * 0.08 });
    });
  }

  playBetrayal() {
    this.tone(311.13, { duration: 0.24, type: 'sawtooth', gain: 0.1, slideTo: 220 });
    this.tone(207.65, { duration: 0.35, type: 'triangle', gain: 0.12, delay: 0.18, slideTo: 155 });
  }

  playCelebrate() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      this.tone(freq, { duration: 0.25, type: 'triangle', gain: 0.1, delay: idx * 0.075 });
    });
  }

  startMusicLoop() {
    if (!this.enabled || this.musicTimer || document.hidden) return;
    // Gentle cozy festive music-box arpeggio (original motif)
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
      const freq = melody[this.noteStep % melody.length];
      this.noteStep += 1;
      if (freq > 0) {
        this.tone(freq, { duration: 0.34, type: 'sine', gain: 0.022 });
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
