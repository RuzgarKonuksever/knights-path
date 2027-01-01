/* art/people/looks.js: what every human figure wears (LOOKS), your equipped look, and a look as a short text */

/* =====================================================================
   PEOPLE — one pixel rig for the knight and every human foe. Legs and
   arms are solved with two-bone IK each frame, armour and cloth are
   shaded from the upper left, weapons are rasterized along their swing
   angle. Also the little portraits for the HUD and the message scroll.
   ===================================================================== */
const LOOKS = {
  hero: { s: 1, helm: 'great', plume: ['#7e352f', '#5c2622'], emblem: true,
    steel: ['#d0d3cf', '#a3aaa9', '#737b7c', '#4b5254'], coat: ['#58697b', '#46556a', '#71849a'], trim: '#b49556',
    cape: ['#7c342e', '#5b2522', '#96463c'], leg: ['#8e9596', '#6b7273', '#525859'], boot: ['#4a3828', '#33271c'], glove: '#5b4634', belt: '#4a3626',
    shield: { kind: 'kite', rim: '#8d7c5c', rimL: '#b5a37c', field: '#713b33', fieldD: '#58302a', mark: '#c8ac6c' } },
  dark: { s: 1.3, helm: 'horned', eye: '#e0503a', horn: ['#cfc4a8', '#958a70'],
    steel: ['#6e6b72', '#46444b', '#2f2e33', '#1d1c20'], coat: ['#2b2729', '#1f1c1e', '#3a3436'], trim: '#7b2b24',
    cape: ['#6a2222', '#4a1818', '#863430'], leg: ['#3b393f', '#2c2b30', '#222125'], boot: ['#1f1b1a', '#151212'], glove: '#2a2627', belt: '#2a211d' },
  guard: { s: 1, helm: 'kettle', skin: ['#c49a7c', '#9e7a60'], beard: '#6b5a4a', mail: ['#8e9494', '#747a7a', '#5a5f60'], emblem: true,
    steel: ['#c4c8c6', '#969c9c', '#6b7171', '#4a4f50'], coat: ['#7a3a33', '#5e2d28', '#94503f'], trim: '#a88d55',
    leg: ['#7c7466', '#5f5a50', '#4a463e'], boot: ['#3e3024', '#2c2219'], glove: '#5a4634', belt: '#3f2f22',
    shield: { kind: 'round', rim: '#5f5f5c', rimL: '#8c8c86', field: '#6e5238', fieldD: '#55402c', mark: '#9a9a92' } },
  bandit: { s: 0.96, helm: 'hood', skin: ['#b98f6e', '#8f6c52'], hood: ['#5f5340', '#4a4032', '#76684f'], mask: '#3f3a33',
    coat: ['#6d5138', '#553f2c', '#86684a'], trim: '#3a2c20', leg: ['#4f4b40', '#3e3a31', '#302d26'], boot: ['#3a2c20', '#28201a'], glove: '#4a3a2a', belt: '#2e231a' },
  archer: { s: 0.96, helm: 'cowl', skin: ['#a8826a', '#7f624f'], hood: ['#4d5847', '#3c4639', '#62705a'], long: true, bow: true,
    coat: ['#4d5847', '#3c4639', '#62705a'], trim: '#6b5a3e', leg: ['#4c4638', '#3b362b', '#2f2b22'], boot: ['#3a2c20', '#28201a'], glove: '#4a3a2a', belt: '#3a2c20', quiver: ['#5a4330', '#3f2f22'] },
  /* the Northern Journey: bog goblin, cultist, shadow knight */
  goblin: { s: 0.84, helm: 'goblin', skin: ['#7d8a4a', '#5e6a36', '#98a45c'], eye: '#e8c040', hood: ['#5a4a34', '#463a28'], arm: ['#7d8a4a', '#5e6a36'],
    coat: ['#5e4a32', '#4a3a26', '#74603f'], trim: '#3a2e20', leg: ['#6e7a40', '#56622f', '#454f26'], boot: ['#4a5428', '#3a4220'], glove: '#5e6a36', belt: '#3a2c1e' },
  cultist: { s: 0.98, helm: 'cowl', skin: ['#a8826a', '#7f624f'], hood: ['#4a2632', '#381c26', '#62343f'], long: true, eye: '#d8a8ff', eye2: '#8a5ab8',
    coat: ['#4a2632', '#381c26', '#62343f'], trim: '#a08048', leg: ['#3a2a30', '#2e2026', '#241a1e'], boot: ['#2a1e1a', '#1e1614'], glove: '#3a2a26', belt: '#2a1c18' },
  shadowk: { s: 1.08, helm: 'horned', eye: '#c08af0', eyeD: '#5a3a7a', horn: ['#6a5a7a', '#4a3e58'],
    steel: ['#5e5868', '#3e3946', '#2a2630', '#1a171e'], coat: ['#2a2232', '#1e1826', '#3a2e46'], trim: '#7a4aa0',
    cape: ['#3a2450', '#2a1a3a', '#4e3268'], leg: ['#34303a', '#28252e', '#1e1c22'], boot: ['#1a171c', '#121014'], glove: '#262228', belt: '#221c26',
    shield: { kind: 'kite', rim: '#3e3946', rimL: '#5e5868', field: '#2a1a3a', fieldD: '#1e1228', mark: '#8a5ab8' } }
};
const IDLE_FEET = [3, 0, -3, 0];
/* the Shadow King (level 10, phase 1): tall black plate, a gold crown on his great helm, a long dark cape, a black greatsword */
LOOKS.king = { s: 1.5, helm: 'great', crown: ['#dcb85e', '#9a7a34', '#b060f0'], eye: '#e8ccff', eyeD: '#7a4aa8', capeL: 19,
  steel: ['#55505e', '#3a3644', '#26232c', '#16141a'], coat: ['#1e1a24', '#16131c', '#2e2836'], trim: '#a07ad0',
  cape: ['#2c1a3c', '#1d1028', '#402a56'], leg: ['#2e2a34', '#24212a', '#1a181e'], boot: ['#141216', '#0e0c10'], glove: '#1e1a22', belt: '#2a2230' };
const KING_SWORD = { light: '#9a92a8', mid: '#3e3646', dark: '#1a161e', edge: '#c8a0f0', guard: '#d0aa52', grip: '#2a2230', len: 30, trail: [180, 130, 230] };

/* shop looks: the equipped armor and cape are copied onto the hero (Kitty's gear is read in drawCat) */
function lookItem(kind, id) { return SHOP[kind].find((o) => o.id === id) || SHOP[kind][0]; }
const HERO0 = Object.assign({}, LOOKS.hero, { eye: undefined, eyeD: undefined, shield: Object.assign({}, LOOKS.hero.shield) });
/* the colours of a knight in this armor and cape (plate, cloth: what the special ones have on them, see art/effects/armor.js) */
function dressed(a, cp) {
  const f = cp.field || cp.c, M = a.more || {}; return Object.assign({}, HERO0, { steel: a.steel, leg: a.leg, cape: cp.c, plate: a.id, cloth: cp.id, plume: cp.plume || cp.c.slice(0, 2) }, M, { shield: Object.assign({}, HERO0.shield, { field: f[0], fieldD: f[1] }, M.shield) });
}
function applyLooks() { Object.assign(LOOKS.hero, dressed(lookItem('armor', save.look.armor), lookItem('cape', save.look.cape)), { s: LOOKS.hero.s }); }
applyLooks();
/* a knight in any look, for other players, computer knights and films: { K: rig colours, sword, bow }.
   Draw him with drawHuman(ctx, x, y, face, pose, kit.K, kit.sword) and pose.bow = kit.bow */
const KITS = {};
function lookKit(look) {
  const key = [look.armor, look.cape, look.sword, look.bow].join(); let kit = KITS[key];
  if (!kit) {
    const a = lookItem('armor', look.armor); kit = KITS[key] = { K: dressed(a, lookItem('cape', look.cape)), armor: a, sword: lookItem('sword', look.sword), bow: lookItem('bow', look.bow) };
  }
  return kit;
}
/* a look as a short text for the network, and back (anything unknown becomes the first item of its kind) */
const LOOK_KEYS = ['armor', 'cape', 'sword', 'bow', 'kitty'];
const packLook = (look) => LOOK_KEYS.map((k) => look[k]).join(',');
function unpackLook(s) { const p = String(s || '').split(','), o = {}; LOOK_KEYS.forEach((k, i) => { o[k] = lookItem(k, p[i]).id; }); return o; }

function shadowAt(ctx, x, w, gy) {
  ctx.globalAlpha = 0.3; spr(ctx, x, gy == null ? GROUND : gy, 1);
  oval(0, 0, w, Math.max(1.5, w * 0.2), '#0c0907'); ctx.globalAlpha = 1;
}
