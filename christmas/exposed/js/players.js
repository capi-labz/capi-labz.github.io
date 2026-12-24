/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Player Validation & Management
   Supports English & Sinhala names, 16 user-perceived grapheme limit,
   case-insensitive normalized duplicate checks, and stable internal IDs.
   ========================================================================== */

import { EDITION_CONFIG } from './config.js';
import { AVATARS } from './avatars.js';

let idCounter = 1;

export function generatePlayerId() {
  idCounter += 1;
  return `p_${Date.now().toString(36)}_${idCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

export function countGraphemes(str) {
  const value = String(str || '');
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return [...seg.segment(value)].length;
  }
  return [...value].length;
}

export function trimToGraphemes(str, max = EDITION_CONFIG.players.maxNameLength) {
  const value = String(str || '');
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return [...seg.segment(value)].slice(0, max).map((s) => s.segment).join('');
  }
  return [...value].slice(0, max).join('');
}

export function normalizeNameKey(name) {
  return String(name || '')
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFC')
    .toLocaleLowerCase();
}

export function sanitizeDisplayName(name) {
  const cleaned = String(name || '').trim().replace(/\s+/g, ' ');
  return trimToGraphemes(cleaned, EDITION_CONFIG.players.maxNameLength);
}

export function createDraftSlots(count = EDITION_CONFIG.players.defaultSlots) {
  return Array.from({ length: count }, (_, idx) => ({
    id: generatePlayerId(),
    name: '',
    avatarId: AVATARS[idx % AVATARS.length].id,
  }));
}

export function createPlayerRecord(draft) {
  return {
    id: draft.id || generatePlayerId(),
    name: sanitizeDisplayName(draft.name),
    avatarId: draft.avatarId || AVATARS[0].id,
    naughtyScore: EDITION_CONFIG.scoring.initialNaughty,
    immunity: false,
    winsCount: 0,
    betrayedSomeone: false,
    wasBetrayed: false,
    stayedLoyal: false,
    heartWinner: false,
    awardEvidence: {},
    highlights: [],
    scoreHistory: [
      { round: 0, delta: EDITION_CONFIG.scoring.initialNaughty, reason: 'Starting Naughty Baseline' },
    ],
  };
}

export function validateDraftPlayers(drafts) {
  const { min, max, maxNameLength } = EDITION_CONFIG.players;
  const errors = [];
  const rowErrors = new Map();

  if (!Array.isArray(drafts) || drafts.length < min) {
    errors.push(`Add at least ${min} players to start the investigation.`);
    return { valid: false, errors, rowErrors, players: [] };
  }
  if (drafts.length > max) {
    errors.push(`Maximum ${max} players allowed per game.`);
    return { valid: false, errors, rowErrors, players: [] };
  }

  const seenKeys = new Map();

  drafts.forEach((draft, idx) => {
    const trimmed = String(draft.name || '').trim().replace(/\s+/g, ' ');
    if (!trimmed) {
      const msg = `Player ${idx + 1} needs a nickname.`;
      errors.push(msg);
      rowErrors.set(draft.id, msg);
      return;
    }

    if (countGraphemes(trimmed) > maxNameLength) {
      const msg = `Max ${maxNameLength} characters allowed.`;
      errors.push(`"${trimmed}" is longer than ${maxNameLength} characters.`);
      rowErrors.set(draft.id, msg);
      return;
    }

    const key = normalizeNameKey(trimmed);
    if (seenKeys.has(key)) {
      const firstId = seenKeys.get(key);
      const msg = `Duplicate name "${trimmed}" — everyone needs a unique nickname.`;
      errors.push(msg);
      rowErrors.set(firstId, 'Duplicate nickname');
      rowErrors.set(draft.id, 'Duplicate nickname');
    } else {
      seenKeys.set(key, draft.id);
    }
  });

  if (errors.length > 0) {
    return { valid: false, errors, rowErrors, players: [] };
  }

  return {
    valid: true,
    errors: [],
    rowErrors,
    players: drafts.map((d) => createPlayerRecord(d)),
  };
}

export function resetPlayersForReplay(players) {
  return players.map((p) =>
    createPlayerRecord({
      id: p.id,
      name: p.name,
      avatarId: p.avatarId,
    })
  );
}
