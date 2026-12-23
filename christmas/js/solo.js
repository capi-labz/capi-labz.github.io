/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Solo Mode ("Dear Santa, I Can Explain.")
   ========================================================================== */

import { EDITION_CONFIG } from './config.js';
import { SOLO_QUESTIONS } from '../data/solo-questions.js';
import { shuffleArray } from './rounds.js';
import { clampScore, getNiceScore, getPersonalityTitle } from './scoring.js';
import { sanitizeDisplayName } from './players.js';

export function createSoloSession(playerName = '', rng = Math.random) {
  const picked = shuffleArray(SOLO_QUESTIONS, rng).slice(0, EDITION_CONFIG.solo.questionCount);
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
    .map((a) => a.crime)
    .slice(0, 5);

  if (solo.appealOutcome === 'bribe') {
    criminalRecord.unshift('Attempted to bribe Santa Claus during official audit (+10 pts)');
  } else if (solo.appealOutcome === 'honest') {
    criminalRecord.push('Apologized politely to the North Pole Bureau');
  }

  if (criminalRecord.length === 0) {
    criminalRecord.push('Suspiciously spotless record — Santa checked twice!');
  }

  let santaMessage = '';
  if (naughty >= 75) {
    santaMessage = 'Honestly, I’m impressed you admitted all of that out loud. Coal express is already en route.';
  } else if (naughty >= 45) {
    santaMessage = 'A chaotic masterpiece of questionable choices — but you’re fun to have around!';
  } else if (naughty >= 20) {
    santaMessage = 'Mostly wholesome with just enough mischief to keep Christmas interesting.';
  } else {
    santaMessage = 'Certified Nice List royalty! My elves are polishing your VIP sleigh seat right now.';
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
