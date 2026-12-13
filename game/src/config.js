// Dawnbell Lake — the lake's data: species, spots, baits and gear.
// Every name, colour and number here is original to this game.

export const VIEW = { width: 1280, height: 720, waterY: 438, dockX: 236, dockY: 452 };

// The day runs dawn -> noon -> dusk -> night. Each cast moves the clock on,
// and which fish are awake changes with the light.
export const TIMES = [
  { id: 'dawn', label: 'Dawn', clock: '06:10', sky: ['#2e4a7a', '#e8906f', '#f7c98b'], sun: '#ffd9a0', sunY: 330, water: ['#3d7ea6', '#173f5c'], glow: 0.55 },
  { id: 'noon', label: 'Noon', clock: '12:20', sky: ['#3f8fd2', '#8fd0ee', '#dff4f7'], sun: '#fff3c4', sunY: 110, water: ['#2f9db8', '#14506e'], glow: 0.15 },
  { id: 'dusk', label: 'Dusk', clock: '18:40', sky: ['#33255e', '#b84a6e', '#f59a5c'], sun: '#ffb37a', sunY: 392, water: ['#4a5f9e', '#1b2a52'], glow: 0.8 },
  { id: 'night', label: 'Night', clock: '22:05', sky: ['#060b26', '#12224d', '#1d3a63'], sun: '#e8eef7', sunY: 120, water: ['#1d4a6e', '#081c33'], glow: 1 },
];

// Three places to cast. Depth decides which fish can reach the bait,
// and the far spots ask for a stronger cast to land in them.
export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', key: '1', x0: 430, x1: 690, depth: 1, blurb: 'Warm, weedy, forgiving. Small fish, fast bites.' },
  { id: 'bell', name: 'Sunken Bell', key: '2', x0: 700, x1: 960, depth: 2, blurb: 'A drowned chapel bell. Trout circle it at dusk.' },
  { id: 'lantern', name: 'Lantern Deep', key: '3', x0: 970, x1: 1210, depth: 3, blurb: 'Cold and dark. Big, slow, valuable — if you can reach.' },
];

// Bait is a reading choice: worms are nibbled often, the glow grub is
// ignored by small fish and hunted by the deep ones.
export const BAITS = [
  { id: 'worm', name: 'Worm', key: 'Q', cost: 0, rareBonus: 0, nibbleRate: 1.25, blurb: 'Free. Everything nibbles it.' },
  { id: 'corn', name: 'Honey Corn', key: 'W', cost: 4, rareBonus: 0.35, nibbleRate: 0.8, blurb: '4c a cast. Carp and koi love it.' },
  { id: 'grub', name: 'Glow Grub', key: 'E', cost: 9, rareBonus: 0.9, nibbleRate: 0.45, blurb: '9c a cast. Deep fish hunt the light.' },
];

// Gear tiers. Each tier changes the cast or the fight, not just a number:
// rods widen the sweet spot, line raises the tension ceiling, lures bend
// the species table toward the rare end.
export const GEAR = [
  {
    id: 'rod', name: 'Rod', icon: 'rod',
    tiers: [
      { name: 'Willow Switch', price: 0, power: 0.82, sweet: 0.10 },
      { name: 'Split-Cane Rod', price: 60, power: 0.95, sweet: 0.14 },
      { name: 'Dawnbell Carbon', price: 160, power: 1.08, sweet: 0.19 },
    ],
  },
  {
    id: 'line', name: 'Line', icon: 'line',
    tiers: [
      { name: 'Twine', price: 0, tensionCap: 0.78, reel: 0.85 },
      { name: 'Braided Silk', price: 55, tensionCap: 0.90, reel: 1.0 },
      { name: 'Bellwire', price: 150, tensionCap: 1.0, reel: 1.18 },
    ],
  },
  {
    id: 'lure', name: 'Lure', icon: 'lure',
    tiers: [
      { name: 'Bare Hook', price: 0, rareBonus: 0 },
      { name: 'Copper Spoon', price: 70, rareBonus: 0.45 },
      { name: 'Moon Moth Fly', price: 180, rareBonus: 1.0 },
    ],
  },
];

// Species table. `spots`/`times` are weights (0 = never), `fight` is how
// hard it pulls, `value` is coins per kilo, `art` drives fish-art.js.
export const SPECIES = [
  { id: 'minnow', name: 'Pebble Minnow', rarity: 'Common', spots: [10, 4, 1], times: [6, 8, 5, 2], kg: [0.08, 0.3], fight: 0.25, value: 14, art: { body: '#b8c9c4', belly: '#eef3ec', fin: '#7d9b94', pattern: 'speckle', shape: 0.32 } },
  { id: 'perch', name: 'Reed Perch', rarity: 'Common', spots: [9, 6, 2], times: [7, 7, 6, 1], kg: [0.3, 1.1], fight: 0.45, value: 18, art: { body: '#7fae56', belly: '#e8e3b0', fin: '#d97b4a', pattern: 'bars', shape: 0.42 } },
  { id: 'dace', name: 'Copper Dace', rarity: 'Common', spots: [7, 8, 3], times: [8, 6, 7, 2], kg: [0.25, 0.9], fight: 0.5, value: 22, art: { body: '#c47b4a', belly: '#f2d8ae', fin: '#8a4f2a', pattern: 'stripe', shape: 0.36 } },
  { id: 'carp', name: 'Sunscale Carp', rarity: 'Uncommon', spots: [6, 7, 4], times: [5, 9, 6, 2], kg: [1.2, 4.5], fight: 0.7, value: 26, art: { body: '#d9a84e', belly: '#f7e3ae', fin: '#a8742c', pattern: 'scales', shape: 0.5 } },
  { id: 'trout', name: 'Bellfin Trout', rarity: 'Uncommon', spots: [2, 10, 5], times: [8, 4, 9, 3], kg: [0.8, 3.2], fight: 0.85, value: 38, art: { body: '#5f8fae', belly: '#e6d9c8', fin: '#c45a6e', pattern: 'spots', shape: 0.4 } },
  { id: 'catfish', name: 'Velvet Catfish', rarity: 'Rare', spots: [3, 6, 8], times: [3, 2, 7, 10], kg: [2.5, 8], fight: 1.0, value: 34, art: { body: '#4a4a63', belly: '#9a94ad', fin: '#33334a', pattern: 'whiskers', shape: 0.46 } },
  { id: 'pike', name: 'Lantern Pike', rarity: 'Rare', spots: [1, 5, 10], times: [4, 3, 8, 9], kg: [2, 7], fight: 1.15, value: 46, art: { body: '#3f7d6b', belly: '#d8e6b8', fin: '#e0b84e', pattern: 'lantern', shape: 0.3 } },
  { id: 'koi', name: 'Gilded Koi', rarity: 'Epic', spots: [4, 6, 6], times: [9, 5, 9, 4], kg: [1.5, 5], fight: 0.9, value: 90, art: { body: '#f2e3c8', belly: '#fff7e8', fin: '#e08a3c', pattern: 'patches', shape: 0.44 } },
  { id: 'sturgeon', name: 'Mist Sturgeon', rarity: 'Legendary', spots: [0, 2, 10], times: [5, 1, 6, 10], kg: [8, 22], fight: 1.45, value: 75, art: { body: '#8fa3b0', belly: '#e3ebef', fin: '#5c7180', pattern: 'plates', shape: 0.34 } },
];

export const RARITY_COLOURS = {
  Common: '#b9c8c2', Uncommon: '#7fd08a', Rare: '#5fb6e8', Epic: '#c792ea', Legendary: '#ffc857',
};

export function speciesWeight(species, spotIndex, timeIndex, rareBonus) {
  const base = species.spots[spotIndex] * species.times[timeIndex];
  if (base === 0) return 0;
  const rareLift = species.rarity === 'Common' ? 1 : 1 + rareBonus * (species.rarity === 'Legendary' ? 2.2 : 1);
  return base * rareLift;
}
