/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Screen Renderer (All 20 Game States)
   All user-supplied text is rendered safely via textContent (never raw HTML).
   ========================================================================== */

import { EDITION_CONFIG } from './config.js';
import { SCREENS, store } from './state.js';
import { getSantaSvg } from './santa.js';
import { AVATARS, getAvatarSvg } from './avatars.js';
import { generatePlayerId, validateDraftPlayers, sanitizeDisplayName } from './players.js';
import { ANALYSIS_LINES } from '../data/reactions.js';
import { computeSoloResults, buildChallengeUrl } from './solo.js';
import { sound } from './audio.js';
import { t } from './i18n.js';
import { resolveBlurb, resolveGroupRoast, resolveClosingMessage } from './awards.js';
import { launchConfetti, showToast, showConfirmDialog } from './animations.js';
import {
  renderGroupStoryCard,
  renderIndividualCertificate,
  renderSoloChallengeCard,
} from './certificate.js';
import {
  downloadCanvasPng,
  shareCanvasFile,
  shareViaWhatsApp,
  copyToClipboard,
} from './sharing.js';

let activeTimers = [];

function clearTimers() {
  activeTimers.forEach((id) => window.clearTimeout(id));
  activeTimers = [];
}

function scheduleTimer(fn, ms) {
  const id = window.setTimeout(fn, ms);
  activeTimers.push(id);
  return id;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function makeSantaStage(expression, speechText, size = '') {
  const stage = el('div', 'santa-stage');
  const fig = el('div', `santa-figure ${size ? `santa-figure--${size}` : ''}`);
  fig.innerHTML = getSantaSvg(expression);
  stage.appendChild(fig);

  if (speechText) {
    const bubble = el('p', 'santa-speech', speechText);
    stage.appendChild(bubble);
  }
  return stage;
}

function makeAvatarBadge(avatarId, size = '') {
  const wrap = el('span', `avatar-badge ${size ? `avatar-badge--${size}` : ''}`);
  wrap.innerHTML = getAvatarSvg(avatarId);
  return wrap;
}

function updateTopBar(state) {
  const statusEl = document.getElementById('top-bar-status');
  if (!statusEl) return;
  statusEl.innerHTML = '';

  const inGroupGame = [
    SCREENS.ROUND_INTRO,
    SCREENS.PASS_DEVICE,
    SCREENS.SECRET_VOTING,
    SCREENS.REVEAL_COUNTDOWN,
    SCREENS.ROUND_VERDICT,
    SCREENS.MYSTERY_GIFT,
    SCREENS.BETRAYAL,
    SCREENS.DEFEND_YOURSELF,
  ].includes(state.screen);

  if (inGroupGame && state.rounds.length > 0) {
    const round = store.getCurrentRound();
    const pill = el('div', 'round-pill', t('group.topRound', { current: round?.number || 1, total: state.rounds.length }));
    statusEl.appendChild(pill);
  } else if (state.screen === SCREENS.SOLO_INVESTIGATION && state.solo) {
    const pill = el(
      'div',
      'round-pill',
      t('group.topSoloQ', { current: Math.min(state.solo.currentIndex + 1, state.solo.questions.length), total: state.solo.questions.length })
    );
    statusEl.appendChild(pill);
  }
}

/* ==========================================================================
   Screen Builders
   ========================================================================== */

function renderLanding(state) {
  const screen = el('section', 'screen screen--landing');

  // Optional Challenge Banner from URL (?challenger=...&score=...)
  if (state.challenge) {
    const banner = el('div', 'challenge-banner');
    const strongName = el('strong', '', state.challenge.challenger);
    const strongScore = el('strong', '', `${state.challenge.score}% Naughty`);
    banner.append(
      document.createTextNode('🎯 '),
      strongName,
      document.createTextNode(' scored '),
      strongScore,
      document.createTextNode('! Think you can beat them? (Informal challenge)')
    );
    screen.appendChild(banner);
  }

  // Optional Session Recovery Banner
  if (store.hasRecoverableGame()) {
    const resume = el('div', 'resume-banner');
    const txt = el('div', 'resume-banner__text', t('landing.resumeBanner'));
    const btn = el('button', 'btn btn--gold btn--sm', t('landing.resumeBtn'));
    btn.style.width = 'auto';
    btn.addEventListener('click', () => {
      sound.playClick();
      store.recoverSavedGame();
    });
    resume.append(txt, btn);
    screen.appendChild(resume);
  }

  const hero = el('div', 'landing-hero');
  hero.appendChild(el('div', 'landing-presents', t('landing.brandPresents')));
  hero.appendChild(el('h1', 'landing-title', EDITION_CONFIG.productName));
  hero.appendChild(el('div', 'landing-edition', t('landing.editionTitle')));
  hero.appendChild(el('p', 'landing-tagline', t('landing.tagline')));

  hero.appendChild(
    makeSantaStage(
      'dossier',
      t('landing.santaIntro'),
      'lg'
    )
  );
  screen.appendChild(hero);

  const actions = el('div', 'btn-stack');

  const btnGroup = el('button', 'btn btn--primary', t('landing.exposeFriends'));
  btnGroup.addEventListener('click', () => {
    sound.playClick();
    store.goTo(SCREENS.PLAYER_SETUP);
  });

  const btnSolo = el('button', 'btn btn--gold', t('landing.investigateSolo'));
  btnSolo.addEventListener('click', () => {
    sound.playClick();
    store.startSoloGame('');
  });

  actions.append(btnGroup, btnSolo);
  screen.appendChild(actions);

  screen.appendChild(el('p', 'landing-meta', t('landing.meta')));

  const links = el('div', 'landing-links');
  const howBtn = el('button', 'text-link-btn', t('landing.howToPlay'));
  howBtn.addEventListener('click', () => {
    sound.playPaper();
    store.goTo(SCREENS.HOW_TO_PLAY);
  });

  const modeBtn = el('button', 'text-link-btn', t('landing.chooseMode'));
  modeBtn.addEventListener('click', () => {
    sound.playClick();
    store.goTo(SCREENS.MODE_SELECT);
  });

  links.append(howBtn, modeBtn);
  screen.appendChild(links);

  return screen;
}

function renderHowToPlay() {
  const screen = el('section', 'screen screen--top');
  const card = el('div', 'card');

  card.appendChild(el('div', 'dossier-tag', t('howToPlay.badge')));
  const h1 = el('h1', 'title-display', t('howToPlay.title'));
  h1.style.marginTop = '10px';
  h1.style.fontSize = '1.65rem';
  card.appendChild(h1);

  const steps = [
    [t('howToPlay.step1Title'), t('howToPlay.step1Desc')],
    [t('howToPlay.step2Title'), t('howToPlay.step2Desc')],
    [t('howToPlay.step3Title'), t('howToPlay.step3Desc')],
    [t('howToPlay.step4Title'), t('howToPlay.step4Desc')],
  ];

  const list = el('ol', 'howto-list');
  list.style.marginTop = '14px';
  steps.forEach(([title, desc], idx) => {
    const li = el('li', 'howto-item');
    li.appendChild(el('span', 'howto-num', idx + 1));
    const body = el('div');
    body.appendChild(el('div', 'choice-card__title', title));
    body.appendChild(el('p', 'choice-card__desc', desc));
    li.appendChild(body);
    list.appendChild(li);
  });
  card.appendChild(list);

  const btnRow = el('div', 'btn-row');
  btnRow.style.marginTop = '16px';
  const backBtn = el('button', 'btn btn--cream', t('howToPlay.back'));
  backBtn.addEventListener('click', () => {
    sound.playClick();
    store.goTo(SCREENS.LANDING);
  });
  const playBtn = el('button', 'btn btn--primary', t('howToPlay.startGroup'));
  playBtn.addEventListener('click', () => {
    sound.playClick();
    store.goTo(SCREENS.PLAYER_SETUP);
  });
  btnRow.append(backBtn, playBtn);
  card.appendChild(btnRow);

  screen.appendChild(card);
  return screen;
}

function renderModeSelect() {
  const screen = el('section', 'screen');
  const card = el('div', 'card');

  card.appendChild(el('div', 'dossier-tag', t('modeSelect.badge')));
  const h1 = el('h1', 'title-display', t('modeSelect.title'));
  h1.style.margin = '10px 0 14px';
  h1.style.fontSize = '1.6rem';
  card.appendChild(h1);

  const grid = el('div', 'choice-grid');

  const groupBtn = el('button', 'choice-card');
  groupBtn.appendChild(el('div', 'choice-card__icon', '👥'));
  const gInfo = el('div');
  gInfo.appendChild(el('div', 'choice-card__title', t('landing.exposeFriends')));
  gInfo.appendChild(el('div', 'choice-card__desc', t('modeSelect.mixedDesc')));
  groupBtn.appendChild(gInfo);
  groupBtn.addEventListener('click', () => {
    sound.playClick();
    store.goTo(SCREENS.PLAYER_SETUP);
  });

  const soloBtn = el('button', 'choice-card');
  soloBtn.appendChild(el('div', 'choice-card__icon', '🕵️'));
  const sInfo = el('div');
  sInfo.appendChild(el('div', 'choice-card__title', t('landing.investigateSolo')));
  sInfo.appendChild(el('div', 'choice-card__desc', t('modeSelect.soloDesc')));
  soloBtn.appendChild(sInfo);
  soloBtn.addEventListener('click', () => {
    sound.playClick();
    store.startSoloGame('');
  });

  grid.append(groupBtn, soloBtn);
  card.appendChild(grid);

  const backBtn = el('button', 'btn btn--cream btn--sm', t('modeSelect.back'));
  backBtn.style.marginTop = '14px';
  backBtn.addEventListener('click', () => {
    sound.playClick();
    store.goTo(SCREENS.LANDING);
  });
  card.appendChild(backBtn);

  screen.appendChild(card);
  return screen;
}

function renderPlayerSetup(state) {
  const screen = el('section', 'screen screen--top');
  const card = el('div', 'card');

  card.appendChild(el('div', 'dossier-tag', t('setup.badge')));
  const h1 = el('h1', 'title-display', t('setup.title'));
  h1.style.margin = '8px 0 4px';
  h1.style.fontSize = '1.55rem';
  card.appendChild(h1);
  card.appendChild(
    el('p', 'text-muted', t('setup.subtitle'))
  );

  const drafts = state.draftPlayers.map((d) => ({ ...d }));
  const listEl = el('div', 'player-list');
  listEl.style.marginTop = '14px';
  const errorBox = el('div', 'form-error');
  errorBox.hidden = true;
  errorBox.style.marginTop = '10px';

  function redrawRows(rowErrors = new Map()) {
    listEl.innerHTML = '';
    drafts.forEach((draft, idx) => {
      const row = el('div', `player-row ${rowErrors.has(draft.id) ? 'player-row--error' : ''}`);

      const avBtn = el('button', 'avatar-picker-btn');
      avBtn.type = 'button';
      avBtn.setAttribute('aria-label', `Change avatar for Player ${idx + 1}`);
      avBtn.innerHTML = getAvatarSvg(draft.avatarId);
      avBtn.addEventListener('click', () => {
        sound.playClick();
        const curIdx = AVATARS.findIndex((a) => a.id === draft.avatarId);
        const next = AVATARS[(curIdx + 1) % AVATARS.length];
        draft.avatarId = next.id;
        avBtn.innerHTML = next.svg;
        store.setDraftPlayers(drafts);
      });

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'player-input';
      input.value = draft.name;
      input.placeholder = t('group.friendPlaceholder', { num: idx + 1 });
      input.setAttribute('aria-label', `Player ${idx + 1} nickname`);
      input.maxLength = 32; // Grapheme validator enforces exact 16-grapheme limit cleanly for Sinhala
      input.addEventListener('input', (e) => {
        draft.name = e.target.value;
        errorBox.hidden = true;
        row.classList.remove('player-row--error');
      });

      const removeBtn = el('button', 'player-remove-btn', '✕');
      removeBtn.type = 'button';
      removeBtn.disabled = drafts.length <= EDITION_CONFIG.players.min;
      removeBtn.setAttribute('aria-label', `Remove Player ${idx + 1}`);
      removeBtn.addEventListener('click', () => {
        if (drafts.length <= EDITION_CONFIG.players.min) return;
        sound.playClick();
        drafts.splice(idx, 1);
        store.setDraftPlayers(drafts);
        redrawRows();
      });

      row.append(avBtn, input, removeBtn);
      listEl.appendChild(row);
    });

    addBtn.disabled = drafts.length >= EDITION_CONFIG.players.max;
    addBtn.textContent =
      drafts.length >= EDITION_CONFIG.players.max
        ? t('group.maxPlayersReached')
        : t('group.addAnotherFriend', { count: drafts.length, max: EDITION_CONFIG.players.max });
  }

  const addBtn = el('button', 'btn btn--ink-ghost btn--sm');
  addBtn.type = 'button';
  addBtn.style.marginTop = '10px';
  addBtn.addEventListener('click', () => {
    if (drafts.length >= EDITION_CONFIG.players.max) return;
    sound.playClick();
    drafts.push({
      id: generatePlayerId(),
      name: '',
      avatarId: AVATARS[drafts.length % AVATARS.length].id,
    });
    store.setDraftPlayers(drafts);
    redrawRows();
  });

  redrawRows();

  card.append(listEl, errorBox, addBtn);

  const navRow = el('div', 'btn-row');
  navRow.style.marginTop = '16px';

  const backBtn = el('button', 'btn btn--cream', t('howToPlay.back'));
  backBtn.type = 'button';
  backBtn.addEventListener('click', () => {
    sound.playClick();
    store.setDraftPlayers(drafts);
    store.goTo(SCREENS.LANDING);
  });

  const nextBtn = el('button', 'btn btn--primary', t('group.nextPickVibe'));
  nextBtn.type = 'button';
  nextBtn.addEventListener('click', () => {
    const check = validateDraftPlayers(drafts);
    if (!check.valid) {
      sound.playBetrayal();
      errorBox.textContent = check.errors[0];
      errorBox.hidden = false;
      redrawRows(check.rowErrors);
      return;
    }
    sound.playClick();
    store.setDraftPlayers(drafts);
    store.goTo(SCREENS.CATEGORY_SELECT);
  });

  navRow.append(backBtn, nextBtn);
  card.appendChild(navRow);

  screen.appendChild(card);
  return screen;
}

function renderCategorySelect(state) {
  const screen = el('section', 'screen');
  const card = el('div', 'card');

  card.appendChild(el('div', 'dossier-tag', t('group.categoryBadge')));
  const h1 = el('h1', 'title-display', t('group.categoryTitle'));
  h1.style.margin = '10px 0 14px';
  h1.style.fontSize = '1.6rem';
  card.appendChild(h1);

  const grid = el('div', 'choice-grid');
  EDITION_CONFIG.categories.forEach((cat) => {
    const selected = state.selectedMode === cat.id;
    const btn = el('button', `choice-card ${selected ? 'choice-card--selected' : ''}`);
    btn.type = 'button';
    btn.appendChild(el('div', 'choice-card__icon', cat.icon));
    const info = el('div');
    const catLabel = t(`categories.${cat.id}.label`, null, cat.label);
    const catBadge = t(`categories.${cat.id}.badge`, null, cat.badge);
    const catDesc = t(`categories.${cat.id}.description`, null, cat.description);
    info.appendChild(el('div', 'choice-card__title', `${catLabel} (${catBadge})`));
    info.appendChild(el('div', 'choice-card__desc', catDesc));
    btn.appendChild(info);
    btn.addEventListener('click', () => {
      sound.playClick();
      store.setCategoryMode(cat.id);
    });
    grid.appendChild(btn);
  });
  card.appendChild(grid);

  const navRow = el('div', 'btn-row');
  navRow.style.marginTop = '16px';
  const backBtn = el('button', 'btn btn--cream', t('group.backPlayers'));
  backBtn.addEventListener('click', () => {
    sound.playClick();
    store.goTo(SCREENS.PLAYER_SETUP);
  });

  const startBtn = el('button', 'btn btn--primary', t('group.startInvestigation'));
  startBtn.addEventListener('click', () => {
    const check = validateDraftPlayers(state.draftPlayers);
    if (!check.valid) {
      store.goTo(SCREENS.PLAYER_SETUP);
      return;
    }
    sound.playBells();
    store.startGroupGame(check.players);
  });

  navRow.append(backBtn, startBtn);
  card.appendChild(navRow);
  screen.appendChild(card);
  return screen;
}

function renderRoundIntro(state) {
  const round = store.getCurrentRound();
  if (!round) return renderLanding(state);

  const screen = el('section', 'screen');
  const card = el('div', 'card question-card');

  const tagRow = el('div', 'question-badge-row');
  tagRow.appendChild(el('span', 'dossier-tag', t('group.roundBadge', { current: round.number, total: state.rounds.length })));
  tagRow.appendChild(el('span', 'dossier-tag dossier-tag--gold', t(`roundLabels.${round.label}`, null, round.label)));
  card.appendChild(tagRow);

  if (round.type === 'vote' && round.question) {
    const isPositive = round.question.direction === 'positive';
    card.appendChild(
      makeSantaStage(
        isPositive ? 'happy' : 'dossier',
        isPositive
          ? t('group.wholesomeSpeech')
          : t('group.readAloudSpeech'),
        'sm'
      )
    );
    const gqText = t(`groupQuestions.${round.question.id}`, null, round.question.text);
    card.appendChild(el('h1', 'question-text', gqText));

    const stack = el('div', 'btn-stack');
    stack.style.width = '100%';

    const startVoteBtn = el('button', 'btn btn--primary', t('group.startSecretVoting'));
    startVoteBtn.addEventListener('click', () => {
      sound.playPaper();
      store.beginCurrentRound();
    });

    const skipBtn = el('button', 'btn btn--ink-ghost btn--sm', t('group.skipQuestion'));
    skipBtn.addEventListener('click', () => {
      sound.playClick();
      store.skipCurrentQuestion();
      showToast(t('group.swappedToast'));
    });

    stack.append(startVoteBtn, skipBtn);
    card.appendChild(stack);
  } else if (round.type === 'mystery_gift') {
    card.appendChild(
      makeSantaStage('happy', t('group.giftSpeech'), 'sm')
    );
    card.appendChild(el('h1', 'question-text', t('group.giftTitle')));
    card.appendChild(el('p', 'text-muted', t('group.giftSub')));
    const goBtn = el('button', 'btn btn--gold', t('group.unwrapBtn'));
    goBtn.addEventListener('click', () => {
      sound.playGift();
      store.beginCurrentRound();
    });
    card.appendChild(goBtn);
  } else if (round.type === 'betrayal') {
    card.appendChild(
      makeSantaStage('suspicious', t('group.betrayalSpeech'), 'sm')
    );
    card.appendChild(el('h1', 'question-text', t('group.betrayalTitle')));
    card.appendChild(el('p', 'text-muted', t('group.betrayalSub')));
    const goBtn = el('button', 'btn btn--burgundy', t('group.revealDealBtn'));
    goBtn.addEventListener('click', () => {
      sound.playBetrayal();
      store.beginCurrentRound();
    });
    card.appendChild(goBtn);
  } else if (round.type === 'defend') {
    card.appendChild(
      makeSantaStage('verdict', t('group.defendSpeech'), 'sm')
    );
    card.appendChild(el('h1', 'question-text', t('group.defendTitle')));
    card.appendChild(el('p', 'text-muted', t('group.defendSub')));
    const goBtn = el('button', 'btn btn--primary', t('group.callSuspectBtn'));
    goBtn.addEventListener('click', () => {
      sound.playStamp();
      store.beginCurrentRound();
    });
    card.appendChild(goBtn);
  }

  screen.appendChild(card);
  return screen;
}

function renderPassDevice(state) {
  const voter = state.players[state.currentVoterIndex];
  if (!voter) return renderLanding(state);

  const screen = el('section', 'screen');
  const card = el('div', 'card card--burgundy privacy-card');

  card.appendChild(
    el('div', 'dossier-tag dossier-tag--gold', t('group.secretBallot', { current: state.currentVoterIndex + 1, total: state.players.length }))
  );
  card.appendChild(makeAvatarBadge(voter.avatarId, 'xl'));
  card.appendChild(el('p', 'privacy-sub', t('group.passPhoneTo')));
  card.appendChild(el('h1', 'privacy-player-name', voter.name));
  card.appendChild(el('p', 'privacy-sub', t('group.noPeeking')));

  const readyBtn = el('button', 'btn btn--gold', t('group.readyBallotBtn'));
  readyBtn.addEventListener('click', () => {
    sound.playClick();
    store.goTo(SCREENS.SECRET_VOTING);
  });
  card.appendChild(readyBtn);

  screen.appendChild(card);
  return screen;
}

function renderSecretVoting(state) {
  const round = store.getCurrentRound();
  const voter = state.players[state.currentVoterIndex];
  if (!round || !voter || !round.question) return renderLanding(state);

  const screen = el('section', 'screen screen--top');
  const card = el('div', 'card card--compact');

  const header = el('div', 'voting-header');
  header.appendChild(el('div', 'voting-voter-chip', t('group.votingAs', { name: voter.name })));
  header.appendChild(el('h1', 'voting-question', t(`groupQuestions.${round.question.id}`, null, round.question.text)));
  card.appendChild(header);

  const grid = el('div', `vote-grid ${state.players.length > 4 ? 'vote-grid--many' : ''}`);
  grid.style.marginTop = '12px';

  let locked = false;

  state.players.forEach((candidate) => {
    const btn = el('button', 'vote-option');
    btn.type = 'button';
    btn.appendChild(makeAvatarBadge(candidate.avatarId));
    btn.appendChild(el('span', 'vote-option__name', candidate.name));
    if (candidate.id === voter.id) {
      btn.appendChild(el('span', 'vote-option__self', t('group.selfTag')));
    }

    btn.addEventListener('click', () => {
      if (locked) return;
      locked = true;
      sound.playClick();
      btn.classList.add('vote-option--locked');
      grid.querySelectorAll('button').forEach((b) => {
        b.disabled = true;
      });
      // Immediately hide ballot and advance
      scheduleTimer(() => {
        store.submitSecretVote(candidate.id);
      }, 140);
    });
    grid.appendChild(btn);
  });

  card.appendChild(grid);
  screen.appendChild(card);
  return screen;
}

function renderRevealCountdown() {
  const screen = el('section', 'screen');
  const card = el('div', 'card card--burgundy countdown-stage');

  card.appendChild(el('div', 'dossier-tag dossier-tag--gold', t('group.allVotesLocked')));
  const title = el('h1', 'title-display', t('group.everyoneReady'));
  title.style.fontSize = '1.8rem';
  card.appendChild(title);

  const numEl = el('div', 'countdown-num', '👀');
  card.appendChild(numEl);

  const hint = el('p', 'privacy-sub', t('group.revealHint'));
  card.appendChild(hint);

  const revealBtn = el('button', 'btn btn--gold', t('group.revealBtn'));
  revealBtn.addEventListener('click', () => {
    revealBtn.disabled = true;
    revealBtn.textContent = t('group.openingCase');
    const seq = ['3', '2', '1'];
    seq.forEach((digit, idx) => {
      scheduleTimer(() => {
        sound.playTick();
        numEl.classList.remove('anim-countdown');
        void numEl.offsetWidth;
        numEl.textContent = digit;
        numEl.classList.add('anim-countdown');
      }, idx * 650);
    });
    scheduleTimer(() => {
      sound.playStamp();
      store.goTo(SCREENS.ROUND_VERDICT);
    }, 2050);
  });

  card.appendChild(revealBtn);
  screen.appendChild(card);
  return screen;
}

function renderRoundVerdict(state) {
  const v = state.lastVerdict;
  if (!v) return renderLanding(state);

  const screen = el('section', 'screen screen--top');
  const card = el('div', 'card');
  const isPositive = v.question.direction === 'positive';

  const winnerWrap = el('div', 'verdict-winner');
  const stamp = el(
    'div',
    `rubber-stamp anim-stamp ${v.presentation.stampTone === 'pine' ? 'rubber-stamp--pine' : v.presentation.stampTone === 'gold' ? 'rubber-stamp--gold' : ''}`,
    v.presentation.stampText
  );
  winnerWrap.appendChild(stamp);

  // Winner avatars & names
  const avatarRow = el('div', 'question-badge-row');
  avatarRow.style.marginTop = '8px';
  v.presentation.winners.forEach((w) => {
    avatarRow.appendChild(makeAvatarBadge(w.avatarId, 'lg'));
  });
  winnerWrap.appendChild(avatarRow);

  const winnerNames = v.presentation.winners.map((w) => w.name).join(' & ');
  winnerWrap.appendChild(el('h1', 'verdict-winner__names', winnerNames || 'Everyone!'));
  winnerWrap.appendChild(
    el('p', 'text-muted', t('group.votesOfTotal', { max: v.tally.maxVotes, total: v.tally.totalVoters }))
  );
  card.appendChild(winnerWrap);

  // Santa reaction
  const santaBox = makeSantaStage(v.presentation.santaMood, v.presentation.reaction, 'sm');
  santaBox.style.margin = '12px 0';
  card.appendChild(santaBox);

  // Aggregate vote bars (no individual voters revealed!)
  const bars = el('div', 'verdict-bars');
  const sortedDeltas = [...v.deltas].sort((a, b) => b.votes - a.votes);
  sortedDeltas.forEach((d) => {
    const p = state.players.find((pl) => pl.id === d.playerId);
    if (!p) return;

    const row = el('div', 'vote-bar-row');
    const meta = el('div', 'vote-bar-meta');
    meta.appendChild(el('span', '', `${p.name} (${d.votes} ${d.votes === 1 ? t('group.voteSingular') : t('group.votePlural')})`));

    let deltaLabel = t('group.ptsZero');
    let deltaClass = 'vote-bar-delta';
    if (d.immunityUsed) {
      deltaLabel = t('group.immuneLabel');
      deltaClass += ' vote-bar-delta--shield';
    } else if (d.appliedDelta > 0) {
      deltaLabel = `+${d.appliedDelta} ${t('card.naughty')}`;
      deltaClass += ' vote-bar-delta--bad';
    } else if (d.appliedDelta < 0) {
      deltaLabel = `${d.appliedDelta} ${t('card.naughty')}`;
      deltaClass += ' vote-bar-delta--good';
    }
    meta.appendChild(el('span', deltaClass, deltaLabel));
    row.appendChild(meta);

    const track = el('div', 'vote-bar-track');
    const fill = el('div', `vote-bar-fill ${isPositive ? 'vote-bar-fill--good' : ''}`);
    track.appendChild(fill);
    row.appendChild(track);
    bars.appendChild(row);

    scheduleTimer(() => {
      const pct = Math.round((d.votes / Math.max(1, v.tally.totalVoters)) * 100);
      fill.style.width = `${pct}%`;
    }, 80);
  });
  card.appendChild(bars);

  const isLast = state.currentRoundIndex + 1 >= state.rounds.length;
  const contBtn = el(
    'button',
    'btn btn--primary',
    isLast ? t('group.finalAnalysisBtn') : t('group.nextRoundBtn')
  );
  contBtn.style.marginTop = '16px';
  contBtn.addEventListener('click', () => {
    sound.playClick();
    store.advanceToNextRound();
  });
  card.appendChild(contBtn);

  if (isPositive || v.tally.isUnanimous) {
    launchConfetti(22);
  }

  screen.appendChild(card);
  return screen;
}

function renderMysteryGift(state) {
  const mg = state.mysteryGiftState;
  if (!mg) return renderLanding(state);

  const player = state.players[mg.currentPlayerIndex];
  if (!player) return renderLanding(state);

  const screen = el('section', 'screen screen--top');
  const card = el('div', 'card');

  card.appendChild(
    el('div', 'dossier-tag dossier-tag--gold', t('group.mysteryGiftPlayer', { current: mg.currentPlayerIndex + 1, total: state.players.length }))
  );

  const head = el('div', 'verdict-winner');
  head.style.margin = '10px 0';
  head.appendChild(makeAvatarBadge(player.avatarId, 'lg'));
  head.appendChild(el('h1', 'title-display', t('group.pickPresent', { name: player.name })));
  card.appendChild(head);

  const existing = mg.outcomes[player.id];

  if (!existing) {
    const grid = el('div', 'gift-grid');
    const labels = [
      t('giftBoxes.0', null, 'Red Box'),
      t('giftBoxes.1', null, 'Gold Box'),
      t('giftBoxes.2', null, 'Pine Box'),
      t('giftBoxes.3', null, 'Ribbon Box'),
      t('giftBoxes.4', null, 'Sparkle Box'),
      t('giftBoxes.5', null, 'Secret Box'),
    ];
    const emojis = ['🎁', '🎀', '🎄', '📦', '✨', '🧦'];

    labels.forEach((lbl, idx) => {
      const btn = el('button', 'gift-box-btn');
      btn.type = 'button';
      btn.appendChild(el('span', 'gift-box-btn__emoji', emojis[idx]));
      btn.appendChild(el('span', 'gift-box-btn__label', lbl));
      btn.addEventListener('click', () => {
        btn.classList.add('anim-gift-wobble');
        sound.playGift();
        grid.querySelectorAll('button').forEach((b) => {
          b.disabled = true;
        });
        scheduleTimer(() => {
          store.openMysteryGift(idx);
        }, 420);
      });
      grid.appendChild(btn);
    });
    card.appendChild(grid);
  } else {
    const { gift } = existing;
    const rev = el('div', 'gift-reveal-card');
    rev.appendChild(el('div', '', gift.emoji));
    rev.firstChild.style.fontSize = '3.1rem';
    rev.appendChild(el('div', 'rubber-stamp anim-stamp rubber-stamp--gold', t(`gifts.${gift.id}.badge`, null, gift.badge)));
    rev.appendChild(el('h2', 'title-display', t(`gifts.${gift.id}.name`, null, gift.name)));
    rev.appendChild(el('p', 'text-muted', t(`gifts.${gift.id}.description`, null, gift.description)));
    card.appendChild(rev);

    const santaBox = makeSantaStage(gift.santaMood, null, 'sm');
    santaBox.style.marginTop = '10px';
    card.appendChild(santaBox);

    const isLastPlayer = mg.currentPlayerIndex + 1 >= state.players.length;
    const nextBtn = el(
      'button',
      'btn btn--primary',
      isLastPlayer ? t('group.nextRoundBtn') : t('group.nextPlayerBtn', { name: state.players[mg.currentPlayerIndex + 1].name })
    );
    nextBtn.style.marginTop = '14px';
    nextBtn.addEventListener('click', () => {
      sound.playClick();
      store.advanceMysteryGift();
    });
    card.appendChild(nextBtn);
  }

  screen.appendChild(card);
  return screen;
}

function renderBetrayal(state) {
  const bs = state.betrayalState;
  if (!bs) return renderLanding(state);

  const actor = state.players.find((p) => p.id === bs.actorId);
  if (!actor) return renderLanding(state);

  const screen = el('section', 'screen');

  if (bs.step === 'pass') {
    const card = el('div', 'card card--burgundy privacy-card');
    card.appendChild(el('div', 'dossier-tag dossier-tag--gold', t('group.classifiedOffer')));
    card.appendChild(makeAvatarBadge(actor.avatarId, 'xl'));
    card.appendChild(el('p', 'privacy-sub', t('group.passPrivatelyTo')));
    card.appendChild(el('h1', 'privacy-player-name', actor.name));
    card.appendChild(el('p', 'privacy-sub', t('group.santaDealHint')));

    const btn = el('button', 'btn btn--gold', t('group.openOfferBtn'));
    btn.addEventListener('click', () => {
      sound.playBetrayal();
      store.setBetrayalStep('offer');
    });
    card.appendChild(btn);
    screen.appendChild(card);
    return screen;
  }

  if (bs.step === 'offer') {
    const card = el('div', 'card');
    card.appendChild(el('div', 'dossier-tag', t('group.secretDealBadge')));
    card.appendChild(
      makeSantaStage(
        'suspicious',
        t('group.betrayOfferSpeech', { actor: actor.name }),
        'sm'
      )
    );

    const stack = el('div', 'btn-stack');
    stack.style.marginTop = '14px';

    const loyalBtn = el('button', 'btn btn--pine', t('group.stayLoyalBtn'));
    loyalBtn.addEventListener('click', () => {
      sound.playBells();
      store.resolveBetrayalStayLoyal();
    });

    const betrayBtn = el('button', 'btn btn--primary', t('group.betrayBtn'));
    betrayBtn.addEventListener('click', () => {
      sound.playBetrayal();
      store.setBetrayalStep('choose_target');
    });

    stack.append(loyalBtn, betrayBtn);
    card.appendChild(stack);
    screen.appendChild(card);
    return screen;
  }

  if (bs.step === 'choose_target') {
    const card = el('div', 'card');
    card.appendChild(el('div', 'dossier-tag', t('group.chooseVictimBadge')));
    const h1 = el('h1', 'title-display', t('group.whoTakesPoints'));
    h1.style.margin = '8px 0 12px';
    h1.style.fontSize = '1.45rem';
    card.appendChild(h1);

    const grid = el('div', 'vote-grid');
    state.players
      .filter((p) => p.id !== actor.id)
      .forEach((target) => {
        const btn = el('button', 'vote-option');
        btn.type = 'button';
        btn.appendChild(makeAvatarBadge(target.avatarId));
        btn.appendChild(el('span', 'vote-option__name', target.name));
        btn.addEventListener('click', () => {
          sound.playStamp();
          store.resolveBetrayalSacrifice(target.id);
        });
        grid.appendChild(btn);
      });
    card.appendChild(grid);

    const cancelBtn = el('button', 'btn btn--cream btn--sm', t('group.waitGoBack'));
    cancelBtn.style.marginTop = '12px';
    cancelBtn.addEventListener('click', () => {
      sound.playClick();
      store.setBetrayalStep('offer');
    });
    card.appendChild(cancelBtn);
    screen.appendChild(card);
    return screen;
  }

  // Public dramatic announcement
  const card = el('div', 'card card--burgundy privacy-card');
  const isBetrayal = bs.choice === 'betray';
  card.appendChild(
    el(
      'div',
      `rubber-stamp anim-stamp ${isBetrayal ? '' : 'rubber-stamp--pine'}`,
      isBetrayal ? t('group.betrayalConfirmed') : t('group.loyaltyConfirmed')
    )
  );
  card.appendChild(makeSantaStage(isBetrayal ? 'shocked' : 'happy', bs.resultText, 'sm'));
  if (bs.cappedNote) {
    card.appendChild(el('p', 'privacy-sub', bs.cappedNote));
  }

  const nextBtn = el('button', 'btn btn--gold', t('group.nextRoundBtn'));
  nextBtn.addEventListener('click', () => {
    sound.playClick();
    store.advanceToNextRound();
  });
  card.appendChild(nextBtn);
  screen.appendChild(card);
  return screen;
}

function renderDefendYourself(state) {
  const ds = state.defendState;
  if (!ds) return renderLanding(state);

  const player = state.players.find((p) => p.id === ds.playerId);
  if (!player) return renderLanding(state);

  const screen = el('section', 'screen');
  const card = el('div', 'card question-card');

  card.appendChild(el('div', 'dossier-tag', t('group.tribunalBadge')));
  card.appendChild(makeAvatarBadge(player.avatarId, 'lg'));
  card.appendChild(el('h1', 'title-display', t('group.defendYourselfTitle', { name: player.name })));
  card.appendChild(el('p', 'santa-speech', t('group.accusationPrefix', { text: ds.accusation })));

  if (ds.step === 'ready') {
    card.appendChild(el('p', 'text-muted', t('group.tenSecHint')));
    const startBtn = el('button', 'btn btn--primary', t('group.startTimerBtn'));
    startBtn.addEventListener('click', () => {
      sound.playTick();
      store.setDefendStep('speaking');
    });
    card.appendChild(startBtn);
  } else if (ds.step === 'speaking') {
    const ring = el('div', 'timer-ring', '10');
    card.appendChild(ring);
    card.appendChild(el('p', 'text-muted', t('group.talkFastHint')));

    let remaining = 10;
    const tick = () => {
      remaining -= 1;
      if (remaining > 0) {
        ring.textContent = String(remaining);
        if (remaining <= 3) ring.classList.add('timer-ring--urgent');
        sound.playTick();
        scheduleTimer(tick, 1000);
      } else {
        ring.textContent = '0';
        sound.playStamp();
        store.setDefendStep('vote');
      }
    };
    scheduleTimer(tick, 1000);

    const doneEarly = el('button', 'btn btn--cream btn--sm', t('group.doneSpeakingBtn'));
    doneEarly.addEventListener('click', () => {
      clearTimers();
      sound.playClick();
      store.setDefendStep('vote');
    });
    card.appendChild(doneEarly);
  } else if (ds.step === 'vote') {
    card.appendChild(el('p', 'text-muted', t('group.timesUpHint')));
    const row = el('div', 'btn-row');
    row.style.width = '100%';

    const forgiveBtn = el('button', 'btn btn--pine', t('group.forgivenBtn'));
    forgiveBtn.addEventListener('click', () => {
      sound.playBells();
      store.resolveDefendVerdict('forgiven');
    });

    const guiltyBtn = el('button', 'btn btn--primary', t('group.guiltyBtn'));
    guiltyBtn.addEventListener('click', () => {
      sound.playStamp();
      store.resolveDefendVerdict('guilty');
    });

    row.append(forgiveBtn, guiltyBtn);
    card.appendChild(row);
  } else {
    const isForgiven = ds.verdict === 'forgiven';
    card.appendChild(
      el(
        'div',
        `rubber-stamp anim-stamp ${isForgiven ? 'rubber-stamp--pine' : ''}`,
        isForgiven ? t('group.caseDismissed') : t('group.guiltyAsCharged')
      )
    );
    card.appendChild(makeSantaStage(isForgiven ? 'happy' : 'laughing', ds.reactionText, 'sm'));

    const nextBtn = el('button', 'btn btn--primary', t('group.finalRoundBtn'));
    nextBtn.addEventListener('click', () => {
      sound.playClick();
      store.advanceToNextRound();
    });
    card.appendChild(nextBtn);
  }

  screen.appendChild(card);
  return screen;
}

function renderFinalAnalysis() {
  const screen = el('section', 'screen');
  const card = el('div', 'card card--burgundy');

  card.appendChild(el('div', 'dossier-tag dossier-tag--gold', t('group.compilingBadge')));
  const h1 = el('h1', 'title-display', t('group.finalizingTitle'));
  h1.style.margin = '8px 0 12px';
  h1.style.fontSize = '1.6rem';
  card.appendChild(h1);

  card.appendChild(makeSantaStage('dossier', null, 'sm'));

  const log = el('div', 'analysis-log');
  log.style.marginTop = '12px';

  const lineEls = ANALYSIS_LINES.map((text, idx) => {
    const localized = t(`analysisLines.${idx}`, null, text);
    const line = el('div', 'analysis-line', `▸ ${localized}`);
    log.appendChild(line);
    return line;
  });
  card.appendChild(log);

  lineEls.forEach((node, idx) => {
    scheduleTimer(() => {
      node.classList.add('analysis-line--visible');
      sound.playTick();
    }, idx * 650);
  });

  scheduleTimer(() => {
    sound.playCelebrate();
    launchConfetti(36);
    store.goTo(SCREENS.GROUP_RESULTS);
  }, ANALYSIS_LINES.length * 650 + 500);

  const skipBtn = el('button', 'btn btn--ghost btn--sm', t('group.skipAnalysisBtn'));
  skipBtn.style.marginTop = '14px';
  skipBtn.addEventListener('click', () => {
    clearTimers();
    sound.playCelebrate();
    store.goTo(SCREENS.GROUP_RESULTS);
  });
  card.appendChild(skipBtn);

  screen.appendChild(card);
  return screen;
}

function renderGroupResults(state) {
  const report = state.finalReport;
  if (!report) return renderLanding(state);

  const screen = el('section', 'screen screen--top');
  const card = el('div', 'card');

  const header = el('div', 'report-header');
  header.appendChild(el('div', 'report-bureau', t('card.bureauYear', { year: EDITION_CONFIG.year })));
  header.appendChild(el('h1', 'report-title', t('card.officialReport')));
  card.appendChild(header);

  // Santa Group Roast
  const roast = el('div', 'roast-box');
  roast.style.margin = '14px 0';
  roast.appendChild(el('div', 'roast-box__label', t('card.santasRoast')));
  roast.appendChild(el('p', '', `"${resolveGroupRoast(report)}"`));
  card.appendChild(roast);

  // Rankings List
  const list = el('div', 'ranking-list');
  report.rankings.forEach((entry, idx) => {
    const item = el('div', `ranking-card ${idx === 0 ? 'ranking-card--top' : ''}`);
    const top = el('div', 'ranking-card__top');
    top.appendChild(el('span', `rank-medal ${entry.rank === 1 ? 'rank-medal--1' : ''}`, `#${entry.rank}`));
    top.appendChild(makeAvatarBadge(entry.player.avatarId));

    const info = el('div', 'ranking-card__info');
    info.appendChild(el('div', 'ranking-card__name', entry.player.name));
    const grpPTitle = t(`personalities.${entry.personality.title}`, null, entry.personality.title);
    info.appendChild(el('div', 'ranking-card__title', `${entry.personality.emoji} ${grpPTitle}`));
    top.appendChild(info);

    const scoreBox = el('div', 'ranking-card__score');
    scoreBox.appendChild(el('div', 'ranking-card__pct', `${entry.naughty}%`));
    scoreBox.appendChild(el('div', 'ranking-card__subpct', t('group.nicePct', { nice: entry.nice })));
    top.appendChild(scoreBox);

    item.appendChild(top);

    const meter = el('div', 'naughty-meter');
    const fill = el('div', 'naughty-meter__fill');
    fill.style.width = `${entry.naughty}%`;
    meter.appendChild(fill);
    item.appendChild(meter);

    const awardTitle = t(`awards.${entry.award.id}.title`, null, entry.award.title);
    const awardBlurb = resolveBlurb(entry);
    item.appendChild(el('div', 'award-pill', `${entry.award.emoji} ${awardTitle}`));
    item.appendChild(el('p', 'ranking-card__blurb', awardBlurb));

    list.appendChild(item);
  });
  card.appendChild(list);

  // Warm Christmas Closing
  const closing = el('p', 'hand-note text-center', resolveClosingMessage(report));
  closing.style.margin = '16px 0';
  card.appendChild(closing);

  // Action Buttons
  const actions = el('div', 'btn-stack');

  const dlBtn = el('button', 'btn btn--primary', t('final.downloadStory'));
  dlBtn.addEventListener('click', async () => {
    sound.playClick();
    dlBtn.disabled = true;
    dlBtn.textContent = t('final.renderingStory');
    try {
      const canvas = await renderGroupStoryCard(report);
      downloadCanvasPng(canvas, 'exposed-christmas-2026-group.png');
    } finally {
      dlBtn.disabled = false;
      dlBtn.textContent = t('final.downloadStory');
    }
  });

  const shareBtn = el('button', 'btn btn--gold', t('group.sharePreviewBtn'));
  shareBtn.addEventListener('click', () => {
    sound.playClick();
    store.openShareScreen({ type: 'group' });
  });

  const certBtn = el('button', 'btn btn--pine', t('group.viewCertsBtn'));
  certBtn.addEventListener('click', () => {
    sound.playPaper();
    store.openIndividualCertificate(report.rankings[0].player.id);
  });

  const row = el('div', 'btn-row');
  const replayBtn = el('button', 'btn btn--cream btn--sm', t('final.playAgain'));
  replayBtn.addEventListener('click', () => {
    sound.playClick();
    store.replayWithSamePlayers();
  });
  const newGrpBtn = el('button', 'btn btn--cream btn--sm', t('group.newGroupBtn'));
  newGrpBtn.addEventListener('click', () => {
    sound.playClick();
    store.startNewGroup();
  });
  row.append(replayBtn, newGrpBtn);

  const homeBtn = el('button', 'btn btn--ink-ghost btn--sm', t('solo.returnHomeBtn'));
  homeBtn.addEventListener('click', () => {
    sound.playClick();
    store.resetToHome({ clearStorage: true });
  });

  actions.append(dlBtn, shareBtn, certBtn, row, homeBtn);
  card.appendChild(actions);

  screen.appendChild(card);
  return screen;
}

function renderIndividualCert(state) {
  const report = state.finalReport;
  if (!report) return renderLanding(state);

  const selectedEntry =
    report.rankings.find((r) => r.player.id === state.selectedCertPlayerId) || report.rankings[0];

  const screen = el('section', 'screen screen--top');
  const card = el('div', 'card');

  card.appendChild(el('div', 'dossier-tag', t('cert.tag')));

  // Player Switcher Pills
  const tabs = el('div', 'question-badge-row');
  tabs.style.margin = '12px 0';
  report.rankings.forEach((entry) => {
    const active = entry.player.id === selectedEntry.player.id;
    const btn = el(
      'button',
      `btn btn--sm ${active ? 'btn--burgundy' : 'btn--cream'}`,
      entry.player.name
    );
    btn.style.width = 'auto';
    btn.addEventListener('click', () => {
      sound.playClick();
      store.openIndividualCertificate(entry.player.id);
    });
    tabs.appendChild(btn);
  });
  card.appendChild(tabs);

  // Dossier Card Preview
  const dossier = el('div', 'cert-dossier');
  const top = el('div', 'verdict-winner');
  top.appendChild(makeAvatarBadge(selectedEntry.player.avatarId, 'xl'));
  top.appendChild(el('h1', 'title-display', selectedEntry.player.name));
  const certAwardTitle = t(`awards.${selectedEntry.award.id}.title`, null, selectedEntry.award.title);
  top.appendChild(el('div', 'award-pill', `${selectedEntry.award.emoji} ${certAwardTitle}`));
  top.appendChild(
    el(
      'div',
      'rubber-stamp anim-stamp',
      t('cert.naughtyNice', { naughty: selectedEntry.naughty, nice: selectedEntry.nice })
    )
  );
  dossier.appendChild(top);

  const certPTitle = t(
    `personalities.${selectedEntry.personality.title}`,
    null,
    selectedEntry.personality.title
  );
  const certReward = t(
    `rewards.${selectedEntry.personality.reward}`,
    null,
    selectedEntry.personality.reward
  );
  dossier.appendChild(
    el('p', 'text-center title-display', `${selectedEntry.personality.emoji} ${certPTitle}`)
  );
  dossier.appendChild(el('p', 'text-center text-muted', `"${resolveBlurb(selectedEntry)}"`));
  dossier.appendChild(
    el('p', 'text-center hand-note', t('cert.reward', { reward: certReward }))
  );
  card.appendChild(dossier);

  const actions = el('div', 'btn-stack');
  actions.style.marginTop = '14px';

  const dlBtn = el('button', 'btn btn--primary', t('cert.downloadPng'));
  dlBtn.addEventListener('click', async () => {
    sound.playClick();
    const canvas = await renderIndividualCertificate(selectedEntry);
    downloadCanvasPng(canvas, `exposed-certificate-${selectedEntry.player.name.toLowerCase().replace(/\s+/g, '-')}.png`);
  });

  const shareBtn = el('button', 'btn btn--gold', t('cert.shareCert'));
  shareBtn.addEventListener('click', () => {
    sound.playClick();
    store.openShareScreen({ type: 'individual', playerId: selectedEntry.player.id });
  });

  const challengeBtn = el('button', 'btn btn--cream btn--sm', t('cert.copyChallenge'));
  challengeBtn.addEventListener('click', () => {
    sound.playClick();
    const link = buildChallengeUrl(selectedEntry.player.name, selectedEntry.naughty);
    copyToClipboard(link, t('cert.challengeCopied'));
  });

  const backBtn = el('button', 'btn btn--ink-ghost btn--sm', t('cert.backToReport'));
  backBtn.addEventListener('click', () => {
    sound.playClick();
    store.goTo(SCREENS.GROUP_RESULTS);
  });

  actions.append(dlBtn, shareBtn, challengeBtn, backBtn);
  card.appendChild(actions);

  screen.appendChild(card);
  return screen;
}

function renderShareResults(state) {
  const ctx = state.shareContext || { type: 'group' };
  const screen = el('section', 'screen screen--top');
  const card = el('div', 'card');

  card.appendChild(el('div', 'dossier-tag dossier-tag--gold', t('share.tag')));
  const h1 = el('h1', 'title-display', t('share.title'));
  h1.style.margin = '8px 0 12px';
  h1.style.fontSize = '1.55rem';
  card.appendChild(h1);

  const previewWrap = el('div', 'share-preview-wrap');
  const previewImg = el('img', 'share-preview-img');
  previewImg.alt = 'Shareable EXPOSED Christmas result card preview';
  const loadingMsg = el('p', '', t('share.generating'));
  loadingMsg.style.color = '#FFF4DC';
  previewWrap.appendChild(loadingMsg);
  card.appendChild(previewWrap);

  let renderedCanvas = null;
  let filename = 'exposed-christmas-2026.png';
  let shareUrl = EDITION_CONFIG.websiteUrl;
  let caption = `${EDITION_CONFIG.shareText.groupCaption} ${EDITION_CONFIG.websiteUrl}`;

  (async () => {
    try {
      if (ctx.type === 'group' && state.finalReport) {
        renderedCanvas = await renderGroupStoryCard(state.finalReport);
        filename = 'exposed-christmas-2026-group.png';
      } else if (ctx.type === 'individual' && state.finalReport) {
        const entry =
          state.finalReport.rankings.find((r) => r.player.id === ctx.playerId) ||
          state.finalReport.rankings[0];
        renderedCanvas = await renderIndividualCertificate(entry);
        filename = `exposed-cert-${entry.player.name.toLowerCase().replace(/\s+/g, '-')}.png`;
        shareUrl = buildChallengeUrl(entry.player.name, entry.naughty);
        const indAwardTitle = t(`awards.${entry.award.id}.title`, null, entry.award.title);
        caption = t('share.indCaption', {
          name: entry.player.name,
          naughty: entry.naughty,
          award: indAwardTitle,
          url: shareUrl,
        });
      } else if (ctx.type === 'solo' && state.solo) {
        const res = computeSoloResults(state.solo);
        renderedCanvas = await renderSoloChallengeCard(res);
        filename = 'exposed-christmas-2026-solo.png';
        shareUrl = buildChallengeUrl(res.playerName, res.naughty);
        caption = `${EDITION_CONFIG.shareText.soloCaption} ${shareUrl}`;
      }

      if (renderedCanvas) {
        previewImg.src = renderedCanvas.toDataURL('image/png');
        previewWrap.innerHTML = '';
        previewWrap.appendChild(previewImg);
      }
    } catch {
      loadingMsg.textContent = t('share.renderError');
    }
  })();

  const actions = el('div', 'btn-stack');
  actions.style.marginTop = '14px';

  const dlBtn = el('button', 'btn btn--primary', t('share.downloadPng'));
  dlBtn.addEventListener('click', () => {
    if (!renderedCanvas) return;
    sound.playClick();
    downloadCanvasPng(renderedCanvas, filename);
  });

  const nativeBtn = el('button', 'btn btn--gold', t('share.shareImage'));
  nativeBtn.addEventListener('click', () => {
    if (!renderedCanvas) return;
    sound.playClick();
    shareCanvasFile(renderedCanvas, {
      filename,
      title: 'EXPOSED. Christmas Edition 2026',
      text: caption,
      url: shareUrl,
    });
  });

  const waBtn = el('button', 'btn btn--pine', t('share.shareWhatsapp'));
  waBtn.addEventListener('click', () => {
    sound.playClick();
    shareViaWhatsApp(caption, '');
  });

  const row = el('div', 'btn-row');
  const copyLinkBtn = el('button', 'btn btn--cream btn--sm', t('share.copyLink'));
  copyLinkBtn.addEventListener('click', () => {
    sound.playClick();
    copyToClipboard(shareUrl, t('share.linkCopied'));
  });
  const copyCapBtn = el('button', 'btn btn--cream btn--sm', t('share.copyCaption'));
  copyCapBtn.addEventListener('click', () => {
    sound.playClick();
    copyToClipboard(caption, t('share.captionCopied'));
  });
  row.append(copyLinkBtn, copyCapBtn);

  const backBtn = el('button', 'btn btn--ink-ghost btn--sm', t('share.backToResults'));
  backBtn.addEventListener('click', () => {
    sound.playClick();
    store.goTo(ctx.type === 'solo' ? SCREENS.SOLO_RESULTS : SCREENS.GROUP_RESULTS);
  });

  actions.append(dlBtn, nativeBtn, waBtn, row, backBtn);
  card.appendChild(actions);

  screen.appendChild(card);
  return screen;
}

/* ==========================================================================
   Solo Mode Screens ("Dear Santa, I Can Explain.")
   ========================================================================== */

function renderSoloInvestigation(state) {
  const solo = state.solo;
  if (!solo) return renderLanding(state);

  const question = solo.questions[solo.currentIndex];
  if (!question) {
    store.goTo(SCREENS.SOLO_RESULTS);
    return el('section', 'screen');
  }

  const screen = el('section', 'screen screen--top');
  const card = el('div', 'card');

  card.appendChild(el('div', 'dossier-tag dossier-tag--gold', t('solo.title')));

  // Optional name input on Question 1 before answering
  if (solo.currentIndex === 0 && !solo.lastReaction) {
    const nameRow = el('div', 'player-row');
    nameRow.style.marginTop = '10px';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'player-input';
    nameInput.placeholder = t('solo.namePlaceholder');
    nameInput.value = solo.playerName === 'Suspect #1' ? '' : solo.playerName;
    nameInput.maxLength = 24;
    nameInput.setAttribute('aria-label', t('solo.nameAria'));
    nameInput.addEventListener('input', (e) => {
      solo.playerName = sanitizeDisplayName(e.target.value) || 'Suspect #1';
    });
    nameRow.appendChild(nameInput);
    card.appendChild(nameRow);
  }

  const mood = solo.lastReaction ? solo.lastReaction.mood : 'suspicious';
  let speech = '';
  if (solo.lastReaction) {
    speech =
      solo.lastReaction.questionId && solo.lastReaction.optionIndex !== undefined
        ? t(
            `soloQuestions.${solo.lastReaction.questionId}.options.${solo.lastReaction.optionIndex}.reaction`,
            null,
            solo.lastReaction.text
          )
        : solo.lastReaction.text;
  } else {
    speech = t('solo.questionPrompt', {
      current: solo.currentIndex + 1,
      total: solo.questions.length,
    });
  }

  const santaBox = makeSantaStage(mood, speech, 'sm');
  santaBox.style.margin = '12px 0';
  card.appendChild(santaBox);

  const qText = t(`soloQuestions.${question.id}.text`, null, question.text);
  const qTitle = el('h1', 'voting-question text-center', qText);
  qTitle.style.marginBottom = '12px';
  card.appendChild(qTitle);

  const optsWrap = el('div', 'solo-options');
  const letters = ['A', 'B', 'C', 'D'];
  const answered = solo.answers[solo.currentIndex];

  question.options.forEach((opt, idx) => {
    const isPicked = answered && answered.label === opt.label;
    const optLabel = t(`soloQuestions.${question.id}.options.${idx}.label`, null, opt.label);
    const btn = el('button', `solo-option-btn ${isPicked ? 'solo-option-btn--picked' : ''}`);
    btn.type = 'button';
    btn.disabled = Boolean(answered);
    btn.appendChild(el('span', 'solo-option-letter', letters[idx]));
    btn.appendChild(el('span', '', optLabel));
    btn.addEventListener('click', () => {
      sound.playClick();
      store.answerSoloQuestion(idx);
    });
    optsWrap.appendChild(btn);
  });
  card.appendChild(optsWrap);

  if (solo.lastReaction) {
    const isLast = solo.currentIndex + 1 >= solo.questions.length;
    const nextBtn = el(
      'button',
      'btn btn--primary',
      isLast ? t('solo.verdictBtn') : t('solo.nextQuestionBtn')
    );
    nextBtn.style.marginTop = '14px';
    nextBtn.addEventListener('click', () => {
      sound.playPaper();
      store.nextSoloStep();
    });
    card.appendChild(nextBtn);
  }

  screen.appendChild(card);
  return screen;
}

function renderSoloResults(state) {
  const solo = state.solo;
  if (!solo) return renderLanding(state);

  const res = computeSoloResults(solo);
  const screen = el('section', 'screen screen--top');
  const card = el('div', 'card');

  const header = el('div', 'report-header');
  header.appendChild(el('div', 'report-bureau', t('solo.reportBureau')));
  header.appendChild(el('h1', 'report-title', t('solo.reportTitle', { name: res.playerName })));
  card.appendChild(header);

  // Challenge comparison banner if opened from a friend's challenge URL
  if (state.challenge) {
    const diff = res.naughty - state.challenge.score;
    const msg =
      diff > 0
        ? `🚨 You beat ${state.challenge.challenger} (${state.challenge.score}%) by being ${diff}% naughtier!`
        : diff < 0
          ? `😇 You are ${Math.abs(diff)}% MORE innocent than ${state.challenge.challenger} (${state.challenge.score}%)!`
          : `🤝 Exact tie with ${state.challenge.challenger} at ${state.challenge.score}% Naughty!`;
    const cmp = el('div', 'challenge-banner', msg);
    cmp.style.marginTop = '12px';
    card.appendChild(cmp);
  }

  const scoreWrap = el('div', 'verdict-winner');
  scoreWrap.style.margin = '14px 0';
  scoreWrap.appendChild(
    el(
      'div',
      `rubber-stamp anim-stamp ${res.naughty <= 35 ? 'rubber-stamp--pine' : ''}`,
      t('solo.scoreStamp', { naughty: res.naughty, nice: res.nice })
    )
  );
  const pTitle = t(`personalities.${res.personality.title}`, null, res.personality.title);
  scoreWrap.appendChild(el('h2', 'title-display', `${res.personality.emoji} ${pTitle}`));
  scoreWrap.appendChild(el('p', 'hand-note', t('solo.rewardLabel', { reward: res.personality.reward })));
  card.appendChild(scoreWrap);

  const meter = el('div', 'naughty-meter');
  const fill = el('div', 'naughty-meter__fill');
  fill.style.width = `${res.naughty}%`;
  meter.appendChild(fill);
  card.appendChild(meter);

  const santaBox = makeSantaStage(
    res.appealOutcome === 'bribe' ? 'angry' : res.naughty >= 55 ? 'shocked' : 'happy',
    res.appealOutcome === 'bribe'
      ? t('solo.briberyDetected')
      : res.santaMessage,
    'sm'
  );
  santaBox.style.margin = '14px 0';
  card.appendChild(santaBox);

  // Criminal Record
  const dossier = el('div', 'cert-dossier');
  dossier.appendChild(el('div', 'dossier-tag', t('solo.criminalRecordTag')));
  const ul = el('ul', 'criminal-list');
  res.criminalRecord.forEach((crime) => {
    ul.appendChild(el('li', '', crime));
  });
  dossier.appendChild(ul);
  card.appendChild(dossier);

  // Optional 1-time Appeal / Bribe Santa twist
  if (!solo.appealUsed) {
    const appealBox = el('div', 'roast-box');
    appealBox.style.marginTop = '14px';
    appealBox.appendChild(el('div', 'roast-box__label', t('solo.appealLabel')));
    appealBox.appendChild(el('p', '', t('solo.appealPrompt')));
    const row = el('div', 'btn-row');
    row.style.marginTop = '10px';

    const honestBtn = el('button', 'btn btn--cream btn--sm', t('solo.apologizeBtn'));
    honestBtn.addEventListener('click', () => {
      sound.playBells();
      store.resolveSoloAppeal('honest');
      showToast(t('solo.apologizeToast'));
    });

    const bribeBtn = el('button', 'btn btn--gold btn--sm', t('solo.bribeBtn'));
    bribeBtn.addEventListener('click', () => {
      sound.playStamp();
      store.resolveSoloAppeal('bribe');
      showToast(t('solo.bribeToast'));
    });

    row.append(honestBtn, bribeBtn);
    appealBox.appendChild(row);
    card.appendChild(appealBox);
  }

  const actions = el('div', 'btn-stack');
  actions.style.marginTop = '16px';

  const dlBtn = el('button', 'btn btn--primary', t('solo.downloadCardBtn'));
  dlBtn.addEventListener('click', async () => {
    sound.playClick();
    const canvas = await renderSoloChallengeCard(res);
    downloadCanvasPng(canvas, 'exposed-christmas-2026-solo.png');
  });

  const shareBtn = el('button', 'btn btn--gold', t('solo.shareBtn'));
  shareBtn.addEventListener('click', () => {
    sound.playClick();
    store.openShareScreen({ type: 'solo' });
  });

  const linkBtn = el('button', 'btn btn--cream btn--sm', t('solo.copyLinkBtn'));
  linkBtn.addEventListener('click', () => {
    sound.playClick();
    copyToClipboard(buildChallengeUrl(res.playerName, res.naughty), t('solo.copyLinkToast'));
  });

  const row = el('div', 'btn-row');
  const retryBtn = el('button', 'btn btn--cream btn--sm', t('solo.retakeBtn'));
  retryBtn.addEventListener('click', () => {
    sound.playClick();
    store.startSoloGame(res.playerName);
  });
  const groupBtn = el('button', 'btn btn--pine btn--sm', t('solo.playGroupBtn'));
  groupBtn.addEventListener('click', () => {
    sound.playClick();
    store.goTo(SCREENS.PLAYER_SETUP);
  });
  row.append(retryBtn, groupBtn);

  const homeBtn = el('button', 'btn btn--ink-ghost btn--sm', t('solo.returnHomeBtn'));
  homeBtn.addEventListener('click', () => {
    sound.playClick();
    store.resetToHome({ clearStorage: true });
  });

  actions.append(dlBtn, shareBtn, linkBtn, row, homeBtn);
  card.appendChild(actions);

  screen.appendChild(card);
  return screen;
}

/* ==========================================================================
   Master Screen Dispatcher
   ========================================================================== */

export function renderCurrentScreen(state) {
  clearTimers();
  updateTopBar(state);

  const root = document.getElementById('screen-root');
  if (!root) return;

  let view;
  switch (state.screen) {
    case SCREENS.HOW_TO_PLAY:
      view = renderHowToPlay();
      break;
    case SCREENS.MODE_SELECT:
      view = renderModeSelect();
      break;
    case SCREENS.PLAYER_SETUP:
      view = renderPlayerSetup(state);
      break;
    case SCREENS.CATEGORY_SELECT:
      view = renderCategorySelect(state);
      break;
    case SCREENS.ROUND_INTRO:
      view = renderRoundIntro(state);
      break;
    case SCREENS.PASS_DEVICE:
      view = renderPassDevice(state);
      break;
    case SCREENS.SECRET_VOTING:
      view = renderSecretVoting(state);
      break;
    case SCREENS.REVEAL_COUNTDOWN:
      view = renderRevealCountdown();
      break;
    case SCREENS.ROUND_VERDICT:
      view = renderRoundVerdict(state);
      break;
    case SCREENS.MYSTERY_GIFT:
      view = renderMysteryGift(state);
      break;
    case SCREENS.BETRAYAL:
      view = renderBetrayal(state);
      break;
    case SCREENS.DEFEND_YOURSELF:
      view = renderDefendYourself(state);
      break;
    case SCREENS.FINAL_ANALYSIS:
      view = renderFinalAnalysis();
      break;
    case SCREENS.GROUP_RESULTS:
      view = renderGroupResults(state);
      break;
    case SCREENS.INDIVIDUAL_CERT:
      view = renderIndividualCert(state);
      break;
    case SCREENS.SHARE_RESULTS:
      view = renderShareResults(state);
      break;
    case SCREENS.SOLO_INVESTIGATION:
      view = renderSoloInvestigation(state);
      break;
    case SCREENS.SOLO_RESULTS:
      view = renderSoloResults(state);
      break;
    case SCREENS.LANDING:
    default:
      view = renderLanding(state);
      break;
  }

  root.innerHTML = '';
  root.appendChild(view);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export async function handleBrandHomeClick() {
  const state = store.getState();
  if (state.screen === SCREENS.LANDING) return;

  const isInProgress = [
    SCREENS.ROUND_INTRO,
    SCREENS.PASS_DEVICE,
    SCREENS.SECRET_VOTING,
    SCREENS.ROUND_VERDICT,
    SCREENS.MYSTERY_GIFT,
    SCREENS.BETRAYAL,
    SCREENS.DEFEND_YOURSELF,
    SCREENS.SOLO_INVESTIGATION,
  ].includes(state.screen);

  if (isInProgress) {
    const ok = await showConfirmDialog({
      title: t('dialog.homeConfirmTitle'),
      message: t('dialog.homeConfirmMsg'),
      confirmLabel: t('dialog.homeConfirmBtn'),
    });
    if (!ok) return;
  }
  sound.playClick();
  store.goTo(SCREENS.LANDING);
}
