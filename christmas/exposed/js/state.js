/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Predictable State Machine & Recovery
   ========================================================================== */

import { EDITION_CONFIG } from './config.js';
import { createDraftSlots, resetPlayersForReplay } from './players.js';
import { buildRoundPlan, findReplacementQuestion, pickDefendTarget } from './rounds.js';
import { calculateVoteRoundDeltas, calculateBetrayalTransfer, clampScore } from './scoring.js';
import { tallySecretBallots, buildVerdictPresentation } from './voting.js';
import { buildFinalGroupReport } from './awards.js';
import { rollMysteryGift } from '../data/gifts.js';
import { BETRAYAL_COPY, DEFEND_COPY, formatTemplate, pickRandom } from '../data/reactions.js';
import { t, getLang } from './i18n.js';
import { createSoloSession, parseChallengeParams } from './solo.js';
import { saveSessionState, loadSessionState, clearSessionState } from './storage.js';

export const SCREENS = {
  LOADING: 'loading',
  LANDING: 'landing',
  HOW_TO_PLAY: 'how_to_play',
  MODE_SELECT: 'mode_select',
  PLAYER_SETUP: 'player_setup',
  CATEGORY_SELECT: 'category_select',
  ROUND_INTRO: 'round_intro',
  PASS_DEVICE: 'pass_device',
  SECRET_VOTING: 'secret_voting',
  REVEAL_COUNTDOWN: 'reveal_countdown',
  ROUND_VERDICT: 'round_verdict',
  MYSTERY_GIFT: 'mystery_gift',
  BETRAYAL: 'betrayal',
  DEFEND_YOURSELF: 'defend_yourself',
  FINAL_ANALYSIS: 'final_analysis',
  GROUP_RESULTS: 'group_results',
  INDIVIDUAL_CERT: 'individual_cert',
  SHARE_RESULTS: 'share_results',
  SOLO_INVESTIGATION: 'solo_investigation',
  SOLO_RESULTS: 'solo_results',
};

function createFreshState() {
  return {
    screen: SCREENS.LANDING,
    previousScreen: SCREENS.LANDING,
    challenge: parseChallengeParams(),
    selectedMode: 'mixed',
    draftPlayers: createDraftSlots(EDITION_CONFIG.players.defaultSlots),
    players: [],
    rounds: [],
    usedQuestionIds: [],
    currentRoundIndex: 0,
    currentVoterIndex: 0,
    ballots: {},
    lastVerdict: null,
    lastNegativeRound: null,
    mysteryGiftState: null,
    betrayalState: null,
    defendState: null,
    finalReport: null,
    selectedCertPlayerId: null,
    shareContext: null,
    solo: null,
    appliedEvents: {},
  };
}

class GameStore {
  constructor() {
    this.state = createFreshState();
    this.listeners = new Set();
    this.transitionLock = false;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify({ persist = true } = {}) {
    if (persist) {
      saveSessionState(this.state);
    }
    this.listeners.forEach((fn) => fn(this.state));
  }

  getState() {
    return this.state;
  }

  hasRecoverableGame() {
    const saved = loadSessionState();
    if (!saved) return false;
    const activeScreens = new Set([
      SCREENS.ROUND_INTRO,
      SCREENS.PASS_DEVICE,
      SCREENS.SECRET_VOTING,
      SCREENS.ROUND_VERDICT,
      SCREENS.MYSTERY_GIFT,
      SCREENS.BETRAYAL,
      SCREENS.DEFEND_YOURSELF,
      SCREENS.GROUP_RESULTS,
      SCREENS.SOLO_INVESTIGATION,
      SCREENS.SOLO_RESULTS,
    ]);
    return activeScreens.has(saved.screen) && (saved.players?.length >= 3 || saved.solo);
  }

  recoverSavedGame() {
    const saved = loadSessionState();
    if (!saved) return false;
    this.state = {
      ...createFreshState(),
      ...saved,
      challenge: parseChallengeParams() || saved.challenge || null,
    };
    this.notify({ persist: true });
    return true;
  }

  goTo(screen) {
    if (this.transitionLock) return;
    this.state.previousScreen = this.state.screen;
    this.state.screen = screen;
    this.notify();
  }

  resetToHome({ clearStorage = false } = {}) {
    if (clearStorage) clearSessionState();
    const challenge = this.state.challenge;
    this.state = createFreshState();
    this.state.challenge = challenge;
    this.notify({ persist: !clearStorage });
  }

  setDraftPlayers(drafts) {
    this.state.draftPlayers = drafts;
    this.notify();
  }

  setCategoryMode(mode) {
    this.state.selectedMode = mode;
    this.notify();
  }

  startGroupGame(validatedPlayers) {
    const rounds = buildRoundPlan(this.state.selectedMode);
    const usedQuestionIds = rounds.filter((r) => r.question).map((r) => r.question.id);

    this.state.players = validatedPlayers;
    this.state.rounds = rounds;
    this.state.usedQuestionIds = usedQuestionIds;
    this.state.currentRoundIndex = 0;
    this.state.currentVoterIndex = 0;
    this.state.ballots = {};
    this.state.lastVerdict = null;
    this.state.lastNegativeRound = null;
    this.state.mysteryGiftState = null;
    this.state.betrayalState = null;
    this.state.defendState = null;
    this.state.finalReport = null;
    this.state.appliedEvents = {};
    this.state.screen = SCREENS.ROUND_INTRO;
    this.notify();
  }

  replayWithSamePlayers() {
    const freshPlayers = resetPlayersForReplay(this.state.players);
    this.startGroupGame(freshPlayers);
  }

  startNewGroup() {
    clearSessionState();
    const challenge = this.state.challenge;
    this.state = createFreshState();
    this.state.challenge = challenge;
    this.state.screen = SCREENS.PLAYER_SETUP;
    this.notify();
  }

  getCurrentRound() {
    return this.state.rounds[this.state.currentRoundIndex] || null;
  }

  skipCurrentQuestion() {
    const round = this.getCurrentRound();
    if (!round || round.type !== 'vote') return;
    const replacement = findReplacementQuestion({
      slotCategory: round.slotCategory,
      selectedMode: this.state.selectedMode,
      usedIds: this.state.usedQuestionIds,
    });
    if (replacement) {
      round.question = replacement;
      if (!this.state.usedQuestionIds.includes(replacement.id)) {
        this.state.usedQuestionIds.push(replacement.id);
      }
      this.notify();
    }
  }

  beginCurrentRound() {
    const round = this.getCurrentRound();
    if (!round) return;

    if (round.type === 'vote') {
      this.state.currentVoterIndex = 0;
      this.state.ballots = {};
      this.state.screen = SCREENS.PASS_DEVICE;
      this.notify();
      return;
    }

    if (round.type === 'mystery_gift') {
      const eventKey = `gift_init_r${round.number}`;
      if (!this.state.appliedEvents[eventKey]) {
        this.state.mysteryGiftState = {
          currentPlayerIndex: 0,
          outcomes: {},
          activeReveal: null,
        };
        this.state.appliedEvents[eventKey] = true;
      }
      this.state.screen = SCREENS.MYSTERY_GIFT;
      this.notify();
      return;
    }

    if (round.type === 'betrayal') {
      const eventKey = `betrayal_init_r${round.number}`;
      if (!this.state.appliedEvents[eventKey]) {
        const actor = this.state.players[Math.floor(Math.random() * this.state.players.length)];
        this.state.betrayalState = {
          actorId: actor.id,
          step: 'pass', // pass -> offer -> choose_target -> result
          choice: null,
          targetId: null,
          resultText: '',
          cappedNote: '',
        };
        this.state.appliedEvents[eventKey] = true;
      }
      this.state.screen = SCREENS.BETRAYAL;
      this.notify();
      return;
    }

    if (round.type === 'defend') {
      const eventKey = `defend_init_r${round.number}`;
      if (!this.state.appliedEvents[eventKey]) {
        const picked = pickDefendTarget(this.state.lastNegativeRound, this.state.players);
        this.state.defendState = {
          playerId: picked.playerId,
          accusation: picked.accusation,
          step: 'ready', // ready -> speaking -> vote -> result
          verdict: null,
          reactionText: '',
        };
        this.state.appliedEvents[eventKey] = true;
      }
      this.state.screen = SCREENS.DEFEND_YOURSELF;
      this.notify();
    }
  }

  submitSecretVote(targetPlayerId) {
    const voter = this.state.players[this.state.currentVoterIndex];
    if (!voter) return;
    // Prevent double submission for same voter
    if (this.state.ballots[voter.id]) return;

    this.state.ballots[voter.id] = targetPlayerId;

    if (this.state.currentVoterIndex + 1 < this.state.players.length) {
      this.state.currentVoterIndex += 1;
      this.state.screen = SCREENS.PASS_DEVICE;
      this.notify();
    } else {
      this.finalizeVotingRound();
    }
  }

  finalizeVotingRound() {
    const round = this.getCurrentRound();
    if (!round || round.type !== 'vote') return;

    const eventKey = `vote_score_r${round.number}`;
    const tally = tallySecretBallots(this.state.players, this.state.ballots);

    if (!this.state.appliedEvents[eventKey]) {
      const deltas = calculateVoteRoundDeltas({
        players: this.state.players,
        voteCounts: tally.voteCounts,
        totalVoters: tally.totalVoters,
        direction: round.question.direction,
      });

      const isPositive = round.question.direction === 'positive';

      deltas.forEach((d) => {
        const p = this.state.players.find((pl) => pl.id === d.playerId);
        if (!p) return;
        p.naughtyScore = d.after;
        if (d.immunityUsed) {
          p.immunity = false;
        }
        p.scoreHistory.push({
          round: round.number,
          delta: d.appliedDelta,
          reason: d.immunityUsed ? 'Blocked by Golden Ticket!' : round.question.text,
        });
      });

      // Track wins & award evidence
      tally.winnerIds.forEach((winnerId) => {
        const p = this.state.players.find((pl) => pl.id === winnerId);
        if (!p) return;
        if (isPositive) {
          p.heartWinner = true;
        } else {
          p.winsCount += 1;
        }
        const key = round.question.awardKey;
        if (key) {
          p.awardEvidence[key] = (p.awardEvidence[key] || 0) + 1;
        }
        if (round.question.recordBlurb) {
          p.highlights.push({
            type: 'question',
            id: round.question.id,
            text: round.question.recordBlurb,
          });
        }
      });

      if (!isPositive && tally.winnerIds.length > 0) {
        this.state.lastNegativeRound = {
          roundNumber: round.number,
          questionText: round.question.text,
          winnerIds: tally.winnerIds,
        };
      }

      const presentation = buildVerdictPresentation({
        question: round.question,
        tally,
        players: this.state.players,
      });

      this.state.lastVerdict = {
        roundNumber: round.number,
        question: round.question,
        tally,
        deltas,
        presentation,
      };
      this.state.appliedEvents[eventKey] = true;
    }

    this.state.screen = SCREENS.REVEAL_COUNTDOWN;
    this.notify();
  }

  openMysteryGift(boxIndex) {
    const mg = this.state.mysteryGiftState;
    const round = this.getCurrentRound();
    if (!mg || !round) return;

    const player = this.state.players[mg.currentPlayerIndex];
    if (!player) return;

    // Prevent opening multiple gifts or rerolling on refresh
    if (mg.outcomes[player.id]) return;

    const gift = rollMysteryGift();
    const eventKey = `gift_apply_r${round.number}_${player.id}`;
    let appliedDelta = 0;

    if (!this.state.appliedEvents[eventKey]) {
      if (gift.immunity) {
        player.immunity = true;
      }
      if (gift.delta !== 0) {
        const before = player.naughtyScore;
        player.naughtyScore = clampScore(before + gift.delta);
        appliedDelta = player.naughtyScore - before;
      }
      player.scoreHistory.push({
        round: round.number,
        delta: appliedDelta,
        reason: `Mystery Gift: ${gift.name}`,
      });
      this.state.appliedEvents[eventKey] = true;
    }

    mg.outcomes[player.id] = { gift, boxIndex, appliedDelta };
    mg.activeReveal = { playerId: player.id, gift, boxIndex, appliedDelta };
    this.notify();
  }

  advanceMysteryGift() {
    const mg = this.state.mysteryGiftState;
    if (!mg) return;
    mg.activeReveal = null;
    if (mg.currentPlayerIndex + 1 < this.state.players.length) {
      mg.currentPlayerIndex += 1;
      this.notify();
    } else {
      this.advanceToNextRound();
    }
  }

  setBetrayalStep(step) {
    if (!this.state.betrayalState) return;
    this.state.betrayalState.step = step;
    this.notify();
  }

  resolveBetrayalStayLoyal() {
    const bs = this.state.betrayalState;
    const round = this.getCurrentRound();
    if (!bs || !round) return;

    const eventKey = `betrayal_resolve_r${round.number}`;
    const actor = this.state.players.find((p) => p.id === bs.actorId);
    if (!actor) return;

    if (!this.state.appliedEvents[eventKey]) {
      const before = actor.naughtyScore;
      actor.naughtyScore = clampScore(before + EDITION_CONFIG.scoring.betrayalLoyaltyBonus);
      actor.stayedLoyal = true;
      actor.highlights.push({
        type: 'loyalDeal',
        text: 'Turned down Santa’s betrayal deal out of pure loyalty.',
      });
      actor.scoreHistory.push({
        round: round.number,
        delta: actor.naughtyScore - before,
        reason: 'Stayed loyal in Santa’s Deal',
      });
      this.state.appliedEvents[eventKey] = true;
    }

    bs.choice = 'loyal';
    bs.step = 'result';
    const loyalPool = getLang() === 'si' ? t('reactions.loyal', null, BETRAYAL_COPY.loyalReactions) : BETRAYAL_COPY.loyalReactions;
    bs.resultText = formatTemplate(pickRandom(Array.isArray(loyalPool) ? loyalPool : BETRAYAL_COPY.loyalReactions), { actor: actor.name });
    bs.cappedNote = '';
    this.notify();
  }

  resolveBetrayalSacrifice(targetId) {
    const bs = this.state.betrayalState;
    const round = this.getCurrentRound();
    if (!bs || !round || targetId === bs.actorId) return;

    const eventKey = `betrayal_resolve_r${round.number}`;
    const actor = this.state.players.find((p) => p.id === bs.actorId);
    const target = this.state.players.find((p) => p.id === targetId);
    if (!actor || !target) return;

    let transferInfo = calculateBetrayalTransfer(actor, target);

    if (!this.state.appliedEvents[eventKey]) {
      actor.naughtyScore = transferInfo.actorAfter;
      target.naughtyScore = transferInfo.targetAfter;
      actor.betrayedSomeone = true;
      target.wasBetrayed = true;
      actor.highlights.push({
        type: 'sacrificedDeal',
        target: target.name,
        amount: transferInfo.actualTransfer,
        text: `Sacrificed ${target.name} in Santa’s Deal for ${transferInfo.actualTransfer} points.`,
      });
      actor.scoreHistory.push({
        round: round.number,
        delta: -transferInfo.actualTransfer,
        reason: `Betrayed ${target.name}`,
      });
      target.scoreHistory.push({
        round: round.number,
        delta: transferInfo.actualTransfer,
        reason: `Betrayed by ${actor.name}`,
      });
      this.state.appliedEvents[eventKey] = true;
    }

    bs.choice = 'betray';
    bs.targetId = target.id;
    bs.step = 'result';
    const betrayPool = getLang() === 'si' ? t('reactions.betray', null, BETRAYAL_COPY.betrayReactions) : BETRAYAL_COPY.betrayReactions;
    bs.resultText = formatTemplate(pickRandom(Array.isArray(betrayPool) ? betrayPool : BETRAYAL_COPY.betrayReactions), {
      actor: actor.name,
      target: target.name,
      amount: transferInfo.actualTransfer,
    });
    bs.cappedNote = transferInfo.wasCapped ? t('reactions.cappedNote', null, BETRAYAL_COPY.cappedNote) : '';
    this.notify();
  }

  setDefendStep(step) {
    if (!this.state.defendState) return;
    this.state.defendState.step = step;
    this.notify();
  }

  resolveDefendVerdict(verdict) {
    const ds = this.state.defendState;
    const round = this.getCurrentRound();
    if (!ds || !round) return;

    const eventKey = `defend_resolve_r${round.number}`;
    const player = this.state.players.find((p) => p.id === ds.playerId);
    if (!player) return;

    if (!this.state.appliedEvents[eventKey]) {
      const delta =
        verdict === 'forgiven'
          ? EDITION_CONFIG.scoring.defendForgivenDelta
          : EDITION_CONFIG.scoring.defendGuiltyDelta;
      const before = player.naughtyScore;
      player.naughtyScore = clampScore(before + delta);
      player.scoreHistory.push({
        round: round.number,
        delta: player.naughtyScore - before,
        reason: `Defend Yourself: ${verdict === 'forgiven' ? 'Forgiven' : 'Guilty'}`,
      });
      this.state.appliedEvents[eventKey] = true;
    }

    ds.verdict = verdict;
    ds.step = 'result';
    const defPool =
      getLang() === 'si'
        ? t(verdict === 'forgiven' ? 'reactions.defendForgiven' : 'reactions.defendGuilty')
        : verdict === 'forgiven'
          ? DEFEND_COPY.forgiven
          : DEFEND_COPY.guilty;
    ds.reactionText = formatTemplate(
      pickRandom(Array.isArray(defPool) ? defPool : verdict === 'forgiven' ? DEFEND_COPY.forgiven : DEFEND_COPY.guilty),
      { player: player.name }
    );
    this.notify();
  }

  advanceToNextRound() {
    if (this.state.currentRoundIndex + 1 < this.state.rounds.length) {
      this.state.currentRoundIndex += 1;
      this.state.screen = SCREENS.ROUND_INTRO;
      this.notify();
    } else {
      this.state.finalReport = buildFinalGroupReport(this.state.players);
      this.state.screen = SCREENS.FINAL_ANALYSIS;
      this.notify();
    }
  }

  openIndividualCertificate(playerId) {
    this.state.selectedCertPlayerId = playerId;
    this.state.screen = SCREENS.INDIVIDUAL_CERT;
    this.notify();
  }

  openShareScreen(shareContext) {
    this.state.shareContext = shareContext;
    this.state.screen = SCREENS.SHARE_RESULTS;
    this.notify();
  }

  /* --- Solo Mode Actions --- */
  startSoloGame(playerName = '') {
    this.state.solo = createSoloSession(playerName);
    this.state.screen = SCREENS.SOLO_INVESTIGATION;
    this.notify();
  }

  answerSoloQuestion(optionIndex) {
    const solo = this.state.solo;
    if (!solo) return;
    const question = solo.questions[solo.currentIndex];
    if (!question) return;
    if (solo.answers[solo.currentIndex]) return; // Prevent double tap

    const chosen = question.options[optionIndex];
    if (!chosen) return;

    solo.answers[solo.currentIndex] = {
      questionId: question.id,
      optionIndex,
      weight: chosen.weight,
      label: chosen.label,
      crime: chosen.crime,
    };
    solo.lastReaction = {
      questionId: question.id,
      optionIndex,
      text: chosen.reaction,
      mood: chosen.mood || 'suspicious',
    };
    this.notify();
  }

  nextSoloStep() {
    const solo = this.state.solo;
    if (!solo) return;
    solo.lastReaction = null;
    if (solo.currentIndex + 1 < solo.questions.length) {
      solo.currentIndex += 1;
      this.notify();
    } else {
      this.state.screen = SCREENS.SOLO_RESULTS;
      this.notify();
    }
  }

  resolveSoloAppeal(type) {
    const solo = this.state.solo;
    if (!solo || solo.appealUsed) return;
    solo.appealUsed = true;
    solo.appealOutcome = type;
    if (type === 'bribe') {
      solo.bribePenalty = EDITION_CONFIG.solo.bribePenalty;
    }
    this.notify();
  }
}

export const store = new GameStore();
