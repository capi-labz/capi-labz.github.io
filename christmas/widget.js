/* ==========================================================================
   CAPI — Christmas Arcade 2026 Floating Santa Launcher & Path Selector
   Drop-in, zero-dependency, Shadow DOM encapsulated.
   Clicking the Santa bubble opens an interactive Christmas-styled Tab View
   to choose between EXPOSED. and Find the Hidden Santa.
   ========================================================================== */

(function mountChristmasSantaWidget() {
  if (document.getElementById('capi-xmas-santa-launcher')) return;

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
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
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
      .bubble:hover {
        transform: translateY(-3px) scale(1.04);
      }
      .bubble:active {
        transform: translateY(3px);
        box-shadow: 0 3px 0 #5E111C, 0 8px 18px rgba(10, 22, 18, 0.3);
      }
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
      .santa {
        width: 54px;
        height: 54px;
      }
      @keyframes bob {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      @media (prefers-reduced-motion: no-preference) {
        .bubble { animation: bob 2.8s ease-in-out infinite; }
      }

      /* ==================================================================
         Interactive Christmas Path Selector Modal
         ================================================================== */
      .modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 2147483600;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: radial-gradient(circle at 50% 20%, rgba(22, 63, 48, 0.88), rgba(7, 20, 15, 0.92));
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }
      .modal-backdrop.open {
        display: flex;
        animation: fadeIn 0.24s ease-out both;
      }
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      .modal-card {
        position: relative;
        width: 100%;
        max-width: 520px;
        border-radius: 26px;
        background: #FFF4DC;
        color: #36251E;
        border: 3px solid #E8B84B;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55), 0 0 0 6px rgba(139, 30, 45, 0.28);
        overflow: hidden;
        animation: cardPop 0.3s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      @keyframes cardPop {
        from { opacity: 0; transform: translateY(16px) scale(0.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }

      /* Festive String Lights Header */
      .modal-header {
        position: relative;
        padding: 22px 22px 18px;
        background: linear-gradient(155deg, #163F30 0%, #0F2C21 100%);
        color: #FFF4DC;
        text-align: center;
        border-bottom: 3px solid #E8B84B;
      }
      .lights {
        display: flex;
        justify-content: center;
        gap: 16px;
        margin-bottom: 12px;
      }
      .bulb {
        width: 9px;
        height: 12px;
        border-radius: 50% 50% 45% 45%;
        box-shadow: 0 0 10px currentColor;
        animation: twinkle 1.8s ease-in-out infinite alternate;
      }
      .bulb:nth-child(3n+1) { background: #FF5964; color: #FF5964; animation-delay: 0s; }
      .bulb:nth-child(3n+2) { background: #FFD166; color: #FFD166; animation-delay: 0.5s; }
      .bulb:nth-child(3n)   { background: #52E5A8; color: #52E5A8; animation-delay: 1s; }
      @keyframes twinkle {
        from { opacity: 0.55; transform: scale(0.92); }
        to { opacity: 1; transform: scale(1.1); }
      }

      .close-modal {
        position: absolute;
        top: 14px;
        right: 14px;
        width: 32px;
        height: 32px;
        border-radius: 999px;
        border: 1.5px solid rgba(255, 244, 220, 0.3);
        background: rgba(255, 244, 220, 0.12);
        color: #FFF4DC;
        font-size: 15px;
        font-weight: 700;
        cursor: pointer;
        display: grid;
        place-items: center;
        transition: background 0.15s ease, transform 0.15s ease;
      }
      .close-modal:hover {
        background: rgba(255, 244, 220, 0.25);
        transform: rotate(90deg);
      }

      .eyebrow {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(232, 184, 75, 0.18);
        border: 1px solid rgba(232, 184, 75, 0.5);
        color: #E8B84B;
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        margin-bottom: 8px;
      }
      .modal-title {
        margin: 0;
        font-size: 23px;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: #FFFDF8;
      }
      .modal-sub {
        margin: 5px 0 0;
        font-size: 13px;
        color: rgba(255, 244, 220, 0.85);
      }

      /* Interactive Tab Bar */
      .modal-body {
        padding: 18px 20px 22px;
      }
      .tablist {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        padding: 5px;
        border-radius: 16px;
        background: #EFE0BE;
        border: 1.5px solid #DEC89B;
        margin-bottom: 16px;
      }
      .tab-btn {
        appearance: none;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 0;
        background: transparent;
        color: #63493E;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tab-btn:hover {
        color: #36251E;
        background: rgba(255, 253, 248, 0.45);
      }
      .tab-btn[aria-selected="true"] {
        background: linear-gradient(160deg, #B52B3C 0%, #8B1E2D 100%);
        color: #FFFDF8;
        box-shadow: 0 4px 12px rgba(139, 30, 45, 0.3);
      }
      .tab-pill {
        font-size: 10px;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 999px;
        background: rgba(232, 184, 75, 0.25);
        color: inherit;
      }
      .tab-btn[aria-selected="true"] .tab-pill {
        background: #E8B84B;
        color: #36251E;
      }

      /* Path Panel */
      .tabpanel {
        display: none;
      }
      .tabpanel.active {
        display: block;
        animation: panelSlide 0.25s ease-out both;
      }
      @keyframes panelSlide {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }

      .path-hero {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 16px;
        border-radius: 18px;
        background: #FFFDF8;
        border: 2px solid #E2CCA0;
        margin-bottom: 14px;
      }
      .path-icon {
        flex-shrink: 0;
        width: 68px;
        height: 68px;
        border-radius: 16px;
        display: grid;
        place-items: center;
        background: linear-gradient(145deg, #163F30, #0F2C21);
        border: 2px solid #E8B84B;
        font-size: 32px;
      }
      .path-meta h3 {
        margin: 0 0 4px;
        font-size: 18px;
        font-weight: 800;
        color: #36251E;
      }
      .path-meta p {
        margin: 0;
        font-size: 13px;
        line-height: 1.45;
        color: #63493E;
      }

      .feature-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 16px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 6px 10px;
        border-radius: 10px;
        background: #FFFDF8;
        border: 1.5px solid #E2CCA0;
        color: #4A352C;
        font-size: 12px;
        font-weight: 600;
      }

      .cta-row {
        display: flex;
        gap: 10px;
      }
      .cta-btn {
        flex: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 13px 18px;
        border-radius: 14px;
        text-decoration: none;
        font-size: 14.5px;
        font-weight: 800;
        color: #FFFDF8;
        background: linear-gradient(160deg, #D63B45 0%, #8B1E2D 100%);
        border: 2px solid #E8B84B;
        box-shadow: 0 5px 0 #5E111C, 0 10px 20px rgba(139, 30, 45, 0.28);
        transition: transform 0.14s ease, box-shadow 0.14s ease;
      }
      .cta-btn:hover {
        transform: translateY(-2px);
      }
      .cta-btn:active {
        transform: translateY(2px);
        box-shadow: 0 2px 0 #5E111C;
      }
      .cta-btn--pine {
        background: linear-gradient(160deg, #1E5A44 0%, #12372A 100%);
        box-shadow: 0 5px 0 #092017, 0 10px 20px rgba(18, 55, 42, 0.28);
      }
      .cta-btn--pine:active {
        box-shadow: 0 2px 0 #092017;
      }

      @media (max-width: 480px) {
        .modal-card { border-radius: 20px; }
        .path-hero { flex-direction: column; text-align: center; }
        .feature-chips { justify-content: center; }
      }
    </style>

    <div class="wrap">
      <div class="tooltip" id="tip" role="status">
        <button type="button" class="tooltip-trigger" id="open-from-tip">
          2 Christmas games waiting… 🎄🎅
        </button>
        <button type="button" class="close-tip" id="close-tip" aria-label="Dismiss Christmas game notice">✕</button>
      </div>

      <button type="button" class="bubble" id="open-modal-btn" aria-label="Choose your CAPI Christmas game path">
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

    <!-- Interactive Christmas Path Selector Modal -->
    <div class="modal-backdrop" id="path-modal" role="dialog" aria-modal="true" aria-labelledby="xmas-modal-title">
      <div class="modal-card">
        <div class="modal-header">
          <div class="lights" aria-hidden="true">
            <span class="bulb"></span><span class="bulb"></span><span class="bulb"></span>
            <span class="bulb"></span><span class="bulb"></span><span class="bulb"></span>
            <span class="bulb"></span><span class="bulb"></span><span class="bulb"></span>
          </div>
          <button type="button" class="close-modal" id="close-modal-btn" aria-label="Close Christmas path selector">✕</button>
          <span class="eyebrow">CAPI Labz · Christmas Arcade</span>
          <h2 class="modal-title" id="xmas-modal-title">Choose Your Christmas Path</h2>
          <p class="modal-sub">Pick an adventure below to begin playing</p>
        </div>

        <div class="modal-body">
          <div class="tablist" role="tablist" aria-label="Christmas Games">
            <button type="button" class="tab-btn" role="tab" id="tab-exposed" aria-selected="true" aria-controls="panel-exposed">
              <span>🕵️ EXPOSED.</span>
              <span class="tab-pill">PARTY</span>
            </button>
            <button type="button" class="tab-btn" role="tab" id="tab-hidden" aria-selected="false" aria-controls="panel-hidden">
              <span>🎅 Hidden Santa</span>
              <span class="tab-pill">PUZZLE</span>
            </button>
          </div>

          <!-- Path 1: EXPOSED. -->
          <div class="tabpanel active" id="panel-exposed" role="tabpanel" aria-labelledby="tab-exposed">
            <div class="path-hero">
              <div class="path-icon" aria-hidden="true">📜</div>
              <div class="path-meta">
                <h3>EXPOSED. — Christmas Edition</h3>
                <p>Santa has received disturbing reports about your squad. Vote secretly, survive betrayals, or audit yourself solo!</p>
              </div>
            </div>
            <div class="feature-chips">
              <span class="chip">👥 3–8 Friends or Solo</span>
              <span class="chip">🌐 English &amp; සිංහල</span>
              <span class="chip">🎁 Mystery Gifts</span>
              <span class="chip">📸 Shareable PNG Cards</span>
            </div>
            <div class="cta-row">
              <a class="cta-btn" href="./christmas/exposed/">
                Enter EXPOSED. Path →
              </a>
            </div>
          </div>

          <!-- Path 2: Find the Hidden Santa -->
          <div class="tabpanel" id="panel-hidden" role="tabpanel" aria-labelledby="tab-hidden">
            <div class="path-hero">
              <div class="path-icon" aria-hidden="true">🔍</div>
              <div class="path-meta">
                <h3>Find the Hidden Santa</h3>
                <p>Spot the real Santa hiding inside festive scenes in just 30 seconds per level. Watch out for decoys!</p>
              </div>
            </div>
            <div class="feature-chips">
              <span class="chip">⏱️ 30s Speed Rounds</span>
              <span class="chip">🔎 Zoom &amp; Hints</span>
              <span class="chip">🎄 3 Festive Levels</span>
              <span class="chip">🏆 Grand Finale Score</span>
            </div>
            <div class="cta-row">
              <a class="cta-btn cta-btn--pine" href="./christmas/hidden-santa/">
                Enter Hidden Santa Path →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const closeTipBtn = shadow.getElementById('close-tip');
  const tip = shadow.getElementById('tip');
  const openModalBtn = shadow.getElementById('open-modal-btn');
  const openFromTip = shadow.getElementById('open-from-tip');
  const modal = shadow.getElementById('path-modal');
  const closeModalBtn = shadow.getElementById('close-modal-btn');
  const tabs = [shadow.getElementById('tab-exposed'), shadow.getElementById('tab-hidden')];
  const panels = [shadow.getElementById('panel-exposed'), shadow.getElementById('panel-hidden')];

  function openModal() {
    modal.classList.add('open');
    closeModalBtn.focus();
  }

  function closeModal() {
    modal.classList.remove('open');
    openModalBtn.focus();
  }

  function selectTab(idx) {
    tabs.forEach((tab, i) => {
      const active = i === idx;
      tab.setAttribute('aria-selected', String(active));
      panels[i].classList.toggle('active', active);
    });
  }

  if (closeTipBtn && tip) {
    closeTipBtn.addEventListener('click', () => {
      tip.style.display = 'none';
    });
  }
  if (openModalBtn) openModalBtn.addEventListener('click', openModal);
  if (openFromTip) openFromTip.addEventListener('click', openModal);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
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
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });
})();
