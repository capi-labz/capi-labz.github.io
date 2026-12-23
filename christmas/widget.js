/* ==========================================================================
   CAPI — EXPOSED. Christmas Edition 2026 Floating Santa Launcher Widget
   Self-contained Shadow DOM bubble for the main website (capilabz.com).
   Remove after Christmas by deleting the single <script> line in index.html.
   ========================================================================== */

(function mountChristmasSantaWidget() {
  if (document.getElementById('capi-xmas-santa-launcher')) return;

  const host = document.createElement('div');
  host.id = 'capi-xmas-santa-launcher';
  host.style.position = 'fixed';
  host.style.right = 'max(20px, env(safe-area-inset-right, 20px))';
  host.style.bottom = 'max(102px, calc(env(safe-area-inset-bottom, 0px) + 102px))';
  host.style.zIndex = '2147483000';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      .wrap {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 10px;
      }
      .tooltip {
        display: flex;
        align-items: center;
        gap: 8px;
        background: #FFF4DC;
        color: #36251E;
        border: 2px solid #E8B84B;
        border-radius: 16px;
        padding: 9px 12px;
        font-size: 13px;
        font-weight: 700;
        box-shadow: 0 10px 26px rgba(10, 22, 16, 0.34);
        max-width: 220px;
        line-height: 1.25;
      }
      .tooltip a {
        color: #8B1E2D;
        text-decoration: none;
      }
      .close-tip {
        background: none;
        border: none;
        color: #8C7265;
        cursor: pointer;
        font-size: 14px;
        padding: 2px 4px;
        line-height: 1;
      }
      .bubble {
        position: relative;
        width: 68px;
        height: 68px;
        border-radius: 50%;
        background: linear-gradient(155deg, #D63B45 0%, #8B1E2D 100%);
        border: 3px solid #E8B84B;
        box-shadow: 0 10px 24px rgba(139, 30, 45, 0.45), 0 4px 0 #681320;
        display: flex;
        align-items: center;
        justify-content: center;
        text-decoration: none;
        cursor: pointer;
        transition: transform 0.16s ease, box-shadow 0.16s ease;
      }
      .bubble:hover {
        transform: translateY(-3px) scale(1.04);
      }
      .bubble:active {
        transform: translateY(2px) scale(0.98);
      }
      .bubble:focus-visible {
        outline: 3px solid #E8B84B;
        outline-offset: 4px;
      }
      .badge {
        position: absolute;
        top: -5px;
        right: -5px;
        background: #E8B84B;
        color: #36251E;
        font-size: 10px;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 999px;
        border: 2px solid #8B1E2D;
        letter-spacing: 0.04em;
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
        .bubble {
          animation: bob 2.8s ease-in-out infinite;
        }
      }
    </style>
    <div class="wrap">
      <div class="tooltip" id="tip" role="status">
        <a href="./christmas/">Santa has a file on your squad… 🎅</a>
        <button type="button" class="close-tip" id="close-tip" aria-label="Dismiss Christmas game notice">✕</button>
      </div>
      <a class="bubble" href="./christmas/" aria-label="Play EXPOSED. Christmas Edition 2026 by CAPI">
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
      </a>
    </div>
  `;

  const closeBtn = shadow.getElementById('close-tip');
  const tip = shadow.getElementById('tip');
  if (closeBtn && tip) {
    closeBtn.addEventListener('click', () => {
      tip.style.display = 'none';
    });
  }
})();
