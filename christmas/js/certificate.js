/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — High-Res HTML5 Canvas Share Card Renderer
   1. Group Story Card:       1080 × 1920 (adapts cleanly for 3–8 players)
   2. Individual Certificate: 1080 × 1350
   3. Solo / Challenge Card:  1080 × 1920
   ========================================================================== */

import { EDITION_CONFIG } from './config.js';
import { getSantaSvg, svgToImage } from './santa.js';
import { getAvatarSvg } from './avatars.js';

const FONT_DISPLAY = '"Fredoka", "Noto Sans Sinhala", sans-serif';
const FONT_BODY = '"DM Sans", "Noto Sans Sinhala", sans-serif';
const FONT_DOSSIER = '"Special Elite", monospace';
const FONT_HAND = '"Caveat", cursive';

async function ensureFontsReady() {
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => window.setTimeout(r, 1500)),
      ]);
    } catch {
      // Proceed with fallback fonts
    }
  }
}

function loadLocalImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  lines.slice(0, maxLines).forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
  return lines.length * lineHeight;
}

function drawFestiveBackdrop(ctx, w, h) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#163F30');
  grad.addColorStop(0.5, '#12372A');
  grad.addColorStop(1, '#0A221A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle top burgundy spotlight
  const spot = ctx.createRadialGradient(w / 2, 120, 40, w / 2, 120, 620);
  spot.addColorStop(0, 'rgba(139, 30, 45, 0.55)');
  spot.addColorStop(1, 'rgba(139, 30, 45, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, 740);

  // Decorative subtle snow dots
  ctx.fillStyle = 'rgba(255, 253, 248, 0.16)';
  for (let i = 0; i < 42; i += 1) {
    const sx = ((i * 197) % (w - 40)) + 20;
    const sy = ((i * 263) % (h - 40)) + 20;
    const sr = 3 + (i % 4) * 2;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer gold border frame
  ctx.strokeStyle = 'rgba(232, 184, 75, 0.45)';
  ctx.lineWidth = 4;
  roundRect(ctx, 28, 28, w - 56, h - 56, 36);
  ctx.stroke();
}

function drawFooterBranding(ctx, w, h, logoImg) {
  const footerY = h - 102;
  roundRect(ctx, 76, footerY - 12, w - 152, 74, 37);
  ctx.fillStyle = 'rgba(255, 244, 220, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 184, 75, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(124, footerY + 25, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF8';
    ctx.fill();
    ctx.clip();
    ctx.drawImage(logoImg, 102, footerY + 3, 44, 44);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#E8B84B';
  ctx.font = `700 22px ${FONT_DISPLAY}`;
  ctx.fillText('PRESENTED BY CAPI', 164, footerY + 21);

  ctx.fillStyle = '#FFF4DC';
  ctx.font = `600 24px ${FONT_BODY}`;
  ctx.fillText(`Play free at ${EDITION_CONFIG.displayUrl}`, 164, footerY + 50);
}

/**
 * 1. Group Story Card (1080 × 1920)
 */
export async function renderGroupStoryCard(report) {
  await ensureFontsReady();
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  const [santaImg, logoImg, avatarImgs] = await Promise.all([
    svgToImage(getSantaSvg('verdict')).catch(() => null),
    loadLocalImage(EDITION_CONFIG.logoPath),
    Promise.all(
      report.rankings.map((r) => svgToImage(getAvatarSvg(r.player.avatarId)).catch(() => null))
    ),
  ]);

  drawFestiveBackdrop(ctx, 1080, 1920);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8B84B';
  ctx.font = `700 26px ${FONT_DOSSIER}`;
  ctx.fillText(`${EDITION_CONFIG.bureauTitle} · ${EDITION_CONFIG.year}`, 540, 104);

  ctx.fillStyle = '#FFF4DC';
  ctx.font = `700 108px ${FONT_DISPLAY}`;
  ctx.fillText('EXPOSED.', 540, 212);

  // Edition pill
  roundRect(ctx, 310, 232, 460, 46, 12);
  ctx.fillStyle = '#8B1E2D';
  ctx.fill();
  ctx.fillStyle = '#E8B84B';
  ctx.font = `700 24px ${FONT_DOSSIER}`;
  ctx.fillText('THE CHRISTMAS EDITION', 540, 263);

  // Santa illustration
  if (santaImg) {
    ctx.drawImage(santaImg, 442, 294, 196, 196);
  }

  // Paper Dossier Card for Rankings
  const count = report.rankings.length;
  const cardTop = 508;
  const cardHeight = 1030;
  roundRect(ctx, 64, cardTop, 952, cardHeight, 36);
  ctx.fillStyle = '#FFF4DC';
  ctx.fill();
  ctx.strokeStyle = '#E2CCA0';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#8B1E2D';
  ctx.font = `700 26px ${FONT_DOSSIER}`;
  ctx.fillText('OFFICIAL FRIENDSHIP REPORT', 540, cardTop + 52);

  // Adaptive row height for 3–8 players
  const listTop = cardTop + 80;
  const availHeight = cardHeight - 108;
  const rowGap = count >= 7 ? 12 : 18;
  const rowH = Math.min(148, Math.floor((availHeight - rowGap * (count - 1)) / count));
  const compact = count >= 6;

  report.rankings.forEach((entry, idx) => {
    const ry = listTop + idx * (rowH + rowGap);
    roundRect(ctx, 96, ry, 888, rowH, 22);
    ctx.fillStyle = idx === 0 ? '#FFF1EC' : '#FFFDF8';
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? '#D63B45' : '#E2CCA0';
    ctx.lineWidth = idx === 0 ? 3.5 : 2.5;
    ctx.stroke();

    // Rank Circle
    const cx = 136;
    const cy = ry + rowH / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, compact ? 22 : 26, 0, Math.PI * 2);
    ctx.fillStyle = idx === 0 ? '#D63B45' : '#36251E';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFDF8';
    ctx.font = `700 ${compact ? 22 : 26}px ${FONT_DISPLAY}`;
    ctx.fillText(`#${entry.rank}`, cx, cy + (compact ? 8 : 9));

    // Avatar
    const avSize = compact ? 58 : 72;
    if (avatarImgs[idx]) {
      ctx.drawImage(avatarImgs[idx], 174, cy - avSize / 2, avSize, avSize);
    }

    // Name + Title + Award
    const textX = 174 + avSize + 20;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#36251E';
    ctx.font = `700 ${compact ? 30 : 34}px ${FONT_DISPLAY}`;
    ctx.fillText(entry.player.name, textX, cy - (compact ? 6 : 10));

    ctx.fillStyle = '#8B1E2D';
    ctx.font = `700 ${compact ? 20 : 22}px ${FONT_BODY}`;
    ctx.fillText(
      `${entry.award.emoji} ${entry.award.title}  ·  ${entry.personality.title}`,
      textX,
      cy + (compact ? 24 : 26)
    );

    // Score on Right
    ctx.textAlign = 'right';
    ctx.fillStyle = '#D63B45';
    ctx.font = `700 ${compact ? 38 : 44}px ${FONT_DISPLAY}`;
    ctx.fillText(`${entry.naughty}%`, 956, cy + 4);

    ctx.fillStyle = '#63493E';
    ctx.font = `700 ${compact ? 17 : 19}px ${FONT_DOSSIER}`;
    ctx.fillText('NAUGHTY', 956, cy + (compact ? 27 : 31));
  });

  // Santa's Group Roast Box
  const roastY = cardTop + cardHeight + 28;
  roundRect(ctx, 64, roastY, 952, 186, 28);
  ctx.fillStyle = '#8B1E2D';
  ctx.fill();
  ctx.strokeStyle = '#E8B84B';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8B84B';
  ctx.font = `700 22px ${FONT_DOSSIER}`;
  ctx.fillText("SANTA'S FINAL ROAST", 540, roastY + 42);

  ctx.fillStyle = '#FFF4DC';
  ctx.font = `600 28px ${FONT_BODY}`;
  drawWrappedText(ctx, `"${report.groupRoast}"`, 540, roastY + 86, 860, 38, 3);

  drawFooterBranding(ctx, 1080, 1920, logoImg);
  return canvas;
}

/**
 * 2. Individual Certificate (1080 × 1350)
 */
export async function renderIndividualCertificate(entry) {
  await ensureFontsReady();
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  const [santaImg, avatarImg, logoImg] = await Promise.all([
    svgToImage(getSantaSvg(entry.naughty >= 55 ? 'suspicious' : 'happy')).catch(() => null),
    svgToImage(getAvatarSvg(entry.player.avatarId)).catch(() => null),
    loadLocalImage(EDITION_CONFIG.logoPath),
  ]);

  drawFestiveBackdrop(ctx, 1080, 1350);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8B84B';
  ctx.font = `700 24px ${FONT_DOSSIER}`;
  ctx.fillText(`${EDITION_CONFIG.bureauTitle} · 2026`, 540, 96);

  ctx.fillStyle = '#FFF4DC';
  ctx.font = `700 76px ${FONT_DISPLAY}`;
  ctx.fillText('EXPOSED.', 540, 178);

  // Main Dossier Certificate
  roundRect(ctx, 74, 212, 932, 950, 36);
  ctx.fillStyle = '#FFF4DC';
  ctx.fill();
  ctx.strokeStyle = '#E8B84B';
  ctx.lineWidth = 5;
  ctx.stroke();

  if (avatarImg) {
    ctx.drawImage(avatarImg, 444, 250, 192, 192);
  }

  ctx.fillStyle = '#36251E';
  ctx.font = `700 60px ${FONT_DISPLAY}`;
  ctx.fillText(entry.player.name, 540, 506);

  // Award Pill
  roundRect(ctx, 210, 530, 660, 58, 29);
  ctx.fillStyle = '#E8B84B';
  ctx.fill();
  ctx.fillStyle = '#36251E';
  ctx.font = `700 28px ${FONT_DISPLAY}`;
  ctx.fillText(`${entry.award.emoji}  ${entry.award.title.toUpperCase()}`, 540, 569);

  // Naughty / Nice Split
  ctx.fillStyle = '#D63B45';
  ctx.font = `700 94px ${FONT_DISPLAY}`;
  ctx.fillText(`${entry.naughty}%`, 340, 694);
  ctx.fillStyle = '#8B1E2D';
  ctx.font = `700 24px ${FONT_DOSSIER}`;
  ctx.fillText('NAUGHTY', 340, 730);

  ctx.fillStyle = '#1C523F';
  ctx.font = `700 94px ${FONT_DISPLAY}`;
  ctx.fillText(`${entry.nice}%`, 740, 694);
  ctx.fillStyle = '#12372A';
  ctx.font = `700 24px ${FONT_DOSSIER}`;
  ctx.fillText('NICE', 740, 730);

  // Personality Stamp
  ctx.save();
  ctx.translate(540, 818);
  ctx.rotate(-0.04);
  roundRect(ctx, -310, -38, 620, 76, 14);
  ctx.strokeStyle = '#D63B45';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = '#D63B45';
  ctx.font = `700 32px ${FONT_DOSSIER}`;
  ctx.fillText(entry.personality.title.toUpperCase(), 0, 11);
  ctx.restore();

  // Funny Description
  ctx.fillStyle = '#36251E';
  ctx.font = `600 30px ${FONT_BODY}`;
  drawWrappedText(ctx, `"${entry.blurb}"`, 540, 916, 780, 42, 3);

  // Santa Mini Seal
  if (santaImg) {
    ctx.drawImage(santaImg, 118, 996, 134, 134);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8B1E2D';
  ctx.font = `700 42px ${FONT_HAND}`;
  ctx.fillText('Signed, Detective Santa', 274, 1068);
  ctx.fillStyle = '#63493E';
  ctx.font = `600 22px ${FONT_DOSSIER}`;
  ctx.fillText(`RANK #${entry.rank} IN SQUAD INVESTIGATION`, 274, 1106);

  drawFooterBranding(ctx, 1080, 1350, logoImg);
  return canvas;
}

/**
 * 3. Solo / Challenge Card (1080 × 1920)
 */
export async function renderSoloChallengeCard(soloResult) {
  await ensureFontsReady();
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  const [santaImg, logoImg] = await Promise.all([
    svgToImage(getSantaSvg(soloResult.naughty >= 55 ? 'shocked' : 'happy')).catch(() => null),
    loadLocalImage(EDITION_CONFIG.logoPath),
  ]);

  drawFestiveBackdrop(ctx, 1080, 1920);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8B84B';
  ctx.font = `700 26px ${FONT_DOSSIER}`;
  ctx.fillText('DEAR SANTA, I CAN EXPLAIN · 2026', 540, 110);

  ctx.fillStyle = '#FFF4DC';
  ctx.font = `700 104px ${FONT_DISPLAY}`;
  ctx.fillText('EXPOSED.', 540, 218);

  if (santaImg) {
    ctx.drawImage(santaImg, 412, 248, 256, 256);
  }

  // Main Dossier Card
  roundRect(ctx, 68, 526, 944, 1160, 38);
  ctx.fillStyle = '#FFF4DC';
  ctx.fill();
  ctx.strokeStyle = '#E8B84B';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#63493E';
  ctx.font = `700 24px ${FONT_DOSSIER}`;
  ctx.fillText('PERSONAL AUDIT FOR', 540, 588);

  ctx.fillStyle = '#36251E';
  ctx.font = `700 62px ${FONT_DISPLAY}`;
  ctx.fillText(soloResult.playerName, 540, 662);

  // Huge Naughty Score
  ctx.fillStyle = '#D63B45';
  ctx.font = `700 140px ${FONT_DISPLAY}`;
  ctx.fillText(`${soloResult.naughty}%`, 540, 816);

  ctx.fillStyle = '#8B1E2D';
  ctx.font = `700 32px ${FONT_DOSSIER}`;
  ctx.fillText(`NAUGHTY  ·  ${soloResult.nice}% NICE`, 540, 868);

  // Personality Title Banner
  roundRect(ctx, 134, 906, 812, 74, 18);
  ctx.fillStyle = '#8B1E2D';
  ctx.fill();
  ctx.fillStyle = '#FFF4DC';
  ctx.font = `700 34px ${FONT_DISPLAY}`;
  ctx.fillText(`${soloResult.personality.emoji}  ${soloResult.personality.title}`, 540, 955);

  // Criminal Record
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8B1E2D';
  ctx.font = `700 24px ${FONT_DOSSIER}`;
  ctx.fillText('OFFENCES ON FILE:', 120, 1046);

  let y = 1094;
  soloResult.criminalRecord.slice(0, 4).forEach((crime) => {
    roundRect(ctx, 116, y - 34, 848, 72, 14);
    ctx.fillStyle = '#FFFDF8';
    ctx.fill();
    ctx.fillStyle = '#D63B45';
    ctx.fillRect(116, y - 34, 10, 72);

    ctx.fillStyle = '#36251E';
    ctx.font = `600 25px ${FONT_BODY}`;
    drawWrappedText(ctx, crime, 146, y + 6, 796, 30, 2);
    y += 88;
  });

  // Challenge CTA
  ctx.textAlign = 'center';
  ctx.fillStyle = '#12372A';
  ctx.font = `700 32px ${FONT_DISPLAY}`;
  ctx.fillText('Think you’re more innocent than me?', 540, 1546);

  ctx.fillStyle = '#8B1E2D';
  ctx.font = `700 46px ${FONT_HAND}`;
  ctx.fillText(`Take Santa’s audit at ${EDITION_CONFIG.displayUrl}`, 540, 1608);

  drawFooterBranding(ctx, 1080, 1920, logoImg);
  return canvas;
}
