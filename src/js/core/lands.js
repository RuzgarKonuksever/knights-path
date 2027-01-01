/* core/lands.js: the size of the world, gravity, and the ten lands with their waves and bosses (LEVELS) */

/* ---------- world (1 world unit = 1 pixel of the pixel-art buffer) ---------- */
const H = 360, GROUND = 300, WORLD_W = 960;
const GRAV = 1500, JUMP = 560, SPEED = 185, HEART_HP = 20;
const ZOOM = 1.35, VIEW_Y0 = Math.round(GROUND - 318 / ZOOM);   // fight camera

/* ---------- the Northern Journey: ten lands, each with waves and then its boss ----------
   theme: the scene (art/lands/themes.js)   song: music id   amb: ambience bed   ice: slippery ground   dark: lantern light only
   boss: boss id (game/waves.js)   bossLine: the MESSAGES key the boss says when it appears (default bossAppear)
   dm / hm: damage / health multipliers of the foes   maxAlive: foes on the field at once   par: seconds for the time star */
const LEVELS = [
  { name: 'Misty Woods', theme: 'forest', song: 'meadow', amb: 'forest',
    boss: 'ogre', bossName: 'Grumbold the Ogre', par: 120, dm: 0.75, hm: 1, maxAlive: 2,
    waves: [['wolf', 'bandit', 'wolf'], ['bandit', 'wolf', 'wolf', 'bandit']],
    plats: [] },
  { name: 'Harvest Village', theme: 'village', song: 'sunset', amb: 'village',
    boss: 'darkknight', bossName: 'The Dark Knight', par: 150, dm: 0.9, hm: 1.05, maxAlive: 3,
    waves: [['bandit', 'wolf', 'bandit', 'wolf'], ['archer', 'bandit', 'wolf', 'archer'],
            ['bandit', 'archer', 'wolf', 'crow', 'bandit', 'archer']],
    plats: [] },
  { name: 'Stone Keep', theme: 'keep', song: 'castle', amb: 'keep',
    boss: 'golem', bossName: 'The Iron Golem', par: 200, dm: 1, hm: 1.1, maxAlive: 4,
    waves: [['guard', 'crow', 'bandit', 'wolf'], ['archer', 'guard', 'crow', 'wolf', 'archer'],
            ['guard', 'crow', 'archer', 'guard', 'wolf', 'crow', 'archer']],
    plats: [] },
  { name: 'Frozen Pass', theme: 'frost', song: 'ice', amb: 'ice', ice: true,
    boss: 'icetroll', bossName: 'The Ice Troll', par: 200, dm: 1.05, hm: 1.15, maxAlive: 4,
    waves: [['icewolf', 'bandit', 'icewolf'], ['icebat', 'icewolf', 'archer', 'icebat'],
            ['icewolf', 'guard', 'icebat', 'icewolf', 'archer', 'icebat']],
    plats: [] },
  { name: 'Ice Caves', theme: 'icecave', song: 'ice', amb: 'ice', ice: true,
    boss: 'icespider', bossName: 'The Giant Ice Spider', par: 210, dm: 1.1, hm: 1.2, maxAlive: 4,
    waves: [['icebat', 'icewolf', 'icebat', 'icewolf'], ['icewolf', 'icebat', 'guard', 'icewolf', 'icebat'],
            ['icebat', 'icewolf', 'guard', 'icebat', 'icewolf', 'icebat', 'icewolf']],
    plats: [] },
  { name: 'Haunted Crypt', theme: 'crypt', song: 'crypt', amb: 'crypt', dark: true,
    boss: 'necromancer', bossName: 'The Necromancer', par: 210, dm: 1.15, hm: 1.25, maxAlive: 4,
    waves: [['skeleton', 'ghost', 'skeleton'], ['ghost', 'skeleton', 'skeleton', 'ghost', 'skeleton'],
            ['skeleton', 'ghost', 'skeleton', 'ghost', 'skeleton', 'skeleton', 'ghost']],
    plats: [] },
  { name: 'Misty Swamp', theme: 'swamp', song: 'swamp', amb: 'swamp',
    boss: 'witch', bossName: 'The Swamp Witch', par: 220, dm: 1.2, hm: 1.3, maxAlive: 5,
    waves: [['goblin', 'leech', 'goblin'], ['leech', 'goblin', 'archer', 'leech', 'goblin'],
            ['goblin', 'leech', 'goblin', 'crow', 'leech', 'goblin', 'archer']],
    plats: [] },
  { name: 'Burning Forest', theme: 'burning', song: 'fire', amb: 'fire',
    boss: 'minotaur', bossName: 'The Minotaur', par: 230, dm: 1.25, hm: 1.35, maxAlive: 5,
    waves: [['imp', 'wolf', 'cultist', 'imp'], ['cultist', 'imp', 'bandit', 'imp', 'cultist'],
            ['imp', 'cultist', 'wolf', 'imp', 'bandit', 'cultist', 'imp']],
    plats: [] },
  { name: 'Volcano Forge', theme: 'volcano', song: 'fire', amb: 'fire', minion: 'imp',
    boss: 'dragon', bossName: 'Ember the Dragon', par: 240, dm: 1.3, hm: 1.4, maxAlive: 5,
    waves: [['imp', 'cultist', 'guard', 'imp'], ['cultist', 'imp', 'guard', 'imp', 'cultist'],
            ['imp', 'guard', 'cultist', 'imp', 'cultist', 'guard', 'imp']],
    plats: [] },
  { name: 'Shadow Castle', theme: 'shadow', song: 'final', amb: 'shadow',
    boss: 'shadowking', bossName: 'The Shadow King', bossLine: 'kingAppear', par: 260, dm: 1.35, hm: 1.45, maxAlive: 5,
    waves: [['shadowknight', 'cultist', 'ghost'], ['shadowknight', 'imp', 'cultist', 'shadowknight', 'ghost'],
            ['shadowknight', 'ghost', 'cultist', 'shadowknight', 'imp', 'cultist', 'shadowknight']],
    plats: [] }
];
