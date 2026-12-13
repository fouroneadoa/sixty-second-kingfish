// SIXTY-SECOND KINGFISH — the one law and every named thing in the harbour.
// THE LAW: a kingfish holds its full price for 60 seconds after the bite.
// A gold hook is lodged in its jaw and only works free at second 60.
// Every second you hold, the fish loses $7 and the line load climbs.
// CUT early: bank the fish at today's price, lose the hook forever.
// HOLD to 60: take fish + gold hook, pay the decay, risk the snap.

export const VIEW = { width: 1280, height: 800 };
export const FULL_PRICE_SECONDS = 60;
export const DECAY_PER_SECOND = 7;
export const GOLD_HOOK_VALUE = 128;
export const DAY_CASTS = 12;

// The cover fish, priced so every number on frame 0 adds up in public:
// cut now 212 · hold 9s: 212 - 63 decay + 128 hook = 277 · creel 418 + 277 = 695.
export const COVER_FISH = {
  species: 'Kingfish', name: 'THE HARBOUR KING', kg: 18.4,
  priceNow: 212, secondsLeft: 9, hookValue: GOLD_HOOK_VALUE,
  decayLeft: 63, holdTotal: 277, creelBefore: 418, dayTotalIfHold: 695,
};

export const SPECIES = [
  { name: 'Kingfish', kg: [9, 21], base: 212, colour: '#2e7f9e', note: 'gold hook in jaw' },
  { name: 'Coral Trout', kg: [2, 6], base: 74, colour: '#e4572e', note: 'reef edge' },
  { name: 'Silver Pomfret', kg: [1, 3], base: 46, colour: '#c9d6d2', note: 'market favourite' },
  { name: 'Yellowfin Tuna', kg: [7, 16], base: 158, colour: '#2456a6', note: 'runs deep' },
  { name: 'Mangrove Jack', kg: [2, 5], base: 61, colour: '#8c3b2e', note: 'snags lines' },
  { name: 'Spanish Mackerel', kg: [4, 11], base: 119, colour: '#3f8f7a', note: 'teeth like saws' },
  { name: 'Painted Sweetlip', kg: [1, 4], base: 38, colour: '#d98cb3', note: 'sells at noon' },
  { name: 'Giant Trevally', kg: [6, 18], base: 141, colour: '#5b7a8c', note: 'breaks weak leaders' },
];

export const SPOTS = [
  { name: 'Turquoise Channel', depth: '14 m', tide: 'flood', bonus: '+kingfish' },
  { name: 'Coral Mule Wreck', depth: '9 m', tide: 'slack', bonus: '+trout' },
  { name: 'Ice House Jetty', depth: '4 m', tide: 'ebb', bonus: '+pomfret' },
  { name: 'Mangrove Mouth', depth: '6 m', tide: 'flood', bonus: '+jack' },
];

export const BAITS = [
  { name: 'Live Sardine', cost: 6, note: 'kingfish cannot refuse' },
  { name: 'Cut Squid', cost: 4, note: 'steady, honest' },
  { name: 'Gold Spoon', cost: 18, note: 'flash in clear water' },
  { name: 'Prawn Cluster', cost: 9, note: 'pomfret magnet' },
];

export const BUYERS = [
  { name: 'Marta — Marta Fish Co.', pays: 'full price, cash in hand' },
  { name: 'Old Ben — Ice House', pays: '90%, never argues' },
  { name: 'Priya — Hotel Coral', pays: '115% for kingfish' },
  { name: 'The Net Mender', pays: 'trades gear for fish' },
];

export const BOATS = ['CORAL MULE', 'TEAL SISTERS', 'NOON BELL', 'SARDINE RUN'];
export const STALLS = ['MARTA FISH Co.', 'ICE HOUSE', 'NET MENDER', 'COCONUT & LIME', 'ROPE & TAR'];
export const HARBOUR = {
  wind: 'NE trade wind 11 kn', tide: 'flood tide +0.8 m', water: 'turquoise, sand visible',
  sun: 'midday sun, top-left', gulls: 'gulls over the channel',
};

// Shop: spend the day's money between casts. Every item changes the 60 seconds.
export const SHOP = [
  { name: 'Braided Leader 40 lb', cost: 45, effect: 'snap load +12%' },
  { name: 'Ice Box, Big', cost: 60, effect: 'decay $7 → $5 /s' },
  { name: 'Gold Spoon Lure', cost: 18, effect: 'next bite is a kingfish' },
  { name: 'Marta’s Promise', cost: 30, effect: 'buyer pays +10% today' },
  { name: 'New Gloves', cost: 22, effect: 'hands stop shaking' },
];

// The day log the screenshots show: caught, counted, priced — it must add up.
// 74 + 46 + 119 + 61 + 38 + 80 = 418 in the creel before the king.
export const DAY_LOG = [
  { time: '09:12', text: 'Coral Trout 4.1 kg', value: 74 },
  { time: '09:47', text: 'Silver Pomfret 2.2 kg', value: 46 },
  { time: '10:20', text: 'Spanish Mackerel 7.8 kg', value: 119 },
  { time: '10:58', text: 'Mangrove Jack 3.6 kg', value: 61 },
  { time: '11:31', text: 'Painted Sweetlip 2.9 kg', value: 38 },
  { time: '12:04', text: 'Giant Trevally 9.3 kg', value: 80 },
];
export const CREEL_BEFORE_KING = DAY_LOG.reduce((sum, row) => sum + row.value, 0); // 418
