/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Secret Voting Tally & Outcome Analysis
   Only exposes aggregate results — never reveals individual ballots.
   ========================================================================== */

import { SPECIAL_VERDICT_REACTIONS, pickRandom } from '../data/reactions.js';
import { t, getLang } from './i18n.js';

export function tallySecretBallots(players, ballotsByVoter) {
  const voteCounts = {};
  players.forEach((p) => {
    voteCounts[p.id] = 0;
  });

  const voterIds = Object.keys(ballotsByVoter);
  voterIds.forEach((voterId) => {
    const targetId = ballotsByVoter[voterId];
    if (targetId && targetId in voteCounts) {
      voteCounts[targetId] += 1;
    }
  });

  const totalVoters = voterIds.length;
  const maxVotes = Math.max(0, ...Object.values(voteCounts));
  const winnerIds = players.filter((p) => voteCounts[p.id] === maxVotes && maxVotes > 0).map((p) => p.id);

  const uniqueCounts = new Set(Object.values(voteCounts));
  const isEqualSplit = players.length > 1 && uniqueCounts.size === 1 && maxVotes > 0;
  const isUnanimous = winnerIds.length === 1 && maxVotes === totalVoters && totalVoters > 0;
  const isTie = winnerIds.length > 1 && !isEqualSplit;

  return {
    voteCounts,
    totalVoters,
    maxVotes,
    winnerIds,
    isUnanimous,
    isTie,
    isEqualSplit,
  };
}

export function buildVerdictPresentation({ question, tally, players }) {
  const isPositive = question.direction === 'positive';
  const winners = players.filter((p) => tally.winnerIds.includes(p.id));
  const hasRepeatWinner = !isPositive && winners.length === 1 && winners[0].winsCount >= 2;

  let stampText = isPositive ? 'NICE LIST VIP' : 'EXPOSED!';
  let stampTone = isPositive ? 'pine' : 'berry';
  let santaMood = question.santaMood || (isPositive ? 'happy' : 'verdict');
  let reaction = pickRandom(question.verdictLines || ['Santa has noted this in the file.']);

  if (tally.isEqualSplit) {
    stampText = t('reactions.stamps.TOTAL CHAOS', null, 'TOTAL CHAOS');
    stampTone = 'gold';
    santaMood = 'shocked';
    const p = getLang() === 'si' ? t('reactions.special.equalSplit', null, SPECIAL_VERDICT_REACTIONS.equalSplit) : SPECIAL_VERDICT_REACTIONS.equalSplit;
    reaction = pickRandom(Array.isArray(p) ? p : SPECIAL_VERDICT_REACTIONS.equalSplit);
  } else if (tally.isUnanimous) {
    const rawStamp = isPositive ? '100% LOVED' : 'UNANIMOUS!';
    stampText = t(`reactions.stamps.${rawStamp}`, null, rawStamp);
    santaMood = isPositive ? 'happy' : 'shocked';
    const key = isPositive ? 'unanimousPositive' : 'unanimousNegative';
    const p = getLang() === 'si' ? t(`reactions.special.${key}`, null, SPECIAL_VERDICT_REACTIONS[key]) : SPECIAL_VERDICT_REACTIONS[key];
    reaction = pickRandom(Array.isArray(p) ? p : SPECIAL_VERDICT_REACTIONS[key]);
  } else if (tally.isTie) {
    const rawStamp = isPositive ? 'DOUBLE NICE' : 'DOUBLE GUILTY';
    stampText = t(`reactions.stamps.${rawStamp}`, null, rawStamp);
    santaMood = isPositive ? 'happy' : 'laughing';
    const key = isPositive ? 'tiePositive' : 'tieNegative';
    const p = getLang() === 'si' ? t(`reactions.special.${key}`, null, SPECIAL_VERDICT_REACTIONS[key]) : SPECIAL_VERDICT_REACTIONS[key];
    reaction = pickRandom(Array.isArray(p) ? p : SPECIAL_VERDICT_REACTIONS[key]);
  } else if (hasRepeatWinner) {
    stampText = t('reactions.stamps.REPEAT OFFENDER', null, 'REPEAT OFFENDER');
    santaMood = 'suspicious';
    const p = getLang() === 'si' ? t('reactions.special.repeatWinner', null, SPECIAL_VERDICT_REACTIONS.repeatWinner) : SPECIAL_VERDICT_REACTIONS.repeatWinner;
    reaction = pickRandom(Array.isArray(p) ? p : SPECIAL_VERDICT_REACTIONS.repeatWinner);
  } else {
    stampText = t(`reactions.stamps.${stampText}`, null, stampText);
  }

  return {
    winners,
    stampText,
    stampTone,
    santaMood,
    reaction,
  };
}
