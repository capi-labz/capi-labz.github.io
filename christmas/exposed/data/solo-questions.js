/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — 32 Solo Mode Questions
   Title: "Dear Santa, I Can Explain."
   Each question has 4 choices weighted 0–3.
   ========================================================================== */

export const SOLO_QUESTIONS = [
  {
    id: 'sq-01',
    text: 'When you text "I’m on my way", where are you actually?',
    options: [
      { label: 'Actually on the road', weight: 0, reaction: 'Wait, a punctual human? Rare specimen!', mood: 'happy', crime: null },
      { label: 'Putting on shoes', weight: 1, reaction: 'Acceptable bending of the truth.', mood: 'suspicious', crime: 'Mildly optimistic ETA estimates' },
      { label: 'Still in bed', weight: 2, reaction: 'Horizontal while claiming motion. Classic.', mood: 'laughing', crime: 'Texted "on my way" from under a blanket' },
      { label: 'Haven’t even showered yet', weight: 3, reaction: 'Criminal levels of optimism!', mood: 'shocked', crime: 'Claimed to be on the way before entering the bathroom' },
    ],
  },
  {
    id: 'sq-02',
    text: 'How much did ChatGPT contribute to your success in 2026?',
    options: [
      { label: 'Never used it once', weight: 0, reaction: 'Pure organic brainpower. Respect.', mood: 'happy', crime: null },
      { label: 'Only for quick explanations', weight: 1, reaction: 'Sure… "just explanations." Santa is watching.', mood: 'suspicious', crime: 'Used AI "just to understand the concept"' },
      { label: 'We are official business partners', weight: 2, reaction: 'At least you split the credit fairly!', mood: 'laughing', crime: 'Co-managed daily life with ChatGPT' },
      { label: 'ChatGPT deserves my degree', weight: 3, reaction: 'OpenAI should be invited to your graduation.', mood: 'shocked', crime: 'Outsourced entire brain to ChatGPT' },
    ],
  },
  {
    id: 'sq-03',
    text: 'Your friend sends a 4-minute voice note. What do you do?',
    options: [
      { label: 'Listen immediately & reply nicely', weight: 0, reaction: 'Angel behaviour. Nice List energy!', mood: 'happy', crime: null },
      { label: 'Play it on 2x speed', weight: 1, reaction: 'Efficient! Santa approves.', mood: 'happy', crime: 'Consumed friends’ emotional updates at 2x speed' },
      { label: 'Listen to 20 seconds and guess the rest', weight: 2, reaction: '"Haha that’s crazy" covers everything, right?', mood: 'suspicious', crime: 'Replied "damn that’s wild" without finishing voice notes' },
      { label: 'Leave it unread for 4 business days', weight: 3, reaction: 'Emotional negligence! Noted in the dossier.', mood: 'angry', crime: 'Ghosted 4-minute voice notes for multiple business days' },
    ],
  },
  {
    id: 'sq-04',
    text: 'How many browser tabs are open on your phone or laptop right now?',
    options: [
      { label: 'Under 5 — neat and tidy', weight: 0, reaction: 'Suspiciously organized. Good job!', mood: 'happy', crime: null },
      { label: 'Around 10–20 tabs', weight: 1, reaction: 'Normal modern chaos.', mood: 'suspicious', crime: 'Maintained a mild browser tab collection' },
      { label: 'Too many to read the titles', weight: 2, reaction: 'Your RAM is begging for Christmas mercy.', mood: 'laughing', crime: 'Tortured device RAM with 40+ open tabs' },
      { label: 'My mobile browser just shows ":D"', weight: 3, reaction: 'Over 100 tabs?! That’s a digital hoarding felony.', mood: 'shocked', crime: 'Unlocked the ":D" 100+ tab badge of shame' },
    ],
  },
  {
    id: 'sq-05',
    text: 'How is your "saving money in 2026" resolution going?',
    options: [
      { label: 'Actually saved consistently!', weight: 0, reaction: 'Teach the rest of us your magic.', mood: 'happy', crime: null },
      { label: 'Saved a bit, spent a bit', weight: 1, reaction: 'Balanced. Could be worse!', mood: 'happy', crime: 'Occasional impulse treats' },
      { label: 'Iced coffee & food delivery won', weight: 2, reaction: 'Your delivery rider knows you better than Santa does.', mood: 'laughing', crime: 'Funded the local café economy single-handedly' },
      { label: 'I refuse to open my banking app', weight: 3, reaction: 'If you don’t look at the balance, it isn’t real.', mood: 'shocked', crime: 'Practised financial avoidance therapy all year' },
    ],
  },
  {
    id: 'sq-06',
    text: 'Someone tells you a juicy secret and says "don’t tell anyone." You…',
    options: [
      { label: 'Take it to the grave', weight: 0, reaction: 'Certified vault. Nice List!', mood: 'happy', crime: null },
      { label: 'Only tell my one best friend', weight: 1, reaction: 'That’s literally how every leak starts.', mood: 'suspicious', crime: 'Shared confidential intel with "just one person"' },
      { label: 'Tell my best friend AND my sibling', weight: 2, reaction: 'Within an hour it’s basically a press release.', mood: 'laughing', crime: 'Operated an unauthorized gossip newsroom' },
      { label: 'Wait, it was supposed to be a secret?', weight: 3, reaction: 'North Pole intelligence cannot trust you.', mood: 'angry', crime: 'Zero secret-keeping clearance' },
    ],
  },
  {
    id: 'sq-07',
    text: 'What happens when your alarm rings at 6:30 AM?',
    options: [
      { label: 'Jump right out of bed', weight: 0, reaction: 'Are you even human?! Impressive.', mood: 'happy', crime: null },
      { label: 'Hit snooze once', weight: 1, reaction: 'Very reasonable five-minute negotiation.', mood: 'happy', crime: 'Negotiated with morning alarms' },
      { label: 'Snooze 6 times in a row', weight: 2, reaction: 'A whole morning concert nobody asked for.', mood: 'laughing', crime: 'Abused the snooze button six times daily' },
      { label: 'Turn it off in my sleep and wake up at 10', weight: 3, reaction: 'Subconscious sabotage! Classic.', mood: 'shocked', crime: 'Defeated alarms while still unconscious' },
    ],
  },
  {
    id: 'sq-08',
    text: 'How often did you cancel plans because you suddenly wanted to stay home?',
    options: [
      { label: 'Never — I always show up', weight: 0, reaction: 'Dependable legend!', mood: 'happy', crime: null },
      { label: 'Once or twice all year', weight: 1, reaction: 'Fair enough, everyone needs a recharge.', mood: 'happy', crime: 'Executed rare tactical plan cancellations' },
      { label: 'At least once a month', weight: 2, reaction: 'Your bed has stronger gravity than Earth.', mood: 'laughing', crime: 'Cancelled plans after already putting on pyjamas' },
      { label: 'My friends stop counting on me', weight: 3, reaction: 'Flake level: blizzard!', mood: 'disappointed', crime: 'Serial last-minute plan canceller' },
    ],
  },
  {
    id: 'sq-09',
    text: 'When you take a group photo, how many retakes do you demand?',
    options: [
      { label: 'One is totally fine', weight: 0, reaction: 'Low-maintenance icon!', mood: 'happy', crime: null },
      { label: 'Two or three just to be safe', weight: 1, reaction: 'Smart! Nobody likes blinking.', mood: 'happy', crime: 'Demanded backup group photos' },
      { label: 'At least 15 angles', weight: 2, reaction: 'Everyone’s smile is cramping up!', mood: 'laughing', crime: 'Held friends hostage for 15 photo retakes' },
      { label: 'Until only I look good in it', weight: 3, reaction: 'Cold-blooded curation!', mood: 'shocked', crime: 'Posted group photos where only they looked good' },
    ],
  },
  {
    id: 'sq-10',
    text: 'Have you ever blamed "bad internet" to escape an awkward call or class?',
    options: [
      { label: 'Never! Honest Wi-Fi always', weight: 0, reaction: 'Pure integrity!', mood: 'happy', crime: null },
      { label: 'Maybe once when desperate', weight: 1, reaction: 'We’ve all been there once.', mood: 'suspicious', crime: 'Faked a minor Wi-Fi glitch' },
      { label: 'A few times — works every time', weight: 2, reaction: '"Hello? Hello? You’re breaking up…"', mood: 'laughing', crime: 'Fabricated multiple router emergencies' },
      { label: 'I literally freeze my face on camera', weight: 3, reaction: 'Oscar-winning performance of a frozen screen!', mood: 'shocked', crime: 'Manually mimed a frozen video call' },
    ],
  },
  {
    id: 'sq-11',
    text: 'Your friend orders fries and you said you weren’t hungry. What happens next?',
    options: [
      { label: 'I don’t touch a single fry', weight: 0, reaction: 'Iron willpower!', mood: 'happy', crime: null },
      { label: 'Ask politely for one fry', weight: 1, reaction: 'Polite snack diplomacy.', mood: 'happy', crime: 'Sampled one politely requested fry' },
      { label: 'Take "just a few" (it’s 12 fries)', weight: 2, reaction: 'Classic fry taxation.', mood: 'laughing', crime: 'Imposed an unofficial fry tax on friends' },
      { label: 'Eat half the plate while denying hunger', weight: 3, reaction: 'Daylight robbery at the dinner table!', mood: 'angry', crime: 'Committed grand larceny of friends’ fries' },
    ],
  },
  {
    id: 'sq-12',
    text: 'How do you handle a 2-week deadline?',
    options: [
      { label: 'Finish 3 days early', weight: 0, reaction: 'Teach Santa your ways!', mood: 'happy', crime: null },
      { label: 'Steady progress every few days', weight: 1, reaction: 'Healthy adult behaviour.', mood: 'happy', crime: 'Mildly paced deadlines' },
      { label: 'Panic-start the night before', weight: 2, reaction: 'Diamonds are made under pressure, right?', mood: 'laughing', crime: 'Pulled reckless midnight deadline sprints' },
      { label: 'Submit at 11:59 PM with shaking hands', weight: 3, reaction: 'Living on the edge of academic extinction!', mood: 'shocked', crime: 'Submitted life work at 11:59:58 PM' },
    ],
  },
  {
    id: 'sq-13',
    text: 'When you see someone you barely know at the mall, what do you do?',
    options: [
      { label: 'Smile and say hi warmly', weight: 0, reaction: 'Certified friendly human!', mood: 'happy', crime: null },
      { label: 'Quick nod and keep walking', weight: 1, reaction: 'Polite and efficient.', mood: 'happy', crime: 'Used the polite hallway nod' },
      { label: 'Suddenly stare intensely at my phone', weight: 2, reaction: 'Reading your own home screen very seriously.', mood: 'laughing', crime: 'Faked urgent phone calls to dodge small talk' },
      { label: 'Duck behind a display rack like a spy', weight: 3, reaction: 'Full stealth mission over a 10-second hello!', mood: 'shocked', crime: 'Executed tactical mall evasion manoeuvres' },
    ],
  },
  {
    id: 'sq-14',
    text: 'How long does your "I’m going to sleep early tonight" promise last?',
    options: [
      { label: 'Asleep by 10:30 PM', weight: 0, reaction: 'Well-rested royalty!', mood: 'happy', crime: null },
      { label: 'Maybe 30 minutes of scrolling', weight: 1, reaction: 'Reasonable wind-down.', mood: 'happy', crime: 'Modest bedtime scrolling' },
      { label: 'Still watching Reels at 1:45 AM', weight: 2, reaction: '"Just one more video" x 45.', mood: 'laughing', crime: 'Broke bedtime promises for 2 AM Reels' },
      { label: 'I hear birds chirping before I sleep', weight: 3, reaction: 'Even Santa finishes his shift before you sleep!', mood: 'shocked', crime: 'Operated on vampire sleep schedules' },
    ],
  },
  {
    id: 'sq-15',
    text: 'Have you ever regifted a present someone gave you?',
    options: [
      { label: 'Never — I treasure every gift', weight: 0, reaction: 'Wholesome perfection!', mood: 'happy', crime: null },
      { label: 'Only once, and they loved it', weight: 1, reaction: 'Calling it "sustainable gifting."', mood: 'suspicious', crime: 'Practised strategic gift recycling' },
      { label: 'Yes, multiple times', weight: 2, reaction: 'Running a whole circular economy!', mood: 'laughing', crime: 'Operated an underground regifting ring' },
      { label: 'Yes, and I almost gave it back to the giver', weight: 3, reaction: 'That’s a North Pole felony!', mood: 'shocked', crime: 'Nearly regifted a present to its original buyer' },
    ],
  },
  {
    id: 'sq-16',
    text: 'What is your usual phone battery percentage when leaving home?',
    options: [
      { label: '90%–100% charged', weight: 0, reaction: 'Prepared and responsible!', mood: 'happy', crime: null },
      { label: 'Around 60%–80%', weight: 1, reaction: 'Solid safety margin.', mood: 'happy', crime: 'Occasionally skipped topping up to 100%' },
      { label: 'Under 30% — I like risk', weight: 2, reaction: 'Living dangerously!', mood: 'laughing', crime: 'Left home under 30% battery repeatedly' },
      { label: '9% and a dream', weight: 3, reaction: 'Borrowing everyone’s charger is not a personality trait!', mood: 'disappointed', crime: 'Chronically begged for chargers at 4% battery' },
    ],
  },
  {
    id: 'sq-17',
    text: 'When you accidentally like an old 2019 photo while stalking someone’s profile:',
    options: [
      { label: 'I don’t deep-stalk profiles', weight: 0, reaction: 'Sure you don’t… okay, Nice List!', mood: 'suspicious', crime: null },
      { label: 'Unlike immediately and pray', weight: 1, reaction: 'The notification still popped up, friend.', mood: 'laughing', crime: 'Performed emergency unlike-and-pray drills' },
      { label: 'Like 2 newer photos to look casual', weight: 2, reaction: 'Advanced cover-up tactics!', mood: 'suspicious', crime: 'Attempted a multi-like stalking cover-up' },
      { label: 'Block them and consider moving abroad', weight: 3, reaction: 'Dramatic witness protection energy!', mood: 'shocked', crime: 'Panicked after liking a 2019 profile photo' },
    ],
  },
  {
    id: 'sq-18',
    text: 'How honest are you when a friend asks "Does this outfit look good?"',
    options: [
      { label: 'Kind and genuinely honest', weight: 0, reaction: 'True best-friend energy!', mood: 'happy', crime: null },
      { label: 'Gently suggest a better option', weight: 1, reaction: 'Diplomatic fashion advisor.', mood: 'happy', crime: 'Delivered polite fashion interventions' },
      { label: 'Say "OMG love it" to avoid conflict', weight: 2, reaction: 'You let them walk out like that?!', mood: 'suspicious', crime: 'Approved questionable outfits to avoid awkwardness' },
      { label: 'Roast them mercilessly first, then help', weight: 3, reaction: 'Brutal honesty with zero filter!', mood: 'laughing', crime: 'Delivered unrequested comedy roasts on outfits' },
    ],
  },
  {
    id: 'sq-19',
    text: 'Your New Year’s "going to the gym" plan in 2026:',
    options: [
      { label: 'Actually stayed consistent!', weight: 0, reaction: 'Santa’s sleigh needs your strength!', mood: 'happy', crime: null },
      { label: 'Went for a few months', weight: 1, reaction: 'Respectable effort!', mood: 'happy', crime: 'Took an extended seasonal gym break' },
      { label: 'Paid membership, went twice', weight: 2, reaction: 'Your gym thanks you for the charity donation.', mood: 'laughing', crime: 'Donated monthly rent to an unvisited gym' },
      { label: 'Only lifted iced coffee cups', weight: 3, reaction: 'Arm day is arm day, I guess?', mood: 'laughing', crime: 'Counted lifting snacks as strength training' },
    ],
  },
  {
    id: 'sq-20',
    text: 'When you say "Let’s catch up soon!" to an old acquaintance:',
    options: [
      { label: 'Actually set a date & meet', weight: 0, reaction: 'Rare genuine follow-through!', mood: 'happy', crime: null },
      { label: 'Mean it, then get busy', weight: 1, reaction: 'Adult life strikes again.', mood: 'suspicious', crime: 'Postponed "catching up soon" for 9 months' },
      { label: 'Purely polite goodbye noise', weight: 2, reaction: 'We both know nobody is scheduling that coffee.', mood: 'laughing', crime: 'Issued fake "let’s catch up soon" promises' },
      { label: 'Hope we don’t meet again until 2029', weight: 3, reaction: 'Cold! Effective, but cold.', mood: 'shocked', crime: 'Used "let’s catch up" as a 3-year farewell' },
    ],
  },
  {
    id: 'sq-21',
    text: 'How do you behave when the food arrives at a restaurant?',
    options: [
      { label: 'Dig in immediately', weight: 0, reaction: 'Respecting hot food! Nice List.', mood: 'happy', crime: null },
      { label: 'One quick photo, then eat', weight: 1, reaction: 'Fair and fast!', mood: 'happy', crime: 'Snapped quick pre-meal food portraits' },
      { label: 'Rearrange the whole table for a photoshoot', weight: 2, reaction: 'Your friends are starving while you adjust napkins.', mood: 'laughing', crime: 'Delayed dinner for aesthetic table styling' },
      { label: 'Film a slow-mo cheese pull while everyone glares', weight: 3, reaction: 'Food influencer behaviour detected!', mood: 'disappointed', crime: 'Forced friends to wait for slow-mo food Reels' },
    ],
  },
  {
    id: 'sq-22',
    text: 'Have you ever read a message from notifications so they don’t see blue ticks?',
    options: [
      { label: 'Never — I open and reply', weight: 0, reaction: 'Transparent and brave!', mood: 'happy', crime: null },
      { label: 'Only when I’m genuinely busy', weight: 1, reaction: 'Acceptable stealth reading.', mood: 'suspicious', crime: 'Peeked at notifications while busy' },
      { label: 'Every single day', weight: 2, reaction: 'Master of notification-bar espionage!', mood: 'laughing', crime: 'Practised daily blue-tick evasion' },
      { label: 'Turned off read receipts in 2021 and never looked back', weight: 3, reaction: 'Full ghost-mode operative!', mood: 'shocked', crime: 'Operated permanently in Stealth Ghost Mode' },
    ],
  },
  {
    id: 'sq-23',
    text: 'When you owe a friend Rs. 500 from splitting a bill:',
    options: [
      { label: 'Transfer it before leaving the table', weight: 0, reaction: 'Elite friend! Santa loves you.', mood: 'happy', crime: null },
      { label: 'Send it that same night', weight: 1, reaction: 'Prompt and trustworthy!', mood: 'happy', crime: 'Minor same-day bill settlement delay' },
      { label: 'Need 2 gentle reminders', weight: 2, reaction: 'Your friend hates having to ask, you know.', mood: 'suspicious', crime: 'Required multiple reminders to settle split bills' },
      { label: 'Wait until they forget about it', weight: 3, reaction: 'Financial criminal! Coal for you!', mood: 'angry', crime: 'Waited out split-bill debts until forgotten' },
    ],
  },
  {
    id: 'sq-24',
    text: 'How do you react when someone spoils a movie or show?',
    options: [
      { label: 'Stay chill — no big deal', weight: 0, reaction: 'Zen master!', mood: 'happy', crime: null },
      { label: 'Mildly annoyed for 5 minutes', weight: 1, reaction: 'Totally fair.', mood: 'happy', crime: 'Gave a brief side-eye over spoilers' },
      { label: 'Dramatic betrayal speech', weight: 2, reaction: 'Honestly, spoilers deserve a speech.', mood: 'laughing', crime: 'Delivered courtroom speeches over TV spoilers' },
      { label: 'Revenge-spoil their favourite show back', weight: 3, reaction: 'Ruthless retaliation!', mood: 'shocked', crime: 'Committed premeditated revenge spoilers' },
    ],
  },
  {
    id: 'sq-25',
    text: 'What’s your real contribution in most group chats?',
    options: [
      { label: 'Actually organize plans & check on people', weight: 0, reaction: 'MVP of the squad!', mood: 'happy', crime: null },
      { label: 'Send good memes & helpful replies', weight: 1, reaction: 'Quality contributor!', mood: 'happy', crime: 'Maintained meme quota in group chats' },
      { label: 'Only react with 😂 and vanish', weight: 2, reaction: 'Minimum viable friendship energy.', mood: 'laughing', crime: 'Contributed solely via emoji reactions' },
      { label: 'Start drama, mute chat, leave', weight: 3, reaction: 'Pure chaotic evil!', mood: 'angry', crime: 'Dropped chaos in group chats and muted notifications' },
    ],
  },
  {
    id: 'sq-26',
    text: 'When you buy Christmas gifts, when do you actually shop?',
    options: [
      { label: 'Early December, wrapped neatly', weight: 0, reaction: 'Even my elves aren’t that organized!', mood: 'happy', crime: null },
      { label: 'A week before Christmas', weight: 1, reaction: 'Respectable timing!', mood: 'happy', crime: 'Mid-December holiday shopping' },
      { label: 'December 24th panic run', weight: 2, reaction: 'Adrenaline-powered gift wrapping!', mood: 'laughing', crime: 'Conducted Christmas Eve panic shopping raids' },
      { label: '"My presence is your present"', weight: 3, reaction: 'Bold! Cheap, but bold.', mood: 'disappointed', crime: 'Tried to pass off presence as a Christmas present' },
    ],
  },
  {
    id: 'sq-27',
    text: 'How often do you tell yourself "I deserve a little treat" per week?',
    options: [
      { label: 'Only on special occasions', weight: 0, reaction: 'Unreal self-control!', mood: 'happy', crime: null },
      { label: 'Once a week on Fridays', weight: 1, reaction: 'Well-earned treat!', mood: 'happy', crime: 'Scheduled weekly Friday treats' },
      { label: 'Every time I finish one email', weight: 2, reaction: 'Sent one email → bought cake. Valid.', mood: 'laughing', crime: 'Rewarded basic adulting with daily treats' },
      { label: 'Waking up alive counts as a treat', weight: 3, reaction: 'Your wallet is sobbing softly.', mood: 'laughing', crime: 'Declared every waking hour a "little treat" emergency' },
    ],
  },
  {
    id: 'sq-28',
    text: 'If you find a funny screenshot of a friend, what do you do?',
    options: [
      { label: 'Delete it out of respect', weight: 0, reaction: 'Too pure for this world!', mood: 'happy', crime: null },
      { label: 'Send it only to them to laugh', weight: 1, reaction: 'Wholesome teasing!', mood: 'happy', crime: 'Sent lighthearted private roasts' },
      { label: 'Save it for their birthday post', weight: 2, reaction: 'Long-term comedy planning!', mood: 'laughing', crime: 'Stockpiled embarrassing friend photos for birthdays' },
      { label: 'Turn it into a WhatsApp sticker immediately', weight: 3, reaction: 'Menace! Absolute WhatsApp sticker menace!', mood: 'shocked', crime: 'Weaponized friends’ faces into WhatsApp stickers' },
    ],
  },
  {
    id: 'sq-29',
    text: 'How do you act when your favourite song comes on in the car?',
    options: [
      { label: 'Quietly nod along', weight: 0, reaction: 'Calm passenger.', mood: 'happy', crime: null },
      { label: 'Sing the chorus happily', weight: 1, reaction: 'Good road-trip vibes!', mood: 'happy', crime: 'Unlicensed car-chorus singing' },
      { label: 'Full dramatic concert with wrong lyrics', weight: 2, reaction: 'Confident AND completely wrong lyrics!', mood: 'laughing', crime: 'Performed passionate concerts with invented lyrics' },
      { label: 'Hijack the AUX and replay it 4 times', weight: 3, reaction: 'AUX cord privileges revoked!', mood: 'angry', crime: 'Abused AUX privileges on road trips' },
    ],
  },
  {
    id: 'sq-30',
    text: 'When you say "Let me check my schedule", what are you actually checking?',
    options: [
      { label: 'My actual calendar', weight: 0, reaction: 'Look at this functioning adult!', mood: 'happy', crime: null },
      { label: 'My energy level for the week', weight: 1, reaction: 'Social battery management is real.', mood: 'happy', crime: 'Consulted imaginary social-battery calendars' },
      { label: 'Whether I feel like wearing real pants', weight: 2, reaction: 'Valid metric, honestly.', mood: 'laughing', crime: 'Rejected outings based on outfit effort' },
      { label: 'Looking for a believable excuse', weight: 3, reaction: 'Santa saw right through that!', mood: 'suspicious', crime: 'Stalled invitations while inventing excuses' },
    ],
  },
  {
    id: 'sq-31',
    text: 'How fast do you spill tea when you say "Okay don’t judge me…"?',
    options: [
      { label: 'I rarely have drama to spill', weight: 0, reaction: 'Peaceful life! Nice List.', mood: 'happy', crime: null },
      { label: 'Once in a while, minor stories', weight: 1, reaction: 'Light seasoning of drama.', mood: 'happy', crime: 'Shared occasional mild plot twists' },
      { label: 'Every single weekend', weight: 2, reaction: 'Your life is basically a weekly soap opera.', mood: 'laughing', crime: 'Generated weekly "don’t judge me" story arcs' },
      { label: 'My friends automatically sit down when I start talking', weight: 3, reaction: 'Certified chaos broadcaster!', mood: 'shocked', crime: 'Provided nonstop high-voltage drama in 2026' },
    ],
  },
  {
    id: 'sq-32',
    text: 'Honestly… do YOU think you belong on the Nice List this year?',
    options: [
      { label: 'Yes, 100% pure angel', weight: 0, reaction: 'Bold confidence! Let’s check the numbers…', mood: 'suspicious', crime: null },
      { label: 'Mostly nice with tiny slip-ups', weight: 1, reaction: 'Honest self-assessment!', mood: 'happy', crime: 'Admitted to "tiny" unspecified slip-ups' },
      { label: 'Probably borderline, please forgive me', weight: 2, reaction: 'At least you brought humility to the hearing.', mood: 'laughing', crime: 'Pleaded borderline innocence to Santa' },
      { label: 'Santa, just hand me the coal already', weight: 3, reaction: 'Respect for saving the Bureau some paperwork!', mood: 'verdict', crime: 'Confessed directly to North Pole investigators' },
    ],
  },
];
