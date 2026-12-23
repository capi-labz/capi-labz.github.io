/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Social Sharing & PNG Export Helpers
   Supports Download PNG, Web Share API (with canShare), WhatsApp, Copy Link,
   Copy Caption, and Fallback Image Preview Dialog.
   ========================================================================== */

import { EDITION_CONFIG } from './config.js';
import { showToast } from './animations.js';
import { t } from './i18n.js';

export function canvasToBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
  });
}

export function downloadCanvasPng(canvas, filename) {
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast(t('share.pngSaved', null, 'PNG card saved! Ready to share 🎄'));
}

export async function shareCanvasFile(canvas, { filename, title, text, url }) {
  try {
    const blob = await canvasToBlob(canvas);
    if (!blob) {
      downloadCanvasPng(canvas, filename);
      return;
    }

    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title,
        text,
        url,
        files: [file],
      });
      return;
    }

    if (navigator.share) {
      await navigator.share({ title, text, url });
      return;
    }

    // Fallback: open preview modal with download + save instructions
    openImagePreviewDialog(canvas, filename, text);
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    openImagePreviewDialog(canvas, filename, text);
  }
}

export function shareViaWhatsApp(text, url) {
  const full = `${text} ${url || EDITION_CONFIG.websiteUrl}`.trim();
  const waUrl = `https://wa.me/?text=${encodeURIComponent(full)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
}

export async function copyToClipboard(text, successMsg = 'Copied to clipboard!') {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(successMsg);
    return true;
  } catch {
    showToast('Copy failed — please select and copy manually.');
    return false;
  }
}

export function openImagePreviewDialog(canvas, filename, captionText) {
  const dialog = document.getElementById('preview-dialog');
  const imgEl = document.getElementById('preview-dialog-img');
  const actionsEl = document.getElementById('preview-dialog-actions');

  if (!dialog || !imgEl || !actionsEl) {
    downloadCanvasPng(canvas, filename);
    return;
  }

  imgEl.src = canvas.toDataURL('image/png');
  actionsEl.innerHTML = '';

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.className = 'btn btn--primary';
  dlBtn.textContent = t('share.downloadPng', null, '⬇️ Download PNG');
  dlBtn.addEventListener('click', () => downloadCanvasPng(canvas, filename));

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn--cream btn--sm';
  copyBtn.textContent = t('share.copyCaption', null, '📋 Copy Caption');
  copyBtn.addEventListener('click', () => copyToClipboard(captionText, t('share.captionCopied', null, 'Caption copied!')));

  actionsEl.append(dlBtn, copyBtn);
  dialog.showModal();
}
