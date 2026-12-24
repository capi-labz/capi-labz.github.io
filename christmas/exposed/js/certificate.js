/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — High-Res HTML5 Canvas Share Card Renderer
   1. Group Story Card:       1080 × 1920 (adapts cleanly for 3–8 players)
   2. Individual Certificate: 1080 × 1350
   3. Solo / Challenge Card:  1080 × 1920
   ========================================================================== */

import { EDITION_CONFIG } from './config.js';
import { getSantaSvg, svgToImage } from './santa.js';
import { getAvatarSvg } from './avatars.js';
import { t, getLang } from './i18n.js';
import { resolveBlurb, resolveGroupRoast } from './awards.js';

const FONT_DISPLAY = '"Fredoka", "Noto Sans Sinhala", sans-serif';
const FONT_BODY = '"DM Sans", "Noto Sans Sinhala", sans-serif';
const FONT_DOSSIER = '"Special Elite", "Noto Sans Sinhala", monospace';
const FONT_HAND = '"Caveat", "Noto Sans Sinhala", cursive';

function getLabelFont(weight = 700, size = 24) {
  return getLang() === 'si'
    ? `${weight} ${size}px "Noto Sans Sinhala", ${FONT_DISPLAY}`
    : `${weight} ${size}px ${FONT_DOSSIER}`;
}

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

function drawCapiVerificationSeal(ctx, cx, cy, radius, logoImg) {
  const s = radius / 58;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.14);

  // Outer dashed seal ring
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(232, 184, 75, 0.22)';
  ctx.fill();
  ctx.setLineDash([7 * s, 5 * s]);
  ctx.strokeStyle = 'rgba(139, 30, 45, 0.72)';
  ctx.lineWidth = 3 * s;
  ctx.stroke();
  ctx.setLineDash([]);

  // Inner ring
  ctx.beginPath();
  ctx.arc(0, 0, radius - 9 * s, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(139, 30, 45, 0.48)';
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();

  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -8 * s, 21 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF8';
    ctx.fill();
    ctx.clip();
    ctx.drawImage(logoImg, -19 * s, -27 * s, 38 * s, 38 * s);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8B1E2D';
  ctx.font = `800 ${Math.round(13 * s)}px ${FONT_DISPLAY}`;
  ctx.fillText('CAPI LABZ', 0, 26 * s);
  ctx.font = `700 ${Math.round(10 * s)}px ${FONT_DOSSIER}`;
  ctx.fillText('VERIFIED', 0, 39 * s);
  ctx.restore();
}

function drawFooterBranding(ctx, w, h, logoImg, insideCard = null) {
  if (insideCard) {
    const { x, y, width, height } = insideCard;
    const barH = 66;
    const barY = y + height - barH - 22;
    const barX = x + 36;
    const barW = width - 72;

    roundRect(ctx, barX, barY, barW, barH, 33);
    ctx.fillStyle = '#12372A';
    ctx.fill();
    ctx.strokeStyle = '#E8B84B';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(barX + 38, barY + barH / 2, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF8';
      ctx.fill();
      ctx.clip();
      ctx.drawImage(logoImg, barX + 18, barY + barH / 2 - 20, 40, 40);
      ctx.restore();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#E8B84B';
    ctx.font = getLabelFont(700, 18);
    ctx.fillText(t('card.verifiedBy'), barX + 74, barY + 27);

    ctx.fillStyle = '#FFF4DC';
    ctx.font = `600 20px ${FONT_BODY}`;
    ctx.fillText(t('card.playFreeAt', { url: EDITION_CONFIG.displayUrl }), barX + 74, barY + 52);
    return;
  }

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
  ctx.font = getLabelFont(700, 21);
  ctx.fillText(t('card.presentedBy'), 164, footerY + 21);

  ctx.fillStyle = '#FFF4DC';
  ctx.font = `600 23px ${FONT_BODY}`;
  ctx.fillText(t('card.playFreeAt', { url: EDITION_CONFIG.displayUrl }), 164, footerY + 50);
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
  ctx.font = getLabelFont(700, 24);
  ctx.fillText(t('card.bureauYear', { year: EDITION_CONFIG.year }), 540, 110);

  ctx.fillStyle = '#FFF4DC';
  ctx.font = `700 104px ${FONT_DISPLAY}`;
  ctx.fillText('EXPOSED.', 540, 232);

  // Edition pill
  roundRect(ctx, 310, 250, 460, 44, 12);
  ctx.fillStyle = '#8B1E2D';
  ctx.fill();
  ctx.fillStyle = '#E8B84B';
  ctx.font = getLabelFont(700, 22);
  ctx.fillText(t('card.edition'), 540, 279);

  // Santa illustration
  if (santaImg) {
    ctx.drawImage(santaImg, 442, 304, 190, 190);
  }

  // Paper Dossier Card for Rankings
  const count = report.rankings.length;
  const cardTop = 508;
  const cardHeight = 1110;
  roundRect(ctx, 64, cardTop, 952, cardHeight, 36);
  ctx.fillStyle = '#FFF4DC';
  ctx.fill();
  ctx.strokeStyle = '#E2CCA0';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#8B1E2D';
  ctx.font = getLabelFont(700, 24);
  ctx.fillText(t('card.officialReport'), 540, cardTop + 56);

  // Official CAPI Verification Seal stamped cleanly in header without overlapping rows
  drawCapiVerificationSeal(ctx, 926, cardTop + 47, 38, logoImg);

  // Adaptive row height for 3–8 players
  const listTop = cardTop + 94;
  const availHeight = cardHeight - 204;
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

    const pTitle = t(`personalities.${entry.personality.title}`, null, entry.personality.title);
    const awardTitle = t(`awards.${entry.award.id}.title`, null, entry.award.title);
    ctx.fillStyle = '#8B1E2D';
    ctx.font = `700 ${compact ? 20 : 22}px ${FONT_BODY}`;
    ctx.fillText(
      `${entry.award.emoji} ${awardTitle}  ·  ${pTitle}`,
      textX,
      cy + (compact ? 24 : 26)
    );

    // Score on Right
    ctx.textAlign = 'right';
    ctx.fillStyle = '#D63B45';
    ctx.font = `700 ${compact ? 38 : 44}px ${FONT_DISPLAY}`;
    ctx.fillText(`${entry.naughty}%`, 956, cy + 4);

    ctx.fillStyle = '#63493E';
    ctx.font = getLabelFont(700, compact ? 16 : 18);
    ctx.fillText(t('card.naughty'), 956, cy + (compact ? 27 : 31));
  });

  // Embedded CAPI Labz verification bar inside bottom of ranking card
  drawFooterBranding(ctx, 1080, 1920, logoImg, {
    x: 64,
    y: cardTop,
    width: 952,
    height: cardHeight,
  });

  // Santa's Group Roast Box
  const roastY = cardTop + cardHeight + 28;
  roundRect(ctx, 64, roastY, 952, 224, 28);
  ctx.fillStyle = '#8B1E2D';
  ctx.fill();
  ctx.strokeStyle = '#E8B84B';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8B84B';
  ctx.font = getLabelFont(700, 22);
  ctx.fillText(t('card.santasRoast'), 540, roastY + 46);

  ctx.fillStyle = '#FFF4DC';
  ctx.font = `600 28px ${FONT_BODY}`;
  drawWrappedText(ctx, `"${resolveGroupRoast(report)}"`, 540, roastY + 94, 860, 38, 3);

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
  ctx.font = getLabelFont(700, 22);
  ctx.fillText(t('card.bureauYear', { year: EDITION_CONFIG.year }), 540, 98);

  ctx.fillStyle = '#FFF4DC';
  ctx.font = `700 72px ${FONT_DISPLAY}`;
  ctx.fillText('EXPOSED.', 540, 188);

  // Main Dossier Certificate
  roundRect(ctx, 74, 214, 932, 1070, 36);
  ctx.fillStyle = '#FFF4DC';
  ctx.fill();
  ctx.strokeStyle = '#E8B84B';
  ctx.lineWidth = 5;
  ctx.stroke();

  if (avatarImg) {
    ctx.drawImage(avatarImg, 444, 242, 186, 186);
  }

  ctx.fillStyle = '#36251E';
  ctx.font = `700 58px ${FONT_DISPLAY}`;
  ctx.fillText(entry.player.name, 540, 490);

  // Award Pill
  const indAwardTitle = t(`awards.${entry.award.id}.title`, null, entry.award.title);
  roundRect(ctx, 210, 514, 660, 56, 28);
  ctx.fillStyle = '#E8B84B';
  ctx.fill();
  ctx.fillStyle = '#36251E';
  ctx.font = `700 26px ${FONT_DISPLAY}`;
  ctx.fillText(`${entry.award.emoji}  ${indAwardTitle.toUpperCase()}`, 540, 552);

  // Naughty / Nice Split + Integrated CAPI Verification Seal
  ctx.fillStyle = '#D63B45';
  ctx.font = `700 90px ${FONT_DISPLAY}`;
  ctx.fillText(`${entry.naughty}%`, 310, 676);
  ctx.fillStyle = '#8B1E2D';
  ctx.font = getLabelFont(700, 22);
  ctx.fillText(t('card.naughty'), 310, 712);

  drawCapiVerificationSeal(ctx, 540, 662, 58, logoImg);

  ctx.fillStyle = '#1C523F';
  ctx.font = `700 90px ${FONT_DISPLAY}`;
  ctx.fillText(`${entry.nice}%`, 770, 676);
  ctx.fillStyle = '#12372A';
  ctx.font = getLabelFont(700, 22);
  ctx.fillText(t('card.nice'), 770, 712);

  // Personality Stamp
  const indPTitle = t(`personalities.${entry.personality.title}`, null, entry.personality.title);
  ctx.save();
  ctx.translate(540, 796);
  ctx.rotate(-0.03);
  roundRect(ctx, -320, -38, 640, 76, 14);
  ctx.strokeStyle = '#D63B45';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = '#D63B45';
  ctx.font = getLabelFont(700, 28);
  ctx.fillText(indPTitle.toUpperCase(), 0, 10);
  ctx.restore();

  // Funny Description
  ctx.fillStyle = '#36251E';
  ctx.font = `600 28px ${FONT_BODY}`;
  drawWrappedText(ctx, `"${resolveBlurb(entry)}"`, 540, 892, 780, 40, 3);

  // Santa Mini Seal
  if (santaImg) {
    ctx.drawImage(santaImg, 118, 976, 126, 126);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8B1E2D';
  ctx.font = `700 36px ${FONT_HAND}`;
  ctx.fillText(t('card.signedSanta'), 264, 1040);
  ctx.fillStyle = '#63493E';
  ctx.font = getLabelFont(600, 20);
  ctx.fillText(t('card.rankSquad', { rank: entry.rank }), 264, 1078);

  drawFooterBranding(ctx, 1080, 1350, logoImg, {
    x: 74,
    y: 214,
    width: 932,
    height: 1070,
  });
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
  ctx.font = getLabelFont(700, 24);
  ctx.fillText(t('card.soloHeader', { year: EDITION_CONFIG.year }), 540, 112);

  ctx.fillStyle = '#FFF4DC';
  ctx.font = `700 100px ${FONT_DISPLAY}`;
  ctx.fillText('EXPOSED.', 540, 234);

  if (santaImg) {
    ctx.drawImage(santaImg, 424, 256, 232, 232);
  }

  // Main Dossier Card (now extends cleanly to include embedded branding bar)
  const soloCardY = 508;
  const soloCardH = 1340;
  roundRect(ctx, 68, soloCardY, 944, soloCardH, 38);
  ctx.fillStyle = '#FFF4DC';
  ctx.fill();
  ctx.strokeStyle = '#E8B84B';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#63493E';
  ctx.font = getLabelFont(700, 23);
  ctx.fillText(t('card.personalAuditFor'), 540, 568);

  ctx.fillStyle = '#36251E';
  ctx.font = `700 60px ${FONT_DISPLAY}`;
  ctx.fillText(soloResult.playerName, 540, 640);

  // Huge Naughty Score + Official CAPI Verification Seal right beside it
  ctx.fillStyle = '#D63B45';
  ctx.font = `700 136px ${FONT_DISPLAY}`;
  ctx.fillText(`${soloResult.naughty}%`, 470, 794);

  drawCapiVerificationSeal(ctx, 775, 742, 62, logoImg);

  ctx.fillStyle = '#8B1E2D';
  ctx.font = getLabelFont(700, 30);
  ctx.fillText(
    t('card.naughtyNiceLine', { naughty: soloResult.naughty, nice: soloResult.nice }),
    540,
    852
  );

  // Personality Title Banner
  const soloPTitle = t(
    `personalities.${soloResult.personality.title}`,
    null,
    soloResult.personality.title
  );
  roundRect(ctx, 134, 892, 812, 74, 18);
  ctx.fillStyle = '#8B1E2D';
  ctx.fill();
  ctx.fillStyle = '#FFF4DC';
  ctx.font = `700 32px ${FONT_DISPLAY}`;
  ctx.fillText(`${soloResult.personality.emoji}  ${soloPTitle}`, 540, 940);

  // Criminal Record
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8B1E2D';
  ctx.font = getLabelFont(700, 23);
  ctx.fillText(t('card.offencesOnFile'), 120, 1028);

  let y = 1076;
  soloResult.criminalRecord.slice(0, 4).forEach((crime) => {
    roundRect(ctx, 116, y - 34, 848, 76, 14);
    ctx.fillStyle = '#FFFDF8';
    ctx.fill();
    ctx.fillStyle = '#D63B45';
    ctx.fillRect(116, y - 34, 10, 76);

    ctx.fillStyle = '#36251E';
    ctx.font = `600 24px ${FONT_BODY}`;
    drawWrappedText(ctx, crime, 146, y + 4, 796, 30, 2);
    y += 92;
  });

  // Challenge CTA
  ctx.textAlign = 'center';
  ctx.fillStyle = '#12372A';
  ctx.font = `700 30px ${FONT_DISPLAY}`;
  ctx.fillText(t('card.challengePrompt'), 540, 1528);

  ctx.fillStyle = '#8B1E2D';
  ctx.font = getLang() === 'si' ? `700 28px ${FONT_DISPLAY}` : `700 44px ${FONT_HAND}`;
  ctx.fillText(t('card.challengeCta', { url: EDITION_CONFIG.displayUrl }), 540, 1586);

  // Embedded CAPI Labz bar right inside the bottom of the cream card
  drawFooterBranding(ctx, 1080, 1920, logoImg, {
    x: 68,
    y: soloCardY,
    width: 944,
    height: soloCardH,
  });
  return canvas;
}
