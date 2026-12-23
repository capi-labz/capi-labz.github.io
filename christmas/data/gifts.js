/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Mystery Gift Round Data
   Configurable weights so probabilities can be tuned easily.
   ========================================================================== */

export const MYSTERY_GIFTS = [
  {
    id: 'miracle',
    name: 'Christmas Miracle',
    emoji: '🌟',
    delta: -15,
    immunity: false,
    weight: 16,
    badge: '-15 NAUGHTY',
    santaMood: 'happy',
    description: 'Santa accidentally dropped your case file into the fireplace! Remove 15 naughty points.',
  },
  {
    id: 'coal',
    name: 'Coal Delivery',
    emoji: '🪨',
    delta: 10,
    immunity: false,
    weight: 18,
    badge: '+10 NAUGHTY',
    santaMood: 'laughing',
    description: 'Freshly mined North Pole coal, express delivered to your name. Add 10 naughty points.',
  },
  {
    id: 'forgiveness',
    name: "Santa's Forgiveness",
    emoji: '🕊️',
    delta: -10,
    immunity: false,
    weight: 16,
    badge: '-10 NAUGHTY',
    santaMood: 'happy',
    description: 'Santa is feeling generous today. Ten naughty points magically erased!',
  },
  {
    id: 'suspicious',
    name: 'Suspicious Package',
    emoji: '📦',
    delta: 15,
    immunity: false,
    weight: 14,
    badge: '+15 NAUGHTY',
    santaMood: 'shocked',
    description: 'It was ticking with old receipts and deleted screenshots. Add 15 naughty points!',
  },
  {
    id: 'golden_ticket',
    name: 'Golden Ticket',
    emoji: '🎫',
    delta: 0,
    immunity: true,
    weight: 14,
    badge: 'IMMUNITY SHIELD',
    santaMood: 'verdict',
    description: 'VIP North Pole pass! You are immune to naughty points in the next eligible negative voting round.',
  },
  {
    id: 'potato',
    name: 'One Potato',
    emoji: '🥔',
    delta: 0,
    immunity: false,
    weight: 10,
    badge: 'NO EFFECT',
    santaMood: 'suspicious',
    description: 'Just… one plain potato. Zero points changed. Honestly kind of iconic.',
  },
  {
    id: 'blessing',
    name: 'Secret Blessing',
    emoji: '🎀',
    delta: -5,
    immunity: false,
    weight: 12,
    badge: '-5 NAUGHTY',
    santaMood: 'happy',
    description: 'A quiet elf nudged your score down by 5 naughty points. Don’t tell Santa.',
  },
];

export function rollMysteryGift(rng = Math.random) {
  const totalWeight = MYSTERY_GIFTS.reduce((sum, g) => sum + g.weight, 0);
  let cursor = rng() * totalWeight;
  for (const gift of MYSTERY_GIFTS) {
    cursor -= gift.weight;
    if (cursor <= 0) return gift;
  }
  return MYSTERY_GIFTS[0];
}
