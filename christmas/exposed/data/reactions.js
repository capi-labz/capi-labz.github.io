/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Santa Reactions & Comedy Copy
   ========================================================================== */

export const SPECIAL_VERDICT_REACTIONS = {
  unanimousNegative: [
    "Even the jury didn't need a discussion. You even voted for yourself!",
    '100% unanimous — including your own vote. Self-awareness is a start, I suppose.',
    'Not a single friend defended you. Not even YOU defended you.',
  ],
  unanimousPositive: [
    'Unanimous love — and yes, you rightly voted for yourself too!',
    '100% of the room agrees. Santa is wiping naughty points off your file right now!',
  ],
  tieNegative: [
    'Partners in crime, apparently.',
    'A tie! Should I investigate both of you in the same interrogation room?',
    'Two suspects, one case file. Iconic teamwork.',
  ],
  tiePositive: [
    'A wholesome tie! Double Nice List energy in this room!',
    'Santa loves a tie when it’s good news. Both of you win!',
  ],
  equalSplit: [
    'This entire friend group needs supervision.',
    'Everyone got the exact same votes. Nobody here is innocent.',
    'A perfect split! Clearly all of you are equally suspicious.',
  ],
  repeatWinner: [
    'Should I investigate you separately? You’re collecting verdicts like stamps.',
    'Again?! At this rate I’ll just open a permanent branch office for you.',
    'Your friends really have your name on speed-dial tonight.',
  ],
};

export const BETRAYAL_COPY = {
  loyalReactions: [
    '{actor} refused Santa’s bribe! True loyalty earns -5 naughty points.',
    '{actor} chose friendship over points. Rudolph is genuinely impressed.',
  ],
  betrayReactions: [
    '{actor} sacrificed {target} for {amount} points. Some friendships apparently have a very affordable price.',
    'Cold-blooded! {actor} handed {amount} naughty points straight to {target} without blinking.',
    '{actor} sold out {target} for {amount} points. Christmas dinner is going to be awkward.',
  ],
  cappedNote: 'Points transferred were capped cleanly within the 0–100 North Pole scale.',
};

export const DEFEND_COPY = {
  forgiven: [
    'Case dismissed! {player} talked their way out of trouble (-10 naughty points).',
    'Smooth defense! The jury bought it — for now (-10 naughty points).',
  ],
  guilty: [
    'Objection overruled! That defense somehow made it worse (+5 naughty points).',
    'The jury was NOT convinced. Santa adds +5 naughty points for trying.',
  ],
};

export const ANALYSIS_LINES = [
  'Reviewing questionable decisions…',
  'Counting broken promises…',
  'Consulting Rudolph…',
  'Investigating suspicious behaviour…',
  'Contacting your mothers…',
  'Your mothers declined to comment.',
  'Finalizing the 2026 Naughty List…',
];

export const GROUP_ROASTS = {
  chaotic: [
    "I've been delivering presents for centuries, and somehow this is the most exhausting group I've encountered.",
    'I checked the list twice and honestly wish I hadn’t. This entire squad needs a holiday miracle.',
    'Coal stocks at the North Pole just hit an all-time high because of this table.',
  ],
  balanced: [
    'Half angels, half chaos — somehow this chaotic friendship actually works.',
    'A suspicious mix of wholesome loyalty and deeply questionable life choices. Merry Christmas anyway!',
    'Not quite arrest-worthy, not quite angelic. Santa will be watching closely in 2027.',
  ],
  wholesome: [
    'Wait… are you people actually nice to each other? Santa almost forgot what a healthy friend group looks like!',
    'Shockingly wholesome results. Still keeping one eye on {topNaughty}, though.',
  ],
};

export const WHOLESOME_CLOSINGS = [
  'Jokes aside — Merry Christmas 2026! Keep laughing, stay loud, and never lose this crew.',
  'From the North Pole & CAPI: Wishing your whole squad a hilarious, unforgettable Christmas 2026!',
];

export function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function formatTemplate(str, vars = {}) {
  return String(str).replace(/\{(\w+)\}/g, (_, key) => (key in vars ? String(vars[key]) : ''));
}
