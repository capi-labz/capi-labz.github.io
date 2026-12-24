/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Ambient Snow, Lights, Confetti & Dialogs
   ========================================================================== */

export function initAmbientLayers() {
  const lightsEl = document.getElementById('fairy-lights');
  const snowEl = document.getElementById('snow-layer');

  if (lightsEl && lightsEl.childElementCount === 0) {
    const colors = ['gold', 'berry', 'snow', 'pine'];
    const count = 14;
    for (let i = 0; i < count; i += 1) {
      const bulb = document.createElement('span');
      bulb.className = `fairy-bulb fairy-bulb--${colors[i % colors.length]}`;
      bulb.style.setProperty('--bulb-dur', `${2.4 + (i % 4) * 0.55}s`);
      bulb.style.setProperty('--bulb-delay', `${(i % 5) * 0.35}s`);
      lightsEl.appendChild(bulb);
    }
  }

  if (snowEl && snowEl.childElementCount === 0) {
    const flakes = 18;
    for (let i = 0; i < flakes; i += 1) {
      const flake = document.createElement('span');
      flake.className = 'snowflake';
      const size = 4 + (i % 4) * 2;
      flake.style.width = `${size}px`;
      flake.style.height = `${size}px`;
      flake.style.left = `${(i * 5.7) % 100}%`;
      flake.style.setProperty('--snow-dur', `${9 + (i % 6) * 2.2}s`);
      flake.style.setProperty('--snow-delay', `-${(i * 1.1) % 12}s`);
      flake.style.setProperty('--snow-drift', `${(i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 10)}px`);
      snowEl.appendChild(flake);
    }
  }
}

export function launchConfetti(count = 28) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.getElementById('confetti-layer');
  if (!layer) return;

  const palette = ['#E8B84B', '#D63B45', '#FFF4DC', '#4CD994', '#8B1E2D'];
  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = palette[i % palette.length];
    piece.style.setProperty('--cf-x', `${(Math.random() - 0.5) * 140}px`);
    piece.style.setProperty('--cf-rot', `${(Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 360)}deg`);
    piece.style.setProperty('--cf-dur', `${1.8 + Math.random() * 1.2}s`);
    layer.appendChild(piece);
    window.setTimeout(() => piece.remove(), 3200);
  }
}

export function showToast(message, duration = 2600) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  window.setTimeout(() => {
    toast.remove();
  }, duration);
}

/**
 * Safari fallback for <dialog closedby="any"> light-dismiss,
 * plus safe returnValue reset on close.
 */
export function initDialogEnhancements() {
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) {
          dialog.close('');
        }
      });
    });
  }
}

export function showConfirmDialog({ title, message, confirmLabel = 'Confirm' }) {
  return new Promise((resolve) => {
    const dialog = document.getElementById('confirm-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') {
      resolve(window.confirm(`${title}\n\n${message}`));
      return;
    }

    const titleEl = document.getElementById('confirm-dialog-title');
    const msgEl = document.getElementById('confirm-dialog-message');
    const okBtn = document.getElementById('confirm-dialog-ok');

    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    if (okBtn) okBtn.textContent = confirmLabel;

    const onClose = () => {
      const result = dialog.returnValue === 'confirm';
      dialog.returnValue = '';
      dialog.removeEventListener('close', onClose);
      resolve(result);
    };

    dialog.addEventListener('close', onClose);
    dialog.showModal();
  });
}
