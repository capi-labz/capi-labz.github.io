/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Solo Mode ("Dear Santa, I Can Explain.")
   ========================================================================== */

import { EDITION_CONFIG } from './config.js';
import { SOLO_QUESTIONS } from '../data/solo-questions.js';
import { shuffleArray } from './rounds.js';
import { clampScore, getNiceScore, getPersonalityTitle } from './scoring.js';
import { sanitizeDisplayName } from './players.js';
import { t } from './i18n.js';

const LAST_SOLO_IDS_KEY = 'capi_exposed_last_solo_ids_v1';

export function createSoloSession(playerName = '', rng = Math.random) {
  const count = EDITION_CONFIG.solo.questionCount;
  let lastIds = [];
  try {
    const raw = window.sessionStorage.getItem(LAST_SOLO_IDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) lastIds = parsed;
    }
  } catch {
    // Ignore storage unavailability
  }

  // Exclude the previous person's questions so each player gets fresh random questions
  const freshPool = SOLO_QUESTIONS.filter((q) => !lastIds.includes(q.id));
  const pool = freshPool.length >= count ? freshPool : SOLO_QUESTIONS;
  const picked = shuffleArray(pool, rng).slice(0, count);

  try {
    window.sessionStorage.setItem(LAST_SOLO_IDS_KEY, JSON.stringify(picked.map((q) => q.id)));
  } catch {
    // Ignore storage unavailability
  }

  return {
    playerName: sanitizeDisplayName(playerName) || 'Suspect #1',
    questions: picked,
    currentIndex: 0,
    answers: [],
    appealUsed: false,
    appealOutcome: null,
    bribePenalty: 0,
    lastReaction: null,
  };
}

export function computeSoloResults(solo) {
  const maxRaw = Math.max(1, solo.questions.length * 3);
  const rawTotal = solo.answers.reduce((sum, a) => sum + (a.weight || 0), 0);
  const baseNormalized = Math.round((rawTotal / maxRaw) * 100);
  const naughty = clampScore(baseNormalized + (solo.bribePenalty || 0));
  const nice = getNiceScore(naughty);
  const personality = getPersonalityTitle(naughty);

  const criminalRecord = solo.answers
    .filter((a) => a.crime)
    .map((a) => {
      if (a.questionId && a.optionIndex !== undefined) {
        return t(`soloQuestions.${a.questionId}.options.${a.optionIndex}.crime`, null, a.crime);
      }
      return a.crime;
    })
    .slice(0, 5);

  if (solo.appealOutcome === 'bribe') {
    criminalRecord.unshift(t('solo.bribeCrime'));
  } else if (solo.appealOutcome === 'honest') {
    criminalRecord.push(t('solo.honestRecord'));
  }

  if (criminalRecord.length === 0) {
    criminalRecord.push(t('solo.spotlessRecord'));
  }

  let santaMessage = '';
  if (naughty >= 75) {
    santaMessage = t('solo.verdict75');
  } else if (naughty >= 45) {
    santaMessage = t('solo.verdict45');
  } else if (naughty >= 20) {
    santaMessage = t('solo.verdict20');
  } else {
    santaMessage = t('solo.verdict0');
  }

  return {
    playerName: solo.playerName,
    naughty,
    nice,
    personality,
    criminalRecord,
    santaMessage,
    appealOutcome: solo.appealOutcome,
  };
}

/**
 * Validates and sanitizes informal challenge URL parameters (?challenger=Name&score=87).
 */
export function parseChallengeParams(search = window.location.search) {
  try {
    const params = new URLSearchParams(search);
    const rawChallenger = params.get('challenger');
    const rawScore = params.get('score');

    if (!rawChallenger || rawScore === null) return null;

    const challenger = sanitizeDisplayName(rawChallenger.replace(/[<>]/g, ''));
    const parsedNum = Number(rawScore);

    if (!challenger || !Number.isFinite(parsedNum)) return null;

    return {
      challenger,
      score: clampScore(parsedNum),
    };
  } catch {
    return null;
  }
}

export function buildChallengeUrl(name, score) {
  const cleanName = sanitizeDisplayName(name) || 'Friend';
  const cleanScore = clampScore(score);
  const url = new URL(EDITION_CONFIG.websiteUrl);
  url.searchParams.set('challenger', cleanName);
  url.searchParams.set('score', String(cleanScore));
  return url.toString();
}
