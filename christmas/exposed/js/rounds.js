/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Round Deck & Special Round Helpers
   ========================================================================== */

import { EDITION_CONFIG } from './config.js';
import { GROUP_QUESTIONS } from '../data/questions.js';

export function shuffleArray(list, rng = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getPreferredCategoriesForSlot(slotCategory, selectedMode) {
  switch (slotCategory) {
    case 'everyday':
      return ['everyday', 'christmas'];
    case 'friendship':
      return ['friendship', 'social'];
    case 'srilankan':
      return ['srilankan', 'everyday'];
    case 'mode_spice':
      if (selectedMode === 'friendly') return ['christmas', 'university', 'social'];
      return ['savage', 'social', 'university'];
    case 'wholesome':
      return ['wholesome'];
    case 'funny':
    default:
      return ['university', 'social', 'christmas', 'everyday', 'friendship', 'srilankan'];
  }
}

export function pickQuestionForSlot({ slotCategory, selectedMode, usedIds, rng = Math.random }) {
  const usedSet = new Set(usedIds || []);
  const modeAllowed = GROUP_QUESTIONS.filter(
    (q) => !usedSet.has(q.id) && q.modes.includes(selectedMode)
  );

  const wantPositive = slotCategory === 'wholesome';
  const dirFiltered = modeAllowed.filter((q) =>
    wantPositive ? q.direction === 'positive' : q.direction === 'negative'
  );

  const preferredCats = getPreferredCategoriesForSlot(slotCategory, selectedMode);
  const preferredPool = dirFiltered.filter((q) => preferredCats.includes(q.category));

  const finalPool =
    preferredPool.length > 0
      ? preferredPool
      : dirFiltered.length > 0
        ? dirFiltered
        : GROUP_QUESTIONS.filter((q) =>
            wantPositive ? q.direction === 'positive' : q.direction === 'negative'
          );

  const shuffled = shuffleArray(finalPool, rng);
  return shuffled[0] || GROUP_QUESTIONS[0];
}

export function buildRoundPlan(selectedMode, rng = Math.random) {
  const usedIds = [];
  return EDITION_CONFIG.rounds.map((slot) => {
    if (slot.type !== 'vote') {
      return {
        ...slot,
        question: null,
      };
    }
    const question = pickQuestionForSlot({
      slotCategory: slot.slotCategory,
      selectedMode,
      usedIds,
      rng,
    });
    usedIds.push(question.id);
    return {
      ...slot,
      question,
    };
  });
}

export function findReplacementQuestion({ slotCategory, selectedMode, usedIds, rng = Math.random }) {
  return pickQuestionForSlot({ slotCategory, selectedMode, usedIds, rng });
}

export function pickDefendTarget(lastNegativeRound, players, rng = Math.random) {
  if (lastNegativeRound && Array.isArray(lastNegativeRound.winnerIds) && lastNegativeRound.winnerIds.length > 0) {
    const candidates = players.filter((p) => lastNegativeRound.winnerIds.includes(p.id));
    if (candidates.length > 0) {
      const picked = candidates[Math.floor(rng() * candidates.length)];
      return {
        playerId: picked.id,
        accusation: lastNegativeRound.questionText,
      };
    }
  }
  // Fallback: player with highest naughty score
  const sorted = [...players].sort((a, b) => b.naughtyScore - a.naughtyScore);
  return {
    playerId: sorted[0].id,
    accusation: 'Being suspiciously quiet throughout this entire investigation.',
  };
}
