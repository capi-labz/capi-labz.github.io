/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Final Awards & Group Roast Generator
   Every player receives at least one meaningful, evidence-backed award.
   ========================================================================== */

import { AWARDS_CATALOG } from '../data/awards.js';
import { GROUP_QUESTIONS } from '../data/questions.js';
import { GROUP_ROASTS, WHOLESOME_CLOSINGS, formatTemplate } from '../data/reactions.js';
import { t, getLang } from './i18n.js';
import { computeJointRankings } from './scoring.js';

export function buildFinalGroupReport(players) {
  const rankings = computeJointRankings(players);
  const usedAwards = new Set();
  const assignments = new Map();

  // 1. Special event awards first (Traitor, Loyal, Heart of the Group)
  const traitor = players.find((p) => p.betrayedSomeone);
  if (traitor) {
    assignments.set(traitor.id, AWARDS_CATALOG.traitor);
    usedAwards.add('traitor');
  }

  const loyal = players.find((p) => p.stayedLoyal && !assignments.has(p.id));
  if (loyal) {
    assignments.set(loyal.id, AWARDS_CATALOG.loyal);
    usedAwards.add('loyal');
  }

  const heartWinners = players.filter((p) => p.heartWinner);
  heartWinners.forEach((p) => {
    if (!assignments.has(p.id)) {
      assignments.set(p.id, AWARDS_CATALOG.heart);
      usedAwards.add('heart');
    }
  });

  // 2. Cleanest record gets Santa's Favourite (if unassigned)
  const nicest = [...rankings].sort((a, b) => a.naughty - b.naughty)[0];
  if (nicest && !assignments.has(nicest.player.id)) {
    assignments.set(nicest.player.id, AWARDS_CATALOG.favourite);
    usedAwards.add('favourite');
  }

  // 3. Evidence-based awards from voting rounds
  const evidenceKeys = ['redflag', 'latecomer', 'chatgpt', 'financial', 'clown', 'dramatic'];
  rankings.forEach(({ player }) => {
    if (assignments.has(player.id)) return;

    const entries = Object.entries(player.awardEvidence || {})
      .filter(([key]) => key in AWARDS_CATALOG && !usedAwards.has(key))
      .sort((a, b) => b[1] - a[1]);

    if (entries.length > 0) {
      const topKey = entries[0][0];
      assignments.set(player.id, AWARDS_CATALOG[topKey]);
      usedAwards.add(topKey);
      return;
    }

    const fallbackKey = evidenceKeys.find((k) => !usedAwards.has(k));
    if (fallbackKey) {
      assignments.set(player.id, AWARDS_CATALOG[fallbackKey]);
      usedAwards.add(fallbackKey);
    } else {
      assignments.set(player.id, AWARDS_CATALOG.survivor);
    }
  });

  const enrichedRankings = rankings.map((entry) => {
    const award = assignments.get(entry.player.id) || AWARDS_CATALOG.survivor;
    const rawHighlight =
      entry.player.highlights && entry.player.highlights.length > 0
        ? entry.player.highlights[entry.player.highlights.length - 1]
        : null;
    const blurbMeta = rawHighlight && typeof rawHighlight === 'object' ? rawHighlight : null;
    const blurb = blurbMeta ? blurbMeta.text : (rawHighlight || award.fallbackBlurb);

    return {
      ...entry,
      award,
      blurb,
      blurbMeta,
    };
  });

  const avgNaughty =
    enrichedRankings.reduce((sum, r) => sum + r.naughty, 0) / Math.max(1, enrichedRankings.length);

  const roastTier =
    avgNaughty >= 55 ? 'chaotic' : avgNaughty >= 30 ? 'balanced' : 'wholesome';
  const enRoastPool = GROUP_ROASTS[roastTier] || GROUP_ROASTS.balanced;
  const roastIdx = Math.floor(Math.random() * enRoastPool.length);
  const closingIdx = Math.floor(Math.random() * WHOLESOME_CLOSINGS.length);
  const topNaughtyName = enrichedRankings[0]?.player?.name || 'someone here';

  const report = {
    rankings: enrichedRankings,
    avgNaughty: Math.round(avgNaughty),
    roastTier,
    roastIdx,
    closingIdx,
    topNaughtyName,
  };

  report.groupRoast = resolveGroupRoast(report);
  report.closingMessage = resolveClosingMessage(report);

  return report;
}

export function resolveBlurb(entry) {
  if (!entry) return '';
  const meta = entry.blurbMeta;
  if (meta && typeof meta === 'object') {
    if (meta.type === 'question' && meta.id) {
      return t(`groupQuestionBlurbs.${meta.id}`, null, meta.text || '');
    }
    if (meta.type === 'loyalDeal') {
      return t('group.loyalDealBlurb', null, meta.text || '');
    }
    if (meta.type === 'sacrificedDeal') {
      return t(
        'group.sacrificedDealBlurb',
        { target: meta.target || '', amount: meta.amount ?? 0 },
        meta.text || ''
      );
    }
  }
  if (entry.award && entry.blurb === entry.award.fallbackBlurb) {
    return t(`awards.${entry.award.id}.fallbackBlurb`, null, entry.blurb);
  }
  if (entry.blurb) {
    const matchedQ = GROUP_QUESTIONS.find((q) => q.recordBlurb === entry.blurb);
    if (matchedQ) {
      return t(`groupQuestionBlurbs.${matchedQ.id}`, null, entry.blurb);
    }
    if (entry.blurb === 'Turned down Santa’s betrayal deal out of pure loyalty.') {
      return t('group.loyalDealBlurb', null, entry.blurb);
    }
  }
  return entry.blurb || '';
}

export function resolveGroupRoast(report) {
  if (!report) return '';
  const tier = report.roastTier || 'balanced';
  const keyMap = {
    chaotic: 'reactions.roastChaotic',
    balanced: 'reactions.roastBalanced',
    wholesome: 'reactions.roastWholesome',
  };
  const enPool = GROUP_ROASTS[tier] || GROUP_ROASTS.balanced;
  const pool =
    getLang() === 'si' ? t(keyMap[tier] || 'reactions.roastBalanced', null, enPool) : enPool;
  const list = Array.isArray(pool) && pool.length > 0 ? pool : enPool;
  const idx = typeof report.roastIdx === 'number' ? report.roastIdx % list.length : 0;
  const template = list[idx] || enPool[0];
  return formatTemplate(template, {
    topNaughty: report.topNaughtyName || report.rankings?.[0]?.player?.name || 'someone here',
  });
}

export function resolveClosingMessage(report) {
  if (!report) return '';
  const pool =
    getLang() === 'si' ? t('reactions.closings', null, WHOLESOME_CLOSINGS) : WHOLESOME_CLOSINGS;
  const list = Array.isArray(pool) && pool.length > 0 ? pool : WHOLESOME_CLOSINGS;
  const idx = typeof report.closingIdx === 'number' ? report.closingIdx % list.length : 0;
  return list[idx] || WHOLESOME_CLOSINGS[0];
}
