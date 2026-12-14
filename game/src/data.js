// Lantern Cove Tycoon — content tables: species, docks, upgrades, quests, rivals.

export const DOCKS = [
  { id: 'lantern', name: 'Lantern Cove', unlock: 0, sky: ['#2b2a5e', '#b84a6e', '#ff9a4a', '#ffd98a'], sea: ['#e86a4e', '#7e3a63', '#232a55'], sun: '#ffe9a8', sunY: 0.52, accent: '#ffb347', hill: '#3a2b5c', dock: '#4a2c20', mood: 'sunset market' },
  { id: 'mangrove', name: 'Jade Mangrove', unlock: 220, sky: ['#0d3b3a', '#1d7a6b', '#8fd6a0', '#f2e7a1'], sea: ['#57b98a', '#1d6b62', '#0b2f38'], sun: '#fff3b0', sunY: 0.34, accent: '#7fe0a8', hill: '#123f36', dock: '#3d2c1c', mood: 'green dawn' },
  { id: 'violet', name: 'Violet Reef', unlock: 650, sky: ['#1c1445', '#5b2a86', '#c44a8a', '#ffb37a'], sea: ['#a44a9e', '#4a2a7e', '#171238'], sun: '#ffd1dc', sunY: 0.46, accent: '#e08aff', hill: '#2a1a52', dock: '#38243a', mood: 'violet dusk' },
  { id: 'crimson', name: 'Crimson Pier', unlock: 1400, sky: ['#33102e', '#8e2438', '#e85a3a', '#ffc46b'], sea: ['#d95a3a', '#6e2438', '#22102e'], sun: '#ffe0a0', sunY: 0.58, accent: '#ff7a4d', hill: '#451a30', dock: '#3a2018', mood: 'ember tide' },
  { id: 'aurora', name: 'Aurora Fjord', unlock: 2600, sky: ['#061226', '#0d2b52', '#14586e', '#7fe0c8'], sea: ['#1d7a8a', '#0d3a5e', '#061226'], sun: '#eafff2', sunY: 0.24, accent: '#6ff2c8', hill: '#0a2440', dock: '#24303e', mood: 'aurora night' },
  { id: 'delta', name: 'Golden Delta', unlock: 4500, sky: ['#274b8f', '#4a8ac2', '#a8d8e8', '#ffe9a8'], sea: ['#e8b45a', '#4a7a9e', '#1d3a5e'], sun: '#fff7cc', sunY: 0.30, accent: '#ffd24d', hill: '#2c4a6e', dock: '#5a3c22', mood: 'golden noon' },
];

// 48 species: [name, dockIndex, tier 1-5, body colour, belly colour, base kg, base coins]
export const SPECIES = [
  ['Ember Sardine', 0, 1, '#ff8a5c', '#ffd9a0', 0.4, 12], ['Lantern Minnow', 0, 1, '#ffc46b', '#fff0c0', 0.3, 14],
  ['Cove Mullet', 0, 1, '#c2d6e8', '#f2f7fb', 1.1, 22], ['Sunset Bream', 0, 2, '#f27a6e', '#ffd0a8', 2.4, 48],
  ['Copper Koi', 0, 2, '#e8843a', '#ffe3b0', 3.2, 66], ['Dusk Grouper', 0, 3, '#8a5a7e', '#d8b8c8', 7.5, 130],
  ['Harbour Tuna', 0, 3, '#3a6ea8', '#cfe6f7', 12, 180], ['Golden Marlin', 0, 4, '#e8b43a', '#fff0b8', 28, 420],
  ['Mangrove Snapper', 1, 1, '#d95a4e', '#ffd8b8', 1.6, 34], ['Jade Perch', 1, 1, '#4eb98a', '#d8f7e0', 0.9, 30],
  ['Root Catfish', 1, 2, '#5e7a52', '#cfe0b8', 4.8, 84], ['Mudskipper King', 1, 2, '#8a9e4e', '#e8f0c0', 1.2, 72],
  ['Emerald Arowana', 1, 3, '#1da87a', '#b8f7d8', 5.5, 210], ['Swamp Gar', 1, 3, '#6e8a3a', '#e0eec0', 9, 190],
  ['Jungle Arapaima', 1, 4, '#7a4a3a', '#e8c8a8', 42, 560], ['Canopy Lungfish', 1, 4, '#4e8a7a', '#c8ecdc', 16, 480],
  ['Violet Tang', 2, 1, '#8a5ae8', '#e0d0ff', 0.6, 46], ['Reef Clown', 2, 1, '#ff8a3a', '#fff3e0', 0.4, 42],
  ['Amethyst Wrasse', 2, 2, '#b45ae0', '#f0dcff', 1.8, 110], ['Coral Trout', 2, 2, '#e85a7a', '#ffd8e0', 3.6, 128],
  ['Prism Parrotfish', 2, 3, '#2ec4b6', '#d8fff7', 6.2, 260], ['Nebula Ray', 2, 3, '#5e4ab8', '#c8c0ff', 18, 340],
  ['Crystal Barracuda', 2, 4, '#a8c8e8', '#ffffff', 14, 620], ['Moonlit Manta', 2, 5, '#3a3a8e', '#b8c8ff', 55, 980],
  ['Cinder Herring', 3, 1, '#b85a4e', '#f7d8c8', 0.5, 58], ['Ash Mackerel', 3, 2, '#7a8a9e', '#e8f0f7', 2.2, 120],
  ['Ember Salmon', 3, 2, '#f26e4e', '#ffdcc8', 4.4, 170], ['Scarlet Sturgeon', 3, 3, '#a83a4e', '#f7c8c8', 21, 430],
  ['Volcano Eel', 3, 3, '#4e2c3a', '#ff9a6e', 8.5, 390], ['Magma Swordfish', 3, 4, '#d94e2c', '#ffc8a8', 36, 840],
  ['Phoenix Koi', 3, 5, '#ff6e2c', '#ffe9b0', 9.5, 1250], ['Obsidian Shark', 3, 5, '#2c2c38', '#8a94a8', 68, 1420],
  ['Fjord Cod', 4, 1, '#9eb8c8', '#eef7fb', 3.1, 88], ['Aurora Trout', 4, 2, '#3ec8a8', '#d8fff0', 2.6, 190],
  ['Glacier Pike', 4, 2, '#b8e0f0', '#ffffff', 6.8, 240], ['Starlight Herring', 4, 3, '#5e7ae8', '#d8e4ff', 1.4, 310],
  ['Iceberg Halibut', 4, 3, '#d8ecf7', '#ffffff', 32, 560], ['Northern Lights Salmon', 4, 4, '#2ce8b8', '#eafff7', 7.2, 920],
  ['Frost Leviathan Pup', 4, 5, '#7ac8e8', '#eaffff', 88, 2100], ['Midnight Narwhal', 4, 5, '#4e6eb8', '#d8e8ff', 74, 1960],
  ['Delta Catfish', 5, 1, '#8a7a52', '#e8dcb8', 5.2, 130], ['Golden Perch', 5, 2, '#e8c84e', '#fff3c0', 2.9, 260],
  ['River Giant Barb', 5, 3, '#c8a86e', '#f7ecd0', 24, 640], ['Sun Disc Pacu', 5, 3, '#e8a83a', '#ffeec0', 11, 590],
  ['Emperor Arowana', 5, 4, '#f2c84e', '#fff7d8', 8.8, 1180], ['Delta Stingray', 5, 4, '#a88a5e', '#f0e4c8', 46, 1090],
  ['Crown Marlin', 5, 5, '#ffd24d', '#fffbe8', 52, 2400], ['Lantern Leviathan', 5, 5, '#ffb347', '#fff0c8', 160, 5000],
];

export const UPGRADES = [
  ['Bamboo Rod +1', 90, 'cast'], ['Braided Line', 140, 'tension'], ['Glow Lure', 180, 'bite'],
  ['Wide Reel', 260, 'reel'], ['Dock Lanterns', 340, 'rare'], ['Carbon Rod', 520, 'cast'],
  ['Drag Washer', 680, 'tension'], ['Scented Bait', 820, 'bite'], ['Market Stall', 1050, 'price'],
  ['Titanium Guides', 1350, 'reel'], ['Chum Bucket', 1700, 'rare'], ['Harbour Crane', 2200, 'boss'],
  ['Golden Hook', 3000, 'price'], ['Leviathan Winch', 4200, 'boss'],
];

export const QUESTS = [
  { text: 'Catch 5 fish today', goal: 5, kind: 'catch', reward: 120 },
  { text: 'Earn 600 coins at market', goal: 600, kind: 'earn', reward: 220 },
  { text: 'Land a tier-3+ fish', goal: 1, kind: 'tier3', reward: 320 },
  { text: 'Catch 12 fish today', goal: 12, kind: 'catch', reward: 420 },
  { text: 'Beat rival Mara on league points', goal: 1, kind: 'rival', reward: 650 },
  { text: 'Face the Boss Leviathan', goal: 1, kind: 'boss', reward: 1500 },
];

export const RIVALS = [
  { name: 'Mara the Net', points: 1240, colour: '#ff8a9e' },
  { name: 'Old Bimo', points: 1085, colour: '#ffd24d' },
  { name: 'Sinta Squid', points: 960, colour: '#7fe0a8' },
  { name: 'You', points: 840, colour: '#ffffff' },
];

export function speciesAtDock(dockIndex, roll, rareBoost = 0) {
  const pool = SPECIES.map((s, i) => ({ s, i })).filter((x) => x.s[1] === dockIndex);
  const weights = pool.map((x) => Math.max(1, 30 - x.s[2] * 6 + (x.s[2] >= 4 ? rareBoost * 4 : 0)));
  let total = weights.reduce((a, b) => a + b, 0);
  let pick = roll * total;
  for (let k = 0; k < pool.length; k++) { pick -= weights[k]; if (pick <= 0) return pool[k].i; }
  return pool[pool.length - 1].i;
}

export function marketPrice(speciesIndex, daySeed, priceBoost = 0) {
  const base = SPECIES[speciesIndex][6];
  const wave = 0.82 + 0.36 * Math.abs(Math.sin(daySeed * 1.7 + speciesIndex * 0.61));
  return Math.round(base * wave * (1 + priceBoost * 0.12));
}
