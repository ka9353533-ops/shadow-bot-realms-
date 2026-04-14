const ANIMALS = [
  // Common
  { name: 'Frog', emoji: '🐸', rarity: 'common', value: 5 },
  { name: 'Rabbit', emoji: '🐰', rarity: 'common', value: 5 },
  { name: 'Hamster', emoji: '🐹', rarity: 'common', value: 5 },
  { name: 'Mouse', emoji: '🐭', rarity: 'common', value: 5 },
  { name: 'Chicken', emoji: '🐔', rarity: 'common', value: 5 },
  { name: 'Duck', emoji: '🦆', rarity: 'common', value: 5 },
  { name: 'Snail', emoji: '🐌', rarity: 'common', value: 5 },
  { name: 'Worm', emoji: '🪱', rarity: 'common', value: 3 },
  // Uncommon
  { name: 'Fox', emoji: '🦊', rarity: 'uncommon', value: 15 },
  { name: 'Cat', emoji: '🐱', rarity: 'uncommon', value: 15 },
  { name: 'Dog', emoji: '🐶', rarity: 'uncommon', value: 15 },
  { name: 'Penguin', emoji: '🐧', rarity: 'uncommon', value: 15 },
  { name: 'Koala', emoji: '🐨', rarity: 'uncommon', value: 20 },
  { name: 'Panda', emoji: '🐼', rarity: 'uncommon', value: 20 },
  { name: 'Parrot', emoji: '🦜', rarity: 'uncommon', value: 20 },
  // Rare
  { name: 'Tiger', emoji: '🐯', rarity: 'rare', value: 50 },
  { name: 'Lion', emoji: '🦁', rarity: 'rare', value: 50 },
  { name: 'Wolf', emoji: '🐺', rarity: 'rare', value: 50 },
  { name: 'Bear', emoji: '🐻', rarity: 'rare', value: 50 },
  { name: 'Unicorn', emoji: '🦄', rarity: 'rare', value: 75 },
  { name: 'Dolphin', emoji: '🐬', rarity: 'rare', value: 60 },
  // Epic
  { name: 'Dragon', emoji: '🐉', rarity: 'epic', value: 200 },
  { name: 'Phoenix', emoji: '🦅', rarity: 'epic', value: 200 },
  { name: 'Shark', emoji: '🦈', rarity: 'epic', value: 150 },
  { name: 'Whale', emoji: '🐋', rarity: 'epic', value: 150 },
  // Legendary
  { name: 'Alien', emoji: '👽', rarity: 'legendary', value: 1000 },
  { name: 'Ghost', emoji: '👻', rarity: 'legendary', value: 1000 },
  { name: 'Crystal Dragon', emoji: '🔮', rarity: 'legendary', value: 2000 },
];

const RARITY_WEIGHTS = {
  common: 50,
  uncommon: 30,
  rare: 15,
  epic: 4,
  legendary: 1,
};

const RARITY_COLORS = {
  common: 0x808080,
  uncommon: 0x57f287,
  rare: 0x5865f2,
  epic: 0x9b59b6,
  legendary: 0xffd700,
};

const RARITY_EMOJIS = {
  common: '⬜',
  uncommon: '🟩',
  rare: '🟦',
  epic: '🟪',
  legendary: '🟨',
};

function getRandomAnimal() {
  const totalWeight = Object.values(RARITY_WEIGHTS).reduce((a, b) => a + b, 0);
  let rand = Math.random() * totalWeight;

  let selectedRarity = 'common';
  for (const [rarity, weight] of Object.entries(RARITY_WEIGHTS)) {
    rand -= weight;
    if (rand <= 0) { selectedRarity = rarity; break; }
  }

  const pool = ANIMALS.filter(a => a.rarity === selectedRarity);
  return pool[Math.floor(Math.random() * pool.length)];
}

const OWO_RESPONSES = [
  'OwO', 'UwU', 'OwO what\'s this?', '*nuzzles*', '*boops snoot*',
  'rawr xD', '*wags tail*', 'hewwo!', 'notices ur vibe OwO',
];

const HUNT_MESSAGES = [
  'You sneak through the forest...',
  'You set up a trap...',
  'You search the wilderness...',
  'You venture into the jungle...',
  'You explore the savanna...',
];

const BATTLE_MOVES = ['slash', 'bite', 'scratch', 'pounce', 'roar', 'charge', 'dodge', 'counter'];

module.exports = { ANIMALS, RARITY_WEIGHTS, RARITY_COLORS, RARITY_EMOJIS, getRandomAnimal, OWO_RESPONSES, HUNT_MESSAGES, BATTLE_MOVES };
