/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Pure Scoring Engine (DOM-Independent)
   ========================================================================== */

import { EDITION_CONFIG } from './config.js';

export function clampScore(value) {
  const { min, max } = EDITION_CONFIG.scoring;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function getNiceScore(naughtyScore) {
  return clampScore(100 - clampScore(naughtyScore));
}

export function getBandPointsForRatio(ratio) {
  if (!Number.isFinite(ratio) || ratio <= 0) return 0;
  const clampedRatio = Math.min(1, Math.max(0, ratio));
  for (const band of EDITION_CONFIG.scoring.bands) {
    if (clampedRatio <= band.maxRatio) {
      return band.points;
    }
  }
  return EDITION_CONFIG.scoring.bands[EDITION_CONFIG.scoring.bands.length - 1].points;
}

export function getPersonalityTitle(naughtyScore) {
  const score = clampScore(naughtyScore);
  const match = EDITION_CONFIG.personalityTitles.find((t) => score >= t.min && score <= t.max);
  return match || EDITION_CONFIG.personalityTitles[0];
}

/**
 * Computes score updates for every player from a completed voting round.
 * Respects Golden Ticket immunity on negative voting rounds.
 * Returns a list of delta records without mutating input players.
 */
export function calculateVoteRoundDeltas({ players, voteCounts, totalVoters, direction }) {
  const isPositive = direction === 'positive';
  const safeTotal = Math.max(1, totalVoters);

  return players.map((player) => {
    const votes = voteCounts[player.id] || 0;
    const ratio = votes / safeTotal;
    const rawPoints = getBandPointsForRatio(ratio);

    let appliedDelta = 0;
    let immunityUsed = false;

    if (rawPoints > 0) {
      if (isPositive) {
        appliedDelta = -rawPoints;
      } else if (player.immunity) {
        appliedDelta = 0;
        immunityUsed = true;
      } else {
        appliedDelta = rawPoints;
      }
    }

    const before = clampScore(player.naughtyScore);
    const after = clampScore(before + appliedDelta);

    return {
      playerId: player.id,
      votes,
      ratio,
      rawPoints,
      appliedDelta: after - before,
      intendedDelta: appliedDelta,
      before,
      after,
      immunityUsed,
    };
  });
}

/**
 * Computes safe Betrayal transfer respecting 0–100 boundaries for both players.
 */
export function calculateBetrayalTransfer(actor, target, maxTransfer = EDITION_CONFIG.scoring.betrayalTransfer) {
  const actorBefore = clampScore(actor.naughtyScore);
  const targetBefore = clampScore(target.naughtyScore);

  const actorRemovable = actorBefore;
  const targetHeadroom = 100 - targetBefore;
  const actualTransfer = Math.max(0, Math.min(maxTransfer, actorRemovable, targetHeadroom));

  const actorAfter = clampScore(actorBefore - actualTransfer);
  const targetAfter = clampScore(targetBefore + actualTransfer);

  return {
    requested: maxTransfer,
    actualTransfer,
    wasCapped: actualTransfer < maxTransfer,
    actorBefore,
    actorAfter,
    targetBefore,
    targetAfter,
  };
}

/**
 * Computes joint rankings (highest naughtyScore = Rank 1).
 * Players with identical naughtyScore receive the same rank number.
 */
export function computeJointRankings(players) {
  const sorted = [...players].sort((a, b) => {
    if (b.naughtyScore !== a.naughtyScore) return b.naughtyScore - a.naughtyScore;
    if (b.winsCount !== a.winsCount) return b.winsCount - a.winsCount;
    return a.name.localeCompare(b.name);
  });

  let currentRank = 1;
  return sorted.map((player, index) => {
    if (index > 0 && player.naughtyScore < sorted[index - 1].naughtyScore) {
      currentRank = index + 1;
    }
    return {
      rank: currentRank,
      player,
      naughty: clampScore(player.naughtyScore),
      nice: getNiceScore(player.naughtyScore),
      personality: getPersonalityTitle(player.naughtyScore),
    };
  });
}
