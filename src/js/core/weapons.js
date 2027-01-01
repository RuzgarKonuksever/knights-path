/* core/weapons.js: swords, bows and their special effects; the weapons of the foes */

/* swords: everyone has the Iron sword; the others are bought once in the shop and can be equipped any time.
   dmg: damage of one cut, trail: slash colour, glow: light colour of a glowing blade, sparkle: twinkling stars */
const SWORDS = [
  { id: 'iron', name: 'Iron', price: 0, sub: 'Sturdy and true', light: '#dfe3e4', mid: '#a7aeb2', dark: '#737b80', guard: '#6e5a42', grip: '#4f3d2c', len: 20, dmg: 12, trail: [226, 230, 232] },
  { id: 'gold', name: 'Gold', price: 100, sub: 'Stronger', light: '#f6e7ad', mid: '#d9bb6a', dark: '#a8893f', guard: '#6e5a3e', grip: '#4a3624', len: 20, dmg: 15, trail: [242, 218, 150] },
  { id: 'blue', name: 'Glowing Blue', price: 200, sub: 'Even stronger', light: '#e6f8ff', mid: '#a3d8ee', dark: '#5f9fc4', guard: '#4d5568', grip: '#2f3446', len: 22, dmg: 19, trail: [175, 228, 250], glow: '#8fd0f0' },
  { id: 'diamond', name: 'Diamond', price: 400, sub: 'The best blade', light: '#f4feff', mid: '#c2eef5', dark: '#80c3d0', edge: '#ffffff', guard: '#5d6878', grip: '#3a3446', len: 23, dmg: 24, trail: [200, 244, 250], glow: '#c4f4fb', sparkle: true },
  /* the four special swords: all four equally good, a bit stronger than the diamond one with normal hits and just as long; what makes them special is fx */
  { id: 'fire', name: 'Fire', price: 700, sp: true, sub: 'Sets foes on fire', fx: 'fire', light: '#fff0a8', mid: '#f0803a', dark: '#a8321c', edge: '#fff4c8', guard: '#3a2420', grip: '#1f1412', len: 23, dmg: 27, trail: [255, 150, 60], glow: '#ff9a3c' },
  { id: 'storm', name: 'Storm', price: 700, sp: true, sub: 'Shocks foes', fx: 'storm', light: '#f6f2ff', mid: '#b49af0', dark: '#5f42b8', edge: '#ffffff', guard: '#2f2a48', grip: '#1c1830', len: 23, dmg: 27, trail: [200, 170, 255], glow: '#b08cff' },
  { id: 'shade', name: 'Shadow', price: 700, sp: true, sub: 'Makes you invisible', fx: 'shade', light: '#c48cff', mid: '#3c2f4c', dark: '#17101f', edge: '#c48cff', guard: '#241a30', grip: '#120c18', len: 23, dmg: 27, trail: [140, 80, 220], glow: '#8a4cd8' },
  { id: 'ice', name: 'Frozen', price: 700, sp: true, sub: 'Freezes foes', fx: 'ice', light: '#ffffff', mid: '#a4dcf8', dark: '#3f86c4', edge: '#eaffff', guard: '#2c4a6c', grip: '#1a2c44', len: 23, dmg: 27, trail: [170, 226, 255], glow: '#7cc8ff' },
  /* only for members (club, see core/items.js): exactly as good as the four above */
  { id: 'vip', name: 'VIP', price: 0, club: 'vip', royal: 'vip', sub: 'Strikes with golden light', fx: 'vip', light: '#fff4b0', mid: '#ffcb28', dark: '#b06a06', edge: '#ffffff', guard: '#ffdf5a', grip: '#6e1c26', len: 23, dmg: 27, trail: [255, 222, 110], glow: '#ffc838' },
  { id: 'admin', name: 'ADMIN', price: 0, club: 'admin', royal: 'admin', sub: 'Strikes out of the dark', fx: 'admin', light: '#3b4046', mid: '#1d2024', dark: '#070809', edge: '#767e87', guard: '#2b2f34', grip: '#101113', len: 23, dmg: 27, trail: [60, 66, 74], glow: '#58616a' }
];
SHOP.sword = SWORDS;
const swordRank = (sw) => Math.min(4, Math.max(0, SWORDS.indexOf(sw)));   // on the leaderboard the four special swords are equal
/* bows: everyone has Bow 1; the others are bought once in the shop. pow: how much harder the arrows hit, draw: seconds to a full draw,
   wood / dark / tip / string: colours, glow: light colour of a glowing bow, sparkle: twinkling stars */
const BOWS = [
  { id: 'b1', name: 'Bow 1', price: 0, pow: 1, draw: 0.75, wood: '#7a5636', dark: '#3b2a1c', tip: '#a07a52', string: '#d8d0bb' },
  { id: 'b2', name: 'Bow 2', price: 80, pow: 1.25, draw: 0.68, wood: '#c9a24e', dark: '#6f5630', tip: '#f0d890', string: '#efe6d2' },
  { id: 'b3', name: 'Bow 3', price: 160, pow: 1.5, draw: 0.6, wood: '#5f9fc4', dark: '#2f4a66', tip: '#e6f8ff', string: '#d6f2ff', glow: '#8fd0f0' },
  { id: 'b4', name: 'Bow 4', price: 320, pow: 1.9, draw: 0.52, wood: '#a9dfe8', dark: '#5d6878', tip: '#ffffff', string: '#f4feff', glow: '#c4f4fb', sparkle: true },
  /* the two special bows: as strong as Bow 4, and with an effect like the swords */
  { id: 'fire', name: 'Fire Bow', price: 560, sp: true, pow: 1.9, draw: 0.52, fx: 'fire', wood: '#b8402c', dark: '#4a1a14', tip: '#ffd060', string: '#ffe8b8', glow: '#ff9a3c' },
  { id: 'ice', name: 'Frozen Bow', price: 560, sp: true, pow: 1.9, draw: 0.52, fx: 'ice', wood: '#8cc8ec', dark: '#2f5e88', tip: '#ffffff', string: '#eaffff', glow: '#7cc8ff' },
  { id: 'vip', name: 'VIP', price: 0, club: 'vip', royal: 'vip', pow: 1.9, draw: 0.52, fx: 'vip', wood: '#ffcb28', dark: '#9a5c06', tip: '#fffbe0', string: '#fff2b0', glow: '#ffc838' },
  { id: 'admin', name: 'ADMIN', price: 0, club: 'admin', royal: 'admin', pow: 1.9, draw: 0.52, fx: 'admin', wood: '#1d2024', dark: '#050607', tip: '#5b626a', string: '#6a7179', glow: '#58616a' }
];
SHOP.bow = BOWS;
/* the special effects of those swords and bows. FX_USES: how often in one fight (a land, an endless run, a 1v1), the sword and the bow each have their own. One button lets one go.
   All do the same extra damage, each in its own way: one heart with the sword, half a heart with the bow (FX_DMG). time: seconds it lasts, wait: seconds until the next one may be used */
const FX_USES = { sword: 3, bow: 2 }, FX_DMG = { sword: HEART_HP, bow: HEART_HP / 2 }, FX = {
  fire: { name: 'Fire', time: 3 },         // burns for that long, the damage comes bit by bit
  storm: { name: 'Lightning', time: 1.5 }, // electric shocks
  shade: { name: 'Invisible', time: 2.5 }, // nobody sees you; the hit that comes out of it does the damage
  ice: { name: 'Ice', time: 1.2 },         // frozen stiff
  vip: { name: 'VIP', time: 0.5, wait: 7 },        // golden light: only the blow itself
  admin: { name: 'ADMIN', time: 0.5, wait: 7 }     // the same out of the dark
};
const FX_IDS = Object.keys(FX), FX_WAIT = 5, fxWait = (id) => (FX[id] && FX[id].wait) || FX_WAIT;   // (the order of FX_IDS goes over the line in a 1v1: new ones only at the end)
const DK_SWORD = { light: '#9a8e8c', mid: '#544b4c', dark: '#2f2a2b', edge: '#a8483e', guard: '#2b2628', grip: '#1f1b1c', len: 30, trail: [190, 90, 80] };
const GUARD_SWORD = { light: '#d9dddf', mid: '#a7aeb2', dark: '#7a8186', guard: '#5a4a36', grip: '#3d2d20', len: 16, trail: [230, 230, 230] };
const BANDIT_AXE = { kind: 'axe', light: '#c9cdcf', mid: '#8f9599', dark: '#5f6569', grip: '#6b5038', len: 14 };
const SHADOW_SWORD = { light: '#a99cb8', mid: '#5a4e66', dark: '#2e2836', edge: '#b48ad8', guard: '#2b2430', grip: '#1c1820', len: 22, trail: [170, 130, 210] };
const BONE_SWORD = { light: '#b8ad98', mid: '#8a7f6c', dark: '#5e5446', guard: '#4a3e30', grip: '#3a2e24', len: 15, trail: [200, 190, 170] };
const GOBLIN_KNIFE = { kind: 'axe', light: '#b7b29e', mid: '#7f7a68', dark: '#55513f', grip: '#5a4430', len: 11 };
