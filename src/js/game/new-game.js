/* game/new-game.js: a new fight: the foes and their strength, the sword cuts, newGame, startLevel */

/* =====================================================================
   GAME — level runtime, the knight (3-hit sword combo, aimed bow),
   small enemies, combat effects (slash trails, sparks, hitstop, crits,
   pixel-dust deaths), the cat, and the world renderer
   ===================================================================== */
/* sounds that may not exist yet (the audio file is being rewritten) are called through this */
function sfx(n, ...a) {
  const f = typeof Snd !== 'undefined' && Snd ? Snd[n] : null;
  if (typeof f !== 'function') return false;
  try { f.apply(Snd, a); } catch (e) { /* sound is optional */ }
  return true;
}
const rgbStr = (a) => 'rgb(' + a[0] + ',' + a[1] + ',' + a[2] + ')';

/* foes: size, health, damage, speed. Extra: fly (no ground), reach / wind (melee), crouch / leap / lunge (pouncers),
   light (knocked back further), block (chance to block a sword cut), cry / die / spawn (sound names), slash: [scale, radius, colour] */
const ETYPES = {
  wolf:   { w: 30, h: 22, hp: 24, dmg: 9, speed: 122, light: true, cry: 'wolf', die: 'wolfDie', spawn: 'howl' },
  bandit: { w: 18, h: 42, hp: 30, dmg: 10, speed: 88, reach: 34, wind: 0.45 },
  archer: { w: 16, h: 42, hp: 26, dmg: 8 },
  crow:   { w: 20, h: 14, hp: 16, dmg: 7, fly: true, light: true, cry: 'caw', die: 'crowDie', spawn: 'caw' },
  guard:  { w: 22, h: 46, hp: 56, dmg: 14, speed: 66, reach: 46, wind: 0.55, armored: true, block: 0.3, slash: [1, 30, '#d9dddf'] },
  /* the Northern Journey */
  icewolf:  { w: 30, h: 22, hp: 26, dmg: 9, speed: 152, crouch: 0.38, light: true, cry: 'wolf', die: 'wolfDie', spawn: 'howl' },
  icebat:   { w: 18, h: 12, hp: 14, dmg: 7, fly: true, light: true, flyY: [130, 170], cry: 'bat', die: 'crowDie', spawn: 'bat' },
  skeleton: { w: 18, h: 42, hp: 30, dmg: 11, speed: 70, reach: 36, wind: 0.5, cry: 'skeleton', die: 'skeleton', dieArg: true, spawn: 'skeleton', slash: [1, 26, '#c9bfa8'] },
  ghost:    { w: 20, h: 26, hp: 22, dmg: 9, fly: true, light: true, flyY: [262, 276], cry: 'ghost', die: 'ghostDie', spawn: 'ghost' },
  goblin:   { w: 16, h: 34, hp: 26, dmg: 9, speed: 104, reach: 28, wind: 0.36, cry: 'goblin', die: 'goblin', spawn: 'goblin', slash: [0.84, 21, '#b7b29e'] },
  leech:    { w: 30, h: 12, hp: 30, dmg: 10, speed: 46, crouch: 0.6, leap: -150, lunge: 330, cry: 'leech', die: 'leech', spawn: 'leech' },
  imp:      { w: 16, h: 18, hp: 18, dmg: 8, fly: true, light: true, flyY: [170, 200], cry: 'imp', die: 'imp', spawn: 'imp' },
  cultist:  { w: 16, h: 42, hp: 30, dmg: 10, cry: 'cultist' },
  shadowknight: { w: 22, h: 48, hp: 64, dmg: 15, speed: 76, reach: 48, wind: 0.5, armored: true, block: 0.35, slash: [1.08, 33, '#b48ad8'] }
};
/* the three sword cuts: downward slash, rising slash, heavy finisher with a lunge */
const SWING = [
  { dur: 0.28, wind: 0.26, sweep: 0.3, from: -2.25, to: 1.0, dmg: 1, kb: 160, reach: 58, top: 66, crit: 0.1, w: 9 },
  { dur: 0.27, wind: 0.2, sweep: 0.3, from: 1.2, to: -1.95, dmg: 1.1, kb: 175, reach: 58, top: 70, crit: 0.1, w: 9 },
  { dur: 0.44, wind: 0.36, sweep: 0.26, from: -2.75, to: 0.6, dmg: 1.75, kb: 330, reach: 68, top: 62, crit: 0.25, lunge: 290, heavy: true, w: 13 },
  /* the special moves (updateMove): running stab, air spin, and the punch that shakes the ground */
  { dur: 0.42, wind: 0.2, sweep: 0.42, from: 0, to: 0, dmg: 1.5, kb: 270, reach: 74, top: 48, crit: 0.15, lunge: 350, heavy: true, w: 9 },
  { dur: 0.44, wind: 0.04, sweep: 0.8, from: 0.1, to: 6.38, dmg: 1.2, kb: 210, reach: 56, top: 78, crit: 0.12, w: 11 },
  { dur: 0.28, wind: 0, sweep: 0, from: 0, to: 0, dmg: 1.9, kb: 250, reach: 100, top: 40, crit: 0.15, heavy: true, w: 10 }
];
const STAB = 3, SPIN = 4, PUNCH = 5;
const NOINP = { x: 0, y: 0, hit: false, hitHeld: false, swap: false, aim: null };

/* a fresh game on a land. L: a row of LEVELS, or one put together by another mode (game/modes/, online/duel/); o: whatever differs from a plain start.
   Other modes can bring their own parts: mode (its name), flow(dt) instead of updatePhase, finish(win) instead of finishLevel, hud(c) instead of
   drawHUD, waveText(), onPause(), focus(h, fx) for the camera, coinV (what one coin is worth),
   noHero (you only watch: no knight of your own is moved, drawn or played), onDrink() after a healing potion,
   noFx (the special effects are off), onVanish() after he made himself invisible */
function newGame(L, o) {
  const th = buildTheme(L.theme);
  G = Object.assign({ li: -1, mode: 'level', L, th, t: 0, time: 0, hero: makeHero(), enemies: [], projs: [], pickups: [], parts: [], dust: [], fx: [], texts: [],
        amb: makeAmbient(th), phase: 'intro', phaseT: 0, waveIdx: -1, queue: [], spawnT: 0, spawnSide: 1,
        boss: null, egg: null, banner: null, cat: null, pet: null, cut: true, coins: 0, potUsed: false, camX: 0, lastCam: 0, shake: 0, kx: 0, ky: 0,
        hitstop: 0, slow: 1, slowT: 0, flash: 0, heartHit: 0, said: {}, flags: {}, cp: null, cmb: { n: 0, t: 0, best: 0, pop: 1, fade: 0, last: 0, coinT: 0 }, fxN: { ...FX_USES } }, o);
  const vw = VW / ZOOM; G.camX = vw >= WORLD_W ? (WORLD_W - vw) / 2 : clamp(G.hero.x - vw / 2, 0, WORLD_W - vw); G.lastCam = G.camX;
  state = 'play'; showScreen(null); Msg.clear(); Input.reset(); clearInterval(typeTimer);
  sfx('setSong', L.song); sfx('setBoss', false); sfx('ambience', L.amb || L.theme);
}
/* cp: continue from a checkpoint (skips the intro); without it the level starts from the beginning */
function startLevel(i, cp) {
  const L = LEVELS[i];
  if (!cp) checkpoint = null;
  newGame(L, { li: i, time: cp ? cp.time : 0, phase: cp ? 'checkpoint' : 'intro', coins: cp ? cp.coins : 0, potUsed: !!(cp && cp.pot), cp: cp || null });
  const h = G.hero;
  G.cat = i === 0 && !cp ? { x: h.x + 16, y: GROUND, face: -1, state: 'sit', t: 0, anim: 0 } : null;   // the cat only greets you at the start of level 1
  if (cp) { h.arrows = Math.max(12, cp.arrows || 0); if (cp.boss) placeBoss(); }   // full hearts, at least 12 arrows, the boss already waits
  if (L.theme !== 'forest') sfx('bell');
}
function makeHero() {
  return { x: 130, y: GROUND, vx: 0, vy: 0, w: 20, h: 44, face: 1, onGround: true, hp: 100, maxHp: 100, inv: 0, flash: 0, hurtT: 0,
    weapon: 'sword', arrows: 12, atk: null, combo: 0, comboT: 0, hitBuf: 0, atkCd: 0, hitList: [], lungeT: 0, runT: 0, spun: false,
    bow: null, bowCd: 0, bowRel: 0, lastAng: 0, block: false, blockT: 0, coyote: 0, jumpLock: false, jumpBuf: 0, relock: 0, runPhase: 0, landT: 0,
    dead: false, deadT: 0, petting: false, lit: { sword: false, bow: false }, hot: 0, unseen: 0, seenAt: -9, pw: null, pwEndT: -9, pwBy: '', fxFrom: { sword: -99, bow: -99 } };
}
function makeEnemy(type, x) {
  const d = ETYPES[type], L = G.L;
  const e = { type, x, y: GROUND, vx: 0, vy: 0, w: d.w, h: d.h, hp: d.hp * L.hm, maxHp: d.hp * L.hm, dmg: d.dmg * L.dm,
    speed: (d.speed || 0) * rand(0.92, 1.08) * (G.foeSpeed || 1), reach: d.reach, wind: d.wind, face: x < G.hero.x ? 1 : -1, onGround: true,
    state: 'walk', t: rand(0.3, 0.9), flash: 0, hpShow: 0, anim: rand(0, 10), fly: !!d.fly, armored: !!d.armored,
    arm: 0.8, shootT: rand(1.2, 2.2), diveT: rand(1.6, 3), flap: 0, aim: 0, def: d, alpha: 1 };
  if (e.fly) e.y = d.flyY ? rand(d.flyY[0], d.flyY[1]) : rand(120, 160);
  if (type === 'ghost') { e.alpha = 0; e.phased = true; e.ghostOn = true; e.fadeT = rand(2.2, 2.8); }   // ghosts fade in where they appear
  return e;
}
