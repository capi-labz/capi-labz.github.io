/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Centralized Edition Configuration
   Swap this config + data packs to launch New Year, Valentine's, Uni, Office,
   or Birthday editions on the same engine.
   ========================================================================== */

export const EDITION_CONFIG = {
  id: 'christmas-2026',
  productName: 'EXPOSED.',
  editionTitle: 'THE CHRISTMAS EDITION',
  year: 2026,
  tagline: 'Your friends know too much.',
  brandName: 'CAPI',
  brandPresents: 'CAPI PRESENTS',
  bureauTitle: 'NORTH POLE INVESTIGATION BUREAU',
  reportSubtitle: 'OFFICIAL FRIENDSHIP REPORT',
  websiteUrl: 'https://www.capilabz.com/christmas/',
  displayUrl: 'capilabz.com/christmas',
  logoPath: './assets/branding/capi-christmas-icon.png',

  players: {
    min: 3,
    max: 8,
    defaultSlots: 4,
    maxNameLength: 16,
  },

  categories: [
    {
      id: 'mixed',
      label: 'Mixed Chaos',
      badge: 'Recommended',
      icon: '🎄',
      description: 'The full experience: funny habits, Sri Lankan jokes, playful roasts & wholesome finale.',
    },
    {
      id: 'friendly',
      label: 'Friendly',
      badge: 'Safe',
      icon: '🦌',
      description: 'Family, office, and polite friend-group friendly. Zero harsh roasts, maximum laughs.',
    },
    {
      id: 'savage',
      label: 'Savage',
      badge: 'Spicy',
      icon: '🔥',
      description: 'Mischievous friend-group chaos. Only for squads that can handle the truth.',
    },
  ],

  /* Default 10-round structure (configurable for shorter/longer sessions) */
  rounds: [
    { number: 1, type: 'vote', slotCategory: 'funny', label: 'Warm-Up Case' },
    { number: 2, type: 'vote', slotCategory: 'everyday', label: 'Daily Habits' },
    { number: 3, type: 'vote', slotCategory: 'friendship', label: 'Friendship Files' },
    { number: 4, type: 'mystery_gift', slotCategory: 'gift', label: 'Mystery Gift' },
    { number: 5, type: 'vote', slotCategory: 'mode_spice', label: 'Deep Investigation' },
    { number: 6, type: 'vote', slotCategory: 'srilankan', label: 'Local Intelligence' },
    { number: 7, type: 'betrayal', slotCategory: 'betrayal', label: 'Santa’s Deal' },
    { number: 8, type: 'vote', slotCategory: 'funny', label: 'Plot Twist' },
    { number: 9, type: 'defend', slotCategory: 'defend', label: 'Defend Yourself' },
    { number: 10, type: 'vote', slotCategory: 'wholesome', label: 'Wholesome Finale' },
  ],

  scoring: {
    initialNaughty: 20,
    min: 0,
    max: 100,
    /* Exact vote ratio bands: (ratio = votesForPlayer / totalVoters) */
    bands: [
      { maxRatio: 0, points: 0 },
      { maxRatio: 0.25, points: 3 },
      { maxRatio: 0.5, points: 6 },
      { maxRatio: 0.75, points: 10 },
      { maxRatio: 0.999999, points: 12 },
      { maxRatio: 1, points: 15 },
    ],
    betrayalTransfer: 15,
    betrayalLoyaltyBonus: -5,
    defendForgivenDelta: -10,
    defendGuiltyDelta: 5,
  },

  personalityTitles: [
    { min: 0, max: 10, title: "God's Favourite Child", emoji: '😇', reward: 'Front-row seat on Santa’s sleigh' },
    { min: 11, max: 25, title: 'Certified Angel', emoji: '✨', reward: 'Premium Christmas cake & zero guilt' },
    { min: 26, max: 40, title: 'Suspiciously Innocent', emoji: '🕵️', reward: 'One gift — opened under supervision' },
    { min: 41, max: 55, title: 'Professionally Questionable', emoji: '🤨', reward: 'A pair of mismatched holiday socks' },
    { min: 56, max: 70, title: 'Walking Red Flag', emoji: '🚩', reward: 'A stern letter from Rudolph' },
    { min: 71, max: 85, title: "Santa's Biggest Disappointment", emoji: '📉', reward: 'Two lumps of artisanal North Pole coal' },
    { min: 86, max: 95, title: "North Pole's Most Wanted", emoji: '🚨', reward: 'An elf-monitored probation ankle bell' },
    { min: 96, max: 100, title: 'The Reason Santa Retired', emoji: '💀', reward: 'A bill for emotional damages' },
  ],

  solo: {
    title: 'Dear Santa, I Can Explain.',
    questionCount: 8,
    bribePenalty: 10,
  },

  shareText: {
    groupCaption: 'Santa just investigated our friend group and the results are brutal 🎅🚨 Try EXPOSED. Christmas Edition with your squad:',
    soloCaption: 'Santa just audited my 2026 behaviour 🎅📋 Beat my Naughty Score on EXPOSED. Christmas Edition:',
  },
};
