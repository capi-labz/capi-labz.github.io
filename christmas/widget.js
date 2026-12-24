/* ==========================================================================
   CAPI — Christmas Arcade 2026 Floating Santa Launcher
   1. Clicking the Santa bubble opens a creative small Language Picker popup.
   2. Selecting English or සිංහල saves the preference and opens the fun,
      minimal Christmas Path Selector (Tab View) in the chosen language.
   ========================================================================== */

(function mountChristmasSantaWidget() {
  if (document.getElementById('capi-xmas-santa-launcher')) return;

  const PREF_KEY = 'capi_exposed_xmas2026_prefs_v1';
  const LANG_KEY = 'capi_xmas_lang_v1';

  const COPY = {
    en: {
      tooltip: 'Psst… Santa left 2 secret files here 👀🎄',
      eyebrow: 'CAPI CHRISTMAS ARCADE',
      title: 'Hmm… Which Path? 🤔',
      sub: 'Two festive adventures. One holiday dilemma.',
      tabExposed: '🕵️ EXPOSED.',
      tabExposedPill: 'SQUAD',
      tabHidden: '🎅 Hidden Santa',
      tabHiddenPill: 'SPEED',
      exposedTitle: 'Expose the Squad',
      exposedHook: 'Secret votes, spicy Santa roasts & betrayals.',
      exposedPills: ['👥 3–8 Friends or Solo', '🎁 Mystery Gifts'],
      exposedCta: 'Take This Path →',
      hiddenTitle: 'Spot the Real Santa',
      hiddenHook: '30 seconds on the clock. Decoys everywhere!',
      hiddenPills: ['⏱️ 30s Rounds', '🔍 3 Levels'],
      hiddenCta: 'Take This Path →',
    },
    si: {
      tooltip: 'ශ්… සැන්ටා රහස් ලිපිගොනු 2ක් මෙතන දාලා ගිහින් 👀🎄',
      eyebrow: 'CAPI නත්තල් විශේෂ',
      title: 'හ්ම්… කොයි පාරෙද යන්නේ? 🤔',
      sub: 'විනෝදජනක නත්තල් අභියෝග දෙකක්. එකක් තෝරන්න!',
      tabExposed: '🕵️ EXPOSED.',
      tabExposedPill: 'කණ්ඩායම්',
      tabHidden: '🎅 Hidden Santa',
      tabHiddenPill: 'වේගවත්',
      exposedTitle: 'යාළුවන්ගේ රහස් එළියට',
      exposedHook: 'රහස් ඡන්ද, සැන්ටාගේ විහිළු සහ පාවාදීම්!',
      exposedPills: ['👥 3–8 යාළුවෝ / තනියම', '🎁 අබිරහස් තෑගි'],
      exposedCta: 'මේ පාරෙන් යමු →',
      hiddenTitle: 'සැඟවුණු සැන්ටාව සොයන්න',
      hiddenHook: 'තත්පර 30යි! බොරු සැන්ටාලා හැමතැනම.',
      hiddenPills: ['⏱️ තත්පර 30 අභියෝග', '🔍 අදියර 3ක්'],
      hiddenCta: 'මේ පාරෙන් යමු →',
    },
  };

  function getSavedLang() {
    try {
      const raw = window.localStorage.getItem(PREF_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && (p.lang === 'si' || p.lang === 'en')) return p.lang;
      }
      const l = window.localStorage.getItem(LANG_KEY);
      if (l === 'si' || l === 'en') return l;
    } catch {}
    return 'en';
  }

  function saveLang(lang) {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
      const raw = window.localStorage.getItem(PREF_KEY);
      const prefs = raw ? JSON.parse(raw) : {};
      prefs.lang = lang;
      window.localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    } catch {}
  }

  let currentLang = getSavedLang();
  let audioCtx = null;
  let musicTimer = null;
  let musicStep = 0;
  let songIdx = 0;
  let nextBeatTime = 0;
  let soundMuted = false;

  // Beat-accurate Christmas melodies (frequency Hz, beats at 126 BPM)
  const BEAT_SEC = 60 / 126;
  const CHRISTMAS_SONGS = [
    // 1. Deck the Halls (4/4 time: dotted-quarter, eighth, quarter, quarter...)
    [
      [587.33, 1.5], [523.25, 0.5], [493.88, 1], [440.0, 1],
      [392.0, 1], [440.0, 1], [493.88, 1], [392.0, 1],
      [440.0, 0.5], [493.88, 0.5], [523.25, 0.5], [440.0, 0.5],
      [493.88, 1.5], [440.0, 0.5], [392.0, 1], [369.99, 1], [392.0, 2],
    ],
    // 2. Joy to the World (exact 4/4 rhythm)
    [
      [1046.5, 1.5], [987.77, 0.75], [880.0, 0.25], [783.99, 1.5],
      [698.46, 0.5], [659.25, 1], [587.33, 1], [523.25, 1.5],
      [783.99, 0.5], [880.0, 1.5], [880.0, 0.5], [987.77, 1.5],
      [987.77, 0.5], [1046.5, 2.5], [0, 0.5],
    ],
    // 3. Jingle Bell Rock-style cheerful riff
    [
      [659.25, 0.5], [659.25, 0.5], [659.25, 1],
      [659.25, 0.5], [659.25, 0.5], [659.25, 1],
      [659.25, 0.5], [783.99, 0.5], [523.25, 0.75], [587.33, 0.25], [659.25, 2],
      [698.46, 0.5], [698.46, 0.5], [698.46, 0.75], [698.46, 0.25],
      [698.46, 0.5], [659.25, 0.5], [659.25, 0.5], [659.25, 0.5],
      [783.99, 0.5], [783.99, 0.5], [698.46, 0.5], [587.33, 0.5], [523.25, 2],
    ],
  ];

  function playSleighAt(t0, vol = 0.065) {
    if (soundMuted || !audioCtx) return;
    try {
      const len = Math.floor(audioCtx.sampleRate * 0.05);
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const hp = audioCtx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5400;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(vol, t0);
      src.connect(hp); hp.connect(g); g.connect(audioCtx.destination);
      src.start(t0);
    } catch {}
  }

  function scheduleNoteAt(freq, durSec, t0, volBoost = 0.26) {
    if (soundMuted || !freq || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const bass = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      const bg = audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      bass.type = 'sine';
      bass.frequency.setValueAtTime(freq * 0.5, t0);

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(volBoost, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + durSec * 0.88);

      bg.gain.setValueAtTime(0.0001, t0);
      bg.gain.linearRampToValueAtTime(volBoost * 0.45, t0 + 0.015);
      bg.gain.exponentialRampToValueAtTime(0.0008, t0 + durSec * 0.84);

      osc.connect(g); g.connect(audioCtx.destination);
      bass.connect(bg); bg.connect(audioCtx.destination);

      osc.start(t0); osc.stop(t0 + durSec);
      bass.start(t0); bass.stop(t0 + durSec);
    } catch {}
  }

  function runLookaheadScheduler() {
    if (soundMuted || !audioCtx) return;
    const lookaheadUntil = audioCtx.currentTime + 0.18;
    while (nextBeatTime < lookaheadUntil) {
      const song = CHRISTMAS_SONGS[songIdx % CHRISTMAS_SONGS.length];
      const [freq, beats] = song[musicStep % song.length];
      const durSec = beats * BEAT_SEC;

      if (freq > 0) {
        scheduleNoteAt(freq, durSec, nextBeatTime, 0.26);
        if (musicStep % 2 === 0) playSleighAt(nextBeatTime, 0.06);
      }

      nextBeatTime += durSec;
      musicStep += 1;
      if (musicStep >= song.length) {
        musicStep = 0;
        songIdx = (songIdx + 1) % CHRISTMAS_SONGS.length;
      }
    }
  }

  function startBubbleMusic() {
    if (soundMuted || musicTimer) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      // iOS Safari unlock: play 1-sample silent buffer inside user gesture
      const buf = audioCtx.createBuffer(1, 1, 22050);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.connect(audioCtx.destination);
      src.start(0);
      nextBeatTime = audioCtx.currentTime + 0.04;
      runLookaheadScheduler();
      musicTimer = setInterval(runLookaheadScheduler, 45);
    } catch {}
  }

  function stopBubbleMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  const host = document.createElement('div');
  host.id = 'capi-xmas-santa-launcher';
  host.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483000;';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  shadow.innerHTML = `
    <style>
      :host { all: initial; }
      *, *::before, *::after { box-sizing: border-box; }

      .wrap {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 10px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Sinhala", Roboto, sans-serif;
        opacity: 0;
        pointer-events: none;
        transform: translateY(16px);
        transition: opacity 0.45s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .wrap.revealed {
        opacity: 1;
        pointer-events: auto;
        transform: translateY(0);
      }

      /* Tooltip Bubble */
      .tooltip {
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: 248px;
        padding: 9px 12px;
        border-radius: 14px;
        background: #FFF4DC;
        color: #36251E;
        border: 2px solid #E8B84B;
        box-shadow: 0 12px 26px rgba(10, 22, 18, 0.25);
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.3;
        animation: tipIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      @keyframes tipIn {
        from { opacity: 0; transform: translateY(8px) scale(0.95); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .tooltip-trigger {
        appearance: none;
        background: transparent;
        border: 0;
        padding: 0;
        text-align: left;
        font: inherit;
        color: #8B1E2D;
        cursor: pointer;
      }
      .tooltip-trigger:hover { text-decoration: underline; }
      .close-tip {
        appearance: none;
        background: transparent;
        border: 0;
        color: #63493E;
        font-size: 13px;
        line-height: 1;
        cursor: pointer;
        padding: 2px 4px;
        border-radius: 6px;
      }
      .close-tip:hover { background: rgba(54, 37, 30, 0.08); }

      /* Floating Santa Bubble */
      .bubble {
        position: relative;
        appearance: none;
        width: 72px;
        height: 72px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        background: linear-gradient(160deg, #B52B3C 0%, #8B1E2D 100%);
        border: 3px solid #E8B84B;
        box-shadow: 0 8px 0 #5E111C, 0 14px 28px rgba(10, 22, 18, 0.35);
        cursor: pointer;
        padding: 0;
        transition: transform 0.16s ease, box-shadow 0.16s ease;
      }
      .bubble:hover { transform: translateY(-3px) scale(1.04); }
      .bubble:active { transform: translateY(3px); box-shadow: 0 3px 0 #5E111C; }
      .badge {
        position: absolute;
        top: -8px;
        right: -4px;
        padding: 2px 7px;
        border-radius: 999px;
        background: #E8B84B;
        color: #36251E;
        border: 2px solid #5E111C;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.05em;
      }
      .santa { width: 54px; height: 54px; }
      @keyframes bob {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      @media (prefers-reduced-motion: no-preference) {
        .bubble { animation: bob 2.8s ease-in-out infinite; }
      }

      /* Backdrop */
      .modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 2147483600;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: radial-gradient(circle at 50% 25%, rgba(22, 63, 48, 0.88), rgba(7, 20, 15, 0.93));
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }
      .modal-backdrop.open { display: flex; animation: fadeIn 0.22s ease-out both; }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

      /* Step 1: Small Creative Language Popup */
      .lang-popup {
        position: relative;
        width: 100%;
        max-width: 360px;
        max-height: calc(100dvh - 28px);
        overflow-y: auto;
        border-radius: 26px;
        background: linear-gradient(170deg, #163F30 0%, #0D271D 100%);
        color: #FFF4DC;
        border: 3px solid #E8B84B;
        box-shadow: 0 24px 55px rgba(0, 0, 0, 0.55), 0 0 0 5px rgba(139, 30, 45, 0.28);
        padding: 24px 22px 22px;
        text-align: center;
        animation: cardPop 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .lang-popup.hidden { display: none; }

      .lang-icon-top {
        font-size: 38px;
        line-height: 1;
        margin-bottom: 8px;
        filter: drop-shadow(0 4px 10px rgba(0,0,0,0.35));
      }
      .lang-popup h2 {
        margin: 0 0 4px;
        font-size: 20px;
        font-weight: 800;
        color: #FFFDF8;
      }
      .lang-popup p {
        margin: 0 0 18px;
        font-size: 13px;
        color: #E8B84B;
        font-weight: 700;
      }
      .lang-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
      .lang-choice {
        appearance: none;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        padding: 16px 12px;
        border-radius: 18px;
        background: #FFF4DC;
        color: #36251E;
        border: 2.5px solid #E8B84B;
        box-shadow: 0 5px 0 #9D7421;
        cursor: pointer;
        font-family: inherit;
        transition: transform 0.14s ease, box-shadow 0.14s ease, background 0.14s ease;
      }
      .lang-choice:hover {
        transform: translateY(-3px);
        background: #FFFDF8;
      }
      .lang-choice:active {
        transform: translateY(2px);
        box-shadow: 0 2px 0 #9D7421;
      }
      .lang-flag {
        width: 44px;
        height: 44px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        background: linear-gradient(155deg, #163F30 0%, #0F2C21 100%);
        color: #E8B84B;
        border: 2px solid #E8B84B;
        font-size: 14px;
        font-weight: 800;
        letter-spacing: 0.02em;
      }
      .lang-flag--si {
        background: linear-gradient(155deg, #B52B3C 0%, #8B1E2D 100%);
        color: #FFFDF8;
        font-size: 15px;
      }
      .lang-name { font-size: 15px; font-weight: 800; }
      .lang-sub { font-size: 11px; font-weight: 600; color: #63493E; }

      /* Step 2: Creative Minimal Path Selector */
      .modal-card {
        position: relative;
        width: 100%;
        max-width: 450px;
        max-height: calc(100dvh - 28px);
        overflow-y: auto;
        border-radius: 26px;
        background: #FFF4DC;
        color: #36251E;
        border: 3px solid #E8B84B;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55), 0 0 0 6px rgba(139, 30, 45, 0.28);
        animation: cardPop 0.3s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .modal-card.hidden { display: none; }
      @keyframes cardPop {
        from { opacity: 0; transform: translateY(16px) scale(0.95); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }

      .modal-header {
        position: relative;
        padding: 18px 20px 16px;
        background: linear-gradient(155deg, #163F30 0%, #0F2C21 100%);
        color: #FFF4DC;
        text-align: center;
        border-bottom: 3px solid #E8B84B;
      }
      .lights {
        display: flex;
        justify-content: center;
        gap: 14px;
        margin-bottom: 10px;
      }
      .bulb {
        width: 8px;
        height: 11px;
        border-radius: 50% 50% 45% 45%;
        box-shadow: 0 0 10px currentColor;
        animation: twinkle 1.8s ease-in-out infinite alternate;
      }
      .bulb:nth-child(3n+1) { background: #FF5964; color: #FF5964; }
      .bulb:nth-child(3n+2) { background: #FFD166; color: #FFD166; animation-delay: 0.45s; }
      .bulb:nth-child(3n)   { background: #52E5A8; color: #52E5A8; animation-delay: 0.9s; }
      @keyframes twinkle {
        from { opacity: 0.55; transform: scale(0.92); }
        to { opacity: 1; transform: scale(1.1); }
      }

      .top-mini-lang {
        position: absolute;
        top: 12px;
        left: 12px;
        display: inline-flex;
        padding: 2px;
        border-radius: 999px;
        background: rgba(255, 244, 220, 0.14);
        border: 1px solid rgba(232, 184, 75, 0.45);
        cursor: pointer;
      }
      .top-mini-lang span {
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        color: #FFF4DC;
      }
      .top-mini-lang span.active {
        background: #E8B84B;
        color: #36251E;
      }

      .close-modal {
        position: absolute;
        top: 12px;
        right: 12px;
        width: 30px;
        height: 30px;
        border-radius: 999px;
        border: 1.5px solid rgba(255, 244, 220, 0.3);
        background: rgba(255, 244, 220, 0.12);
        color: #FFF4DC;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        display: grid;
        place-items: center;
        transition: background 0.15s ease, transform 0.15s ease;
      }
      .close-modal:hover { background: rgba(255, 244, 220, 0.25); transform: rotate(90deg); }

      .eyebrow {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(232, 184, 75, 0.18);
        border: 1px solid rgba(232, 184, 75, 0.5);
        color: #E8B84B;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.08em;
        margin-bottom: 6px;
      }
      .modal-title {
        margin: 0;
        font-size: 21px;
        font-weight: 800;
        color: #FFFDF8;
      }
      .modal-sub {
        margin: 4px 0 0;
        font-size: 12.5px;
        color: rgba(255, 244, 220, 0.85);
      }

      .modal-body { padding: 16px 18px 20px; }

      /* Interactive Fork-in-the-Road Crossroads Scene */
      .crossroads-scene {
        position: relative;
        width: 100%;
        height: 176px;
        border-radius: 18px;
        overflow: hidden;
        background: #0E2920;
        border: 2px solid #DEC89B;
        box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.25);
        margin-bottom: 12px;
        user-select: none;
      }
      .crossroads-svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      .road-hit {
        cursor: pointer;
      }
      .road-glow {
        transition: opacity 0.3s ease;
      }
      .sign-group {
        cursor: pointer;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .sign-group:hover {
        transform: translateY(-2px) scale(1.03);
      }
      .child-group {
        transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
        transform-origin: 205px 144px;
      }
      .crossroads-scene[data-active="exposed"] .child-group {
        transform: translateX(-8px) rotate(-3deg);
      }
      .crossroads-scene[data-active="hidden"] .child-group {
        transform: translateX(8px) rotate(3deg);
      }
      @keyframes qFloat {
        0%, 100% { transform: translateY(0); opacity: 0.85; }
        50% { transform: translateY(-4px); opacity: 1; }
      }
      .q-mark { animation: qFloat 1.7s ease-in-out infinite; }
      .q-mark--2 { animation-delay: 0.55s; }

      .tablist {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        padding: 5px;
        border-radius: 16px;
        background: #EFE0BE;
        border: 1.5px solid #DEC89B;
        margin-bottom: 14px;
      }
      .tab-btn {
        appearance: none;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 8px;
        border-radius: 12px;
        border: 0;
        background: transparent;
        color: #63493E;
        font-family: inherit;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .tab-btn[aria-selected="true"] {
        background: linear-gradient(160deg, #B52B3C 0%, #8B1E2D 100%);
        color: #FFFDF8;
        box-shadow: 0 4px 12px rgba(139, 30, 45, 0.3);
      }
      .tab-pill {
        font-size: 9.5px;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 999px;
        background: rgba(232, 184, 75, 0.25);
      }
      .tab-btn[aria-selected="true"] .tab-pill {
        background: #E8B84B;
        color: #36251E;
      }

      .tabpanel { display: none; }
      .tabpanel.active { display: block; animation: panelSlide 0.22s ease-out both; }
      @keyframes panelSlide {
        from { opacity: 0; transform: translateY(5px); }
        to { opacity: 1; transform: translateY(0); }
      }

      .path-hero {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 14px;
        border-radius: 18px;
        background: #FFFDF8;
        border: 2px solid #E2CCA0;
        margin-bottom: 12px;
      }
      .path-icon {
        flex-shrink: 0;
        width: 58px;
        height: 58px;
        border-radius: 15px;
        display: grid;
        place-items: center;
        background: linear-gradient(145deg, #163F30, #0F2C21);
        border: 2px solid #E8B84B;
        font-size: 28px;
      }
      .path-meta h3 {
        margin: 0 0 3px;
        font-size: 16.5px;
        font-weight: 800;
        color: #36251E;
      }
      .path-meta p {
        margin: 0;
        font-size: 13px;
        line-height: 1.4;
        color: #63493E;
      }

      .feature-chips {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 14px;
      }
      .chip {
        padding: 5px 10px;
        border-radius: 999px;
        background: #FFFDF8;
        border: 1.5px solid #E2CCA0;
        color: #4A352C;
        font-size: 12px;
        font-weight: 700;
      }

      .cta-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        padding: 13px 18px;
        border-radius: 14px;
        text-decoration: none;
        font-size: 14.5px;
        font-weight: 800;
        color: #FFFDF8;
        background: linear-gradient(160deg, #D63B45 0%, #8B1E2D 100%);
        border: 2px solid #E8B84B;
        box-shadow: 0 5px 0 #5E111C, 0 10px 20px rgba(139, 30, 45, 0.25);
        transition: transform 0.14s ease, box-shadow 0.14s ease;
      }
      .cta-btn:hover { transform: translateY(-2px); }
      .cta-btn:active { transform: translateY(2px); box-shadow: 0 2px 0 #5E111C; }
      .cta-btn--pine {
        background: linear-gradient(160deg, #1E5A44 0%, #12372A 100%);
        box-shadow: 0 5px 0 #092017, 0 10px 20px rgba(18, 55, 42, 0.25);
      }
      .cta-btn--pine:active { box-shadow: 0 2px 0 #092017; }
      @media (max-width: 440px) {
        .modal-backdrop { padding: 12px; }
        .modal-card, .lang-popup { border-radius: 20px; }
        .modal-header { padding: 16px 14px 14px; }
        .modal-title { font-size: 18px; }
        .crossroads-scene { height: 146px; }
        .tablist { gap: 6px; padding: 4px; }
        .tab-btn { font-size: 12px; padding: 9px 6px; gap: 4px; }
        .tab-pill { display: none; }
        .path-hero { padding: 12px; gap: 10px; }
        .path-icon { width: 48px; height: 48px; font-size: 24px; }
      }
    </style>

    <div class="wrap" id="launcher-wrap">
      <div class="tooltip" id="tip" role="status">
        <button type="button" class="tooltip-trigger" id="open-from-tip"></button>
        <button type="button" class="close-tip" id="close-tip" aria-label="Dismiss notice">✕</button>
      </div>

      <button type="button" class="bubble" id="open-modal-btn" aria-label="Open CAPI Christmas Arcade">
        <span class="badge">PLAY</span>
        <svg class="santa" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="50" cy="56" r="28" fill="#FFD4B4" stroke="#36251E" stroke-width="3.5"/>
          <path d="M24 58 C24 80 36 90 50 90 C64 90 76 80 76 58 C68 63 58 63 50 61 C42 63 32 63 24 58 Z" fill="#FFFDF8" stroke="#36251E" stroke-width="3.2"/>
          <circle cx="40" cy="52" r="4" fill="#36251E"/><circle cx="41.2" cy="50.8" r="1.3" fill="#FFF"/>
          <circle cx="60" cy="52" r="4" fill="#36251E"/><circle cx="61.2" cy="50.8" r="1.3" fill="#FFF"/>
          <ellipse cx="50" cy="57" rx="4.5" ry="3.5" fill="#E97B74" stroke="#36251E" stroke-width="2"/>
          <path d="M43 66 Q50 72 57 66" fill="none" stroke="#8B1E2D" stroke-width="3" stroke-linecap="round"/>
          <path d="M24 41 C28 19 48 11 69 18 C79 21 85 29 88 38 L76 44 Z" fill="#D63B45" stroke="#36251E" stroke-width="3.2"/>
          <rect x="21" y="36" width="58" height="12" rx="6" fill="#FFFDF8" stroke="#36251E" stroke-width="3.2"/>
          <circle cx="88" cy="39" r="7" fill="#FFFDF8" stroke="#36251E" stroke-width="3"/>
        </svg>
      </button>
    </div>

    <div class="modal-backdrop" id="path-modal" role="dialog" aria-modal="true" aria-labelledby="xmas-modal-title">
      <!-- Step 1: Creative Small Language Popup -->
      <div class="lang-popup" id="lang-popup">
        <button type="button" class="close-modal" id="close-lang-btn" aria-label="Close">✕</button>
        <div class="lang-icon-top" aria-hidden="true">🎅🎄</div>
        <h2>Pick Your Language</h2>
        <p>ඔබේ භාෂාව තෝරන්න</p>
        <div class="lang-grid">
          <button type="button" class="lang-choice" data-pick-lang="en">
            <span class="lang-flag" aria-hidden="true">EN</span>
            <span class="lang-name">English</span>
            <span class="lang-sub">Play in English</span>
          </button>
          <button type="button" class="lang-choice" data-pick-lang="si">
            <span class="lang-flag lang-flag--si" aria-hidden="true">සිං</span>
            <span class="lang-name">සිංහල</span>
            <span class="lang-sub">සිංහලෙන් ක්‍රීඩා කරන්න</span>
          </button>
        </div>
      </div>

      <!-- Step 2: Fun & Minimal Path Selector -->
      <div class="modal-card hidden" id="path-card">
        <div class="modal-header">
          <div class="lights" aria-hidden="true">
            <span class="bulb"></span><span class="bulb"></span><span class="bulb"></span>
            <span class="bulb"></span><span class="bulb"></span><span class="bulb"></span>
            <span class="bulb"></span><span class="bulb"></span>
          </div>
          <button type="button" class="top-mini-lang" id="mini-lang-toggle" aria-label="Switch language">
            <span id="mini-en">EN</span>
            <span id="mini-si">සිං</span>
          </button>
          <button type="button" class="close-modal" id="close-modal-btn" aria-label="Close">✕</button>
          <span class="eyebrow" id="m-eyebrow"></span>
          <h2 class="modal-title" id="xmas-modal-title"></h2>
          <p class="modal-sub" id="m-sub"></p>
        </div>

        <div class="modal-body">
          <!-- Interactive Fork-in-the-Road Scene -->
          <div class="crossroads-scene" id="crossroads-scene" data-active="exposed">
            <svg class="crossroads-svg" viewBox="0 0 410 176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Snowy fork in the road with two signboards and a confused child">
              <defs>
                <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#0B221A"/>
                  <stop offset="65%" stop-color="#174132"/>
                  <stop offset="100%" stop-color="#255D48"/>
                </linearGradient>
                <linearGradient id="snowGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#E7F1EC"/>
                  <stop offset="55%" stop-color="#F6FAF8"/>
                  <stop offset="100%" stop-color="#FFFFFF"/>
                </linearGradient>
                <linearGradient id="roadBase" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#A88668"/>
                  <stop offset="100%" stop-color="#8A684B"/>
                </linearGradient>
                <linearGradient id="woodDark" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#5B3822"/>
                  <stop offset="50%" stop-color="#7B4E32"/>
                  <stop offset="100%" stop-color="#4B2D1A"/>
                </linearGradient>
                <filter id="softShadow" x="-15%" y="-15%" width="130%" height="130%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#0B221A" flood-opacity="0.35"/>
                </filter>
              </defs>

              <!-- Winter Twilight Sky -->
              <rect width="410" height="110" fill="url(#skyGrad)"/>
              <!-- Soft Moon Glow & Stars -->
              <circle cx="352" cy="26" r="18" fill="rgba(255,244,220,0.08)"/>
              <circle cx="352" cy="26" r="9" fill="#FFF4DC" opacity="0.9"/>
              <circle cx="52" cy="22" r="1.4" fill="#FFFDF8" opacity="0.7"/>
              <circle cx="128" cy="14" r="1.2" fill="#E8B84B" opacity="0.8"/>
              <circle cx="248" cy="18" r="1.3" fill="#FFFDF8" opacity="0.6"/>
              <circle cx="305" cy="30" r="1.1" fill="#E8B84B" opacity="0.7"/>

              <!-- Distant Snowy Hills -->
              <path d="M0,98 Q85,72 180,94 Q285,74 410,96 L410,115 L0,115 Z" fill="#1D4D3B" opacity="0.65"/>

              <!-- Layered Pine Trees with Snow Caps -->
              <g opacity="0.92">
                <polygon points="18,100 34,54 50,100" fill="#0D2A20"/>
                <polygon points="24,74 34,54 44,74" fill="#DCEAE3" opacity="0.45"/>
                <polygon points="44,102 58,66 72,102" fill="#133A2C"/>
                <polygon points="344,100 360,52 376,100" fill="#0D2A20"/>
                <polygon points="350,72 360,52 370,72" fill="#DCEAE3" opacity="0.45"/>
                <polygon points="370,102 384,68 398,102" fill="#133A2C"/>
              </g>

              <!-- Rolling Snow Ground -->
              <path d="M0,96 Q105,86 205,94 Q305,86 410,96 L410,176 L0,176 Z" fill="url(#snowGrad)"/>

              <!-- Seamless Combined Y-Fork Trail (One road splitting naturally into two) -->
              <!-- Snow bank shadow rim under trail -->
              <path d="M164,176 C174,148 182,134 178,125 C166,112 108,101 38,97 L66,95 C130,98 182,108 205,116 C228,108 280,98 344,95 L372,97 C302,101 244,112 232,125 C228,134 236,148 246,176 Z" fill="#C9D8D1"/>
              <!-- Main Dirt/Cobble Y-Trail -->
              <path d="M170,176 C180,148 186,133 182,124 C168,111 112,100 44,96 L62,95 C128,98 182,109 205,118 C228,109 282,98 348,95 L366,96 C298,100 242,111 228,124 C224,133 230,148 240,176 Z" fill="url(#roadBase)"/>

              <!-- Active Path Warm Highlight Overlays -->
              <path id="road-left-glow" class="road-glow" d="M170,176 C180,148 186,133 182,124 C168,111 112,100 44,96 L62,95 C128,98 182,109 205,118 L205,176 Z" fill="rgba(214, 59, 69, 0.24)" opacity="1"/>
              <path id="road-right-glow" class="road-glow" d="M240,176 C230,148 224,133 228,124 C242,111 298,100 366,96 L348,95 C282,98 228,109 205,118 L205,176 Z" fill="rgba(22, 101, 52, 0.24)" opacity="0"/>

              <!-- Clickable invisible hit areas for Left & Right roads -->
              <path id="road-left" class="road-hit" d="M35,92 L205,114 L205,176 L160,176 L35,98 Z" fill="transparent"/>
              <path id="road-right" class="road-hit" d="M375,92 L205,114 L205,176 L250,176 L375,98 Z" fill="transparent"/>

              <!-- Subtle Path Stepping Stones -->
              <ellipse cx="205" cy="166" rx="7" ry="2.5" fill="#735339" opacity="0.35"/>
              <ellipse cx="196" cy="153" rx="6" ry="2.2" fill="#735339" opacity="0.3"/>
              <ellipse cx="214" cy="151" rx="5.5" ry="2" fill="#735339" opacity="0.3"/>
              <ellipse cx="152" cy="111" rx="5" ry="1.8" fill="#735339" opacity="0.3"/>
              <ellipse cx="258" cy="111" rx="5" ry="1.8" fill="#735339" opacity="0.3"/>

              <!-- Wooden Signpost at the Center-Back of the Fork -->
              <g filter="url(#softShadow)">
                <!-- Post snow base -->
                <ellipse cx="205" cy="107" rx="10" ry="3.2" fill="#DCEAE3"/>
                <!-- Wooden Post -->
                <rect x="200" y="34" width="10" height="73" rx="3.5" fill="url(#woodDark)" stroke="#36251E" stroke-width="1.6"/>
                <!-- Post cap -->
                <ellipse cx="205" cy="34" rx="6.5" ry="2.5" fill="#FFFDF8" stroke="#36251E" stroke-width="1.2"/>

                <!-- Left Signboard (EXPOSED) -->
                <g class="sign-group" id="sign-left" role="button" tabindex="0" aria-label="Select EXPOSED path">
                  <path id="board-left" d="M201,40 L76,40 L60,52 L76,64 L201,64 Z" fill="#8B1E2D" stroke="#E8B84B" stroke-width="2.2"/>
                  <!-- Snow resting on top of left board -->
                  <path d="M77,40 Q105,36 135,40 Q168,36 199,40 L199,43 L77,43 Z" fill="#FFFDF8" opacity="0.92"/>
                  <!-- Nail -->
                  <circle cx="194" cy="52" r="1.8" fill="#E8B84B"/>
                  <text id="sign-left-txt" x="131" y="56" text-anchor="middle" fill="#FFFDF8" font-size="11.5" font-weight="800" font-family="sans-serif">← EXPOSED.</text>
                </g>

                <!-- Right Signboard (Hidden Santa) -->
                <g class="sign-group" id="sign-right" role="button" tabindex="0" aria-label="Select Hidden Santa path">
                  <path id="board-right" d="M209,54 L334,54 L350,66 L334,78 L209,78 Z" fill="#FFF4DC" stroke="#4B2D1A" stroke-width="2"/>
                  <!-- Snow resting on top of right board -->
                  <path d="M211,54 Q245,50 278,54 Q306,50 332,54 L332,57 L211,57 Z" fill="#FFFFFF" opacity="0.95"/>
                  <!-- Nail -->
                  <circle cx="216" cy="66" r="1.8" fill="#6D442B"/>
                  <text id="sign-right-txt" x="278" y="70" text-anchor="middle" fill="#36251E" font-size="11" font-weight="800" font-family="sans-serif">Hidden Santa →</text>
                </g>
              </g>

              <!-- Confused Child Standing in Front at the Fork -->
              <g class="child-group" filter="url(#softShadow)">
                <!-- Ground shadow -->
                <ellipse cx="205" cy="158" rx="14" ry="4" fill="rgba(54,37,30,0.22)"/>
                <!-- Winter Boots -->
                <rect x="195" y="146" width="8" height="11" rx="3" fill="#3E2723"/>
                <rect x="207" y="146" width="8" height="11" rx="3" fill="#3E2723"/>
                <rect x="194" y="153" width="10" height="4" rx="2" fill="#271815"/>
                <rect x="206" y="153" width="10" height="4" rx="2" fill="#271815"/>
                <!-- Snow Trousers -->
                <rect x="196" y="136" width="7" height="12" rx="2" fill="#283546"/>
                <rect x="207" y="136" width="7" height="12" rx="2" fill="#283546"/>
                <!-- Cozy Winter Parka -->
                <path d="M190,115 Q205,110 220,115 L223,139 Q205,142 187,139 Z" fill="#C92A37" stroke="#36251E" stroke-width="1.8"/>
                <!-- Coat fur trim & buttons -->
                <path d="M188,137 Q205,140 222,137" fill="none" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round"/>
                <circle cx="205" cy="124" r="1.4" fill="#E8B84B"/>
                <circle cx="205" cy="131" r="1.4" fill="#E8B84B"/>
                <!-- Cozy Green Scarf -->
                <rect x="194" y="111" width="22" height="6.5" rx="3.2" fill="#165B43" stroke="#36251E" stroke-width="1.4"/>
                <path d="M210,116 L214,126 L207,126 Z" fill="#165B43" stroke="#36251E" stroke-width="1.2"/>
                <!-- Left Arm Scratching Head -->
                <path d="M191,118 Q181,106 190,94" fill="none" stroke="#C92A37" stroke-width="5.5" stroke-linecap="round"/>
                <circle cx="190" cy="93" r="3.6" fill="#165B43" stroke="#36251E" stroke-width="1.3"/>
                <!-- Right Arm Out / Shrugging -->
                <path d="M219,118 Q229,122 226,129" fill="none" stroke="#C92A37" stroke-width="5.5" stroke-linecap="round"/>
                <circle cx="226" cy="129" r="3.6" fill="#165B43" stroke="#36251E" stroke-width="1.3"/>
                <!-- Head & Rosy Face -->
                <circle cx="205" cy="100" r="12.5" fill="#FFD6B6" stroke="#36251E" stroke-width="1.8"/>
                <ellipse cx="197.5" cy="102" rx="2.5" ry="1.4" fill="#F28B82" opacity="0.65"/>
                <ellipse cx="212.5" cy="102" rx="2.5" ry="1.4" fill="#F28B82" opacity="0.65"/>
                <!-- Confused Eyes & Brow -->
                <circle cx="200.5" cy="99" r="1.5" fill="#36251E"/>
                <circle cx="209.5" cy="98" r="1.5" fill="#36251E"/>
                <path d="M198,95 Q201,93.5 203,95" fill="none" stroke="#36251E" stroke-width="1.2" stroke-linecap="round"/>
                <path d="M207,94.5 Q210,92.5 212,94.5" fill="none" stroke="#36251E" stroke-width="1.2" stroke-linecap="round"/>
                <path d="M201,105 Q205,103 209,105.5" fill="none" stroke="#36251E" stroke-width="1.5" stroke-linecap="round"/>
                <!-- Knitted Santa Beanie -->
                <path d="M192.5,94 Q205,78 217.5,94 Z" fill="#8B1E2D" stroke="#36251E" stroke-width="1.6"/>
                <rect x="191.5" y="92" width="27" height="5.5" rx="2.8" fill="#FFFDF8" stroke="#36251E" stroke-width="1.4"/>
                <circle cx="205" cy="80" r="3.8" fill="#FFFDF8" stroke="#36251E" stroke-width="1.4"/>
                <!-- Floating ? marks cleanly to the sides -->
                <text class="q-mark" x="175" y="88" fill="#E8B84B" font-size="16" font-weight="900">?</text>
                <text class="q-mark q-mark--2" x="228" y="92" fill="#FFD166" font-size="14" font-weight="900">?</text>
              </g>
            </svg>
          </div>

          <div class="tablist" role="tablist" aria-label="Christmas Games">
            <button type="button" class="tab-btn" role="tab" id="tab-exposed" aria-selected="true" aria-controls="panel-exposed">
              <span id="t-exp-label"></span>
              <span class="tab-pill" id="t-exp-pill"></span>
            </button>
            <button type="button" class="tab-btn" role="tab" id="tab-hidden" aria-selected="false" aria-controls="panel-hidden">
              <span id="t-hid-label"></span>
              <span class="tab-pill" id="t-hid-pill"></span>
            </button>
          </div>

          <div class="tabpanel active" id="panel-exposed" role="tabpanel" aria-labelledby="tab-exposed">
            <div class="path-hero">
              <div class="path-icon" aria-hidden="true">📜</div>
              <div class="path-meta">
                <h3 id="p-exp-title"></h3>
                <p id="p-exp-hook"></p>
              </div>
            </div>
            <div class="feature-chips" id="p-exp-chips"></div>
            <a class="cta-btn" id="p-exp-cta" href="./christmas/exposed/"></a>
          </div>

          <div class="tabpanel" id="panel-hidden" role="tabpanel" aria-labelledby="tab-hidden">
            <div class="path-hero">
              <div class="path-icon" aria-hidden="true">🔍</div>
              <div class="path-meta">
                <h3 id="p-hid-title"></h3>
                <p id="p-hid-hook"></p>
              </div>
            </div>
            <div class="feature-chips" id="p-hid-chips"></div>
            <a class="cta-btn cta-btn--pine" id="p-hid-cta" href="./christmas/hidden-santa/"></a>
          </div>
        </div>
      </div>
    </div>
  `;

  const launcherWrap = shadow.getElementById('launcher-wrap');
  function revealLauncher() {
    if (launcherWrap) launcherWrap.classList.add('revealed');
  }
  (function waitForIntroSplash() {
    const splash = document.getElementById('splash-screen');
    if (!splash || splash.classList.contains('splash-hidden') || splash.style.display === 'none') {
      revealLauncher();
      return;
    }
    const observer = new MutationObserver(() => {
      if (splash.classList.contains('splash-hidden') || splash.style.display === 'none') {
        observer.disconnect();
        setTimeout(revealLauncher, 350);
      }
    });
    observer.observe(splash, { attributes: true, attributeFilter: ['class', 'style'] });
    setTimeout(() => {
      observer.disconnect();
      revealLauncher();
    }, 4500);
  })();

  const tip = shadow.getElementById('tip');
  const openFromTip = shadow.getElementById('open-from-tip');
  const closeTipBtn = shadow.getElementById('close-tip');
  const openModalBtn = shadow.getElementById('open-modal-btn');
  const modal = shadow.getElementById('path-modal');
  const langPopup = shadow.getElementById('lang-popup');
  const pathCard = shadow.getElementById('path-card');
  const closeLangBtn = shadow.getElementById('close-lang-btn');
  const closeModalBtn = shadow.getElementById('close-modal-btn');
  const miniLangToggle = shadow.getElementById('mini-lang-toggle');
  const tabs = [shadow.getElementById('tab-exposed'), shadow.getElementById('tab-hidden')];
  const panels = [shadow.getElementById('panel-exposed'), shadow.getElementById('panel-hidden')];
  const crossroadsScene = shadow.getElementById('crossroads-scene');
  const roadLeft = shadow.getElementById('road-left');
  const roadRight = shadow.getElementById('road-right');
  const roadLeftGlow = shadow.getElementById('road-left-glow');
  const roadRightGlow = shadow.getElementById('road-right-glow');
  const boardLeft = shadow.getElementById('board-left');
  const boardRight = shadow.getElementById('board-right');
  const signLeftTxt = shadow.getElementById('sign-left-txt');
  const signRightTxt = shadow.getElementById('sign-right-txt');
  const signLeft = shadow.getElementById('sign-left');
  const signRight = shadow.getElementById('sign-right');

  function renderCopy() {
    const c = COPY[currentLang] || COPY.en;
    openFromTip.textContent = c.tooltip;
    shadow.getElementById('m-eyebrow').textContent = c.eyebrow;
    shadow.getElementById('xmas-modal-title').textContent = c.title;
    shadow.getElementById('m-sub').textContent = c.sub;
    shadow.getElementById('t-exp-label').textContent = c.tabExposed;
    shadow.getElementById('t-exp-pill').textContent = c.tabExposedPill;
    shadow.getElementById('t-hid-label').textContent = c.tabHidden;
    shadow.getElementById('t-hid-pill').textContent = c.tabHiddenPill;

    shadow.getElementById('p-exp-title').textContent = c.exposedTitle;
    shadow.getElementById('p-exp-hook').textContent = c.exposedHook;
    shadow.getElementById('p-exp-chips').innerHTML = c.exposedPills.map((t) => `<span class="chip">${t}</span>`).join('');
    const expCta = shadow.getElementById('p-exp-cta');
    expCta.textContent = c.exposedCta;
    expCta.href = `./christmas/exposed/?lang=${currentLang}`;

    shadow.getElementById('p-hid-title').textContent = c.hiddenTitle;
    shadow.getElementById('p-hid-hook').textContent = c.hiddenHook;
    shadow.getElementById('p-hid-chips').innerHTML = c.hiddenPills.map((t) => `<span class="chip">${t}</span>`).join('');
    const hidCta = shadow.getElementById('p-hid-cta');
    hidCta.textContent = c.hiddenCta;
    hidCta.href = `./christmas/hidden-santa/?lang=${currentLang}`;

    shadow.getElementById('mini-en').classList.toggle('active', currentLang === 'en');
    shadow.getElementById('mini-si').classList.toggle('active', currentLang === 'si');
  }

  function openLanguageStep() {
    renderCopy();
    langPopup.classList.remove('hidden');
    pathCard.classList.add('hidden');
    modal.classList.add('open');
    startBubbleMusic();
  }

  function showPathStep(lang) {
    currentLang = lang;
    saveLang(lang);
    renderCopy();
    langPopup.classList.add('hidden');
    pathCard.classList.remove('hidden');
  }

  function closeAll() {
    modal.classList.remove('open');
    stopBubbleMusic();
    openModalBtn.focus();
  }

  function selectTab(idx) {
    tabs.forEach((tab, i) => {
      const active = i === idx;
      tab.setAttribute('aria-selected', String(active));
      panels[i].classList.toggle('active', active);
    });
    const isExposed = idx === 0;
    crossroadsScene.setAttribute('data-active', isExposed ? 'exposed' : 'hidden');
    roadLeftGlow.setAttribute('opacity', isExposed ? '1' : '0');
    roadRightGlow.setAttribute('opacity', isExposed ? '0' : '1');

    boardLeft.setAttribute('fill', isExposed ? '#8B1E2D' : '#FFF4DC');
    boardLeft.setAttribute('stroke', isExposed ? '#E8B84B' : '#4B2D1A');
    signLeftTxt.setAttribute('fill', isExposed ? '#FFFDF8' : '#36251E');

    boardRight.setAttribute('fill', isExposed ? '#FFF4DC' : '#163F30');
    boardRight.setAttribute('stroke', isExposed ? '#4B2D1A' : '#E8B84B');
    signRightTxt.setAttribute('fill', isExposed ? '#36251E' : '#FFFDF8');
  }

  signLeft.addEventListener('click', () => selectTab(0));
  roadLeft.addEventListener('click', () => selectTab(0));
  signRight.addEventListener('click', () => selectTab(1));
  roadRight.addEventListener('click', () => selectTab(1));

  renderCopy();

  if (closeTipBtn && tip) {
    closeTipBtn.addEventListener('click', () => { tip.style.display = 'none'; });
  }
  openModalBtn.addEventListener('click', openLanguageStep);
  openFromTip.addEventListener('click', openLanguageStep);
  closeLangBtn.addEventListener('click', closeAll);
  closeModalBtn.addEventListener('click', closeAll);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeAll(); });

  shadow.querySelectorAll('[data-pick-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showPathStep(btn.getAttribute('data-pick-lang'));
    });
  });

  miniLangToggle.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'si' : 'en';
    saveLang(currentLang);
    renderCopy();
  });

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectTab(idx));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = (idx + 1) % tabs.length;
        selectTab(next);
        tabs[next].focus();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeAll();
  });
})();
