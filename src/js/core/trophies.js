/* core/trophies.js: the trophies and what they are for */

/* ---------- trophies (counters live in save.tally) ---------- */
const TROPHIES = [
  { id: 'first', name: 'First Blood', desc: 'Defeat your first foe.' },
  { id: 'wolf', name: 'Wolf Hunter', desc: 'Defeat 30 wolves.', stat: 'wolves', goal: 30 },
  { id: 'bandit', name: 'Bandit Bane', desc: 'Defeat 40 bandits or archers.', stat: 'bandits', goal: 40 },
  { id: 'ogre', name: 'Ogre Slayer', desc: 'Defeat Grumbold the Ogre.' },
  { id: 'dknight', name: 'Knight vs Knight', desc: 'Defeat the Dark Knight.' },
  { id: 'golem', name: 'Iron Breaker', desc: 'Defeat the Iron Golem.' },
  { id: 'dragon', name: 'Dragon Slayer', desc: 'Defeat Ember the Dragon.' },
  { id: 'shadow', name: 'Shadow\'s End', desc: 'Defeat the Shadow King.' },
  { id: 'untouch', name: 'Untouchable', desc: 'Finish a level without losing a heart.' },
  { id: 'eye', name: 'Sharp Eye', desc: 'Hit 25 arrows.', stat: 'arrows', goal: 25 },
  { id: 'wall', name: 'Shield Wall', desc: 'Block 40 attacks.', stat: 'blocks', goal: 40 },
  { id: 'nopot', name: 'No Potions Needed', desc: 'Beat the dragon\'s land without drinking a potion.' },
  { id: 'rich', name: 'Rich Traveler', desc: 'Own 300 coins.', stat: 'coins', goal: 300 },
  { id: 'hero', name: 'Kitty\'s Hero', desc: 'Finish the Northern Journey.' }
];
/* which trophy each boss gives (by the boss id in LEVELS) */
const BOSS_TROPHY = { ogre: 'ogre', darkknight: 'dknight', golem: 'golem', dragon: 'dragon', shadowking: 'shadow' };
