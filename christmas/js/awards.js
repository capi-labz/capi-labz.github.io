/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Final Awards & Group Roast Generator
   Every player receives at least one meaningful, evidence-backed award.
   ========================================================================== */

import { AWARDS_CATALOG } from '../data/awards.js';
import { GROUP_ROASTS, WHOLESOME_CLOSINGS, formatTemplate, pickRandom } from '../data/reactions.js';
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
    const blurb =
      entry.player.highlights && entry.player.highlights.length > 0
        ? entry.player.highlights[entry.player.highlights.length - 1]
        : award.fallbackBlurb;

    return {
      ...entry,
      award,
      blurb,
    };
  });

  const avgNaughty =
    enrichedRankings.reduce((sum, r) => sum + r.naughty, 0) / Math.max(1, enrichedRankings.length);

  const roastPool =
    avgNaughty >= 55
      ? GROUP_ROASTS.chaotic
      : avgNaughty >= 30
        ? GROUP_ROASTS.balanced
        : GROUP_ROASTS.wholesome;

  const topNaughtyName = enrichedRankings[0]?.player?.name || 'someone here';
  const groupRoast = formatTemplate(pickRandom(roastPool), { topNaughty: topNaughtyName });
  const closingMessage = pickRandom(WHOLESOME_CLOSINGS);

  return {
    rankings: enrichedRankings,
    avgNaughty: Math.round(avgNaughty),
    groupRoast,
    closingMessage,
  };
}
