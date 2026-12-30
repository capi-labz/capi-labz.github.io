/* ==========================================================================
   CAPI — New Year 2027 Memory Wall Floating Launcher
   Clicking the bubble or tooltip navigates directly to ./newyear/.
   ========================================================================== */

(function mountNewYearBubble() {
  if (document.getElementById('capi-ny-wall-launcher')) return;

  const host = document.createElement('div');
  host.id = 'capi-ny-wall-launcher';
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

      .tooltip {
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: 266px;
        padding: 10px 13px;
        border-radius: 14px;
        background: #FFFDF5;
        color: #0F172A;
        border: 2px solid #F59E0B;
        box-shadow: 0 12px 28px rgba(11, 19, 43, 0.28), 3px 3px 0 #0B132B;
        font-size: 12.5px;
        font-weight: 800;
        line-height: 1.35;
        animation: tipIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      @keyframes tipIn {
        from { opacity: 0; transform: translateY(8px) scale(0.95); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .tooltip a {
        text-decoration: none;
        color: #0B132B;
      }
      .tooltip a strong {
        color: #0066FF;
      }
      .tooltip a:hover { text-decoration: underline; }
      .close-tip {
        appearance: none;
        background: transparent;
        border: 0;
        color: #64748B;
        font-size: 13px;
        line-height: 1;
        cursor: pointer;
        padding: 2px 4px;
        border-radius: 6px;
      }
      .close-tip:hover { background: rgba(15, 23, 42, 0.08); }

      .bubble {
        position: relative;
        width: 72px;
        height: 72px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        background: linear-gradient(155deg, #1E293B 0%, #0B132B 100%);
        border: 3px solid #F5D06F;
        box-shadow: 0 7px 0 #050814, 0 14px 28px rgba(11, 19, 43, 0.42);
        text-decoration: none;
        transition: transform 0.16s ease, box-shadow 0.16s ease;
      }
      .bubble:hover { transform: translateY(-3px) scale(1.04); }
      .bubble:active { transform: translateY(3px); box-shadow: 0 3px 0 #050814; }

      .badge {
        position: absolute;
        top: -8px;
        right: -5px;
        padding: 2px 7px;
        border-radius: 999px;
        background: #F5D06F;
        color: #0B132B;
        border: 2px solid #0B132B;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.04em;
      }
      @keyframes bob {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      @media (prefers-reduced-motion: no-preference) {
        .bubble { animation: bob 2.8s ease-in-out infinite; }
      }
    </style>

    <div class="wrap" id="launcher-wrap">
      <div class="tooltip" id="tip" role="status">
        <a href="./newyear/">
          Don't leave <strong>2026</strong> unwritten — stick your memory on the 2027 wall! 📝🥂
        </a>
        <button type="button" class="close-tip" id="close-tip" aria-label="Dismiss notice">✕</button>
      </div>

      <a class="bubble" href="./newyear/" aria-label="Open CAPI 2027 Memory Wall">
        <span class="badge">2027</span>
        <svg width="42" height="42" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="8" y="10" width="32" height="30" rx="4" transform="rotate(-5 24 25)" fill="#FEF08A" stroke="#F59E0B" stroke-width="2.5"/>
          <path d="M16 21H31M16 27H27" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="25" cy="9" r="4" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.8"/>
        </svg>
      </a>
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
  const closeTipBtn = shadow.getElementById('close-tip');
  if (closeTipBtn && tip) {
    closeTipBtn.addEventListener('click', () => { tip.style.display = 'none'; });
  }
})();
