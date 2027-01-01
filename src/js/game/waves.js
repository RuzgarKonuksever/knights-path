/* game/waves.js: the course of a land: waves, the entrance of the boss, checkpoints; how to add a boss */

/* =====================================================================
   BOSSES & LEVEL FLOW — waves, boss intros (ogre stomps in, dark knight
   appears in smoke, dragon hatches from an egg), victory with the cat
   =====================================================================
   HOW A BOSS PLUGS IN (the ids, names and entrance lines are in LEVELS in core/lands.js):
   1. BOSSDEF[id] below: size, hp and dmg. A boss missing from BOSSDEF plays as its stand-in from BOSS_STANDIN.
   2. the AI switch: updateEnemy() in game/enemies.js ("case 'ogre': aiOgre(e, dt)") - add "case 'id': aiId(e, dt)".
      An AI must handle the states 'ready' and 'roar' (continuing from the boss checkpoint, see bossRoar)
      and call bossReady(e) when the fight starts. G.phase is 'bossIntro' until then.
   3. the draw switch: drawEnemy() in game/draw.js ("case 'ogre': drawOgre(c, e)") - add the draw function.
   4. the intro: startBoss() below picks the entrance (egg, smoke or walk-in; the Northern Journey bosses use
      NB_ENTER / NB_INIT, NB_PLACE, NB_ROAR, NB_HALF, NB_DIE in game/bosses/northern.js). placeBoss() places it for a
      continued fight. The entrance line is said with sayBossLine().
      Their projectiles are kind 'bk' (bossProj in game/bosses/projectiles.js, drawBossProj in art/bosses/projectiles.js).
   5. the portrait: PORTRAITS[id] in art/people/portraits.js (a 20x20 face; placeholders are there now).
   Trophies per boss: BOSS_TROPHY in core/trophies.js. Boss sounds: sfx('golem'), sfx('troll') ... (guarded).
   ===================================================================== */
/* hp climbs gently from land to land (the Iron sword can win every fight; bought swords just make it quicker) */
const BOSSDEF = { ogre: { w: 56, h: 88, hp: 230, dmg: 18 }, darkknight: { w: 28, h: 60, hp: 320, dmg: 14 }, dragon: { w: 100, h: 56, hp: 430, dmg: 14 },
  golem: { w: 60, h: 92, hp: 330, dmg: 15 }, icetroll: { w: 56, h: 86, hp: 350, dmg: 14 }, icespider: { w: 72, h: 38, hp: 360, dmg: 13 },
  necromancer: { w: 24, h: 58, hp: 330, dmg: 12 }, witch: { w: 22, h: 50, hp: 360, dmg: 12 }, minotaur: { w: 48, h: 84, hp: 400, dmg: 14 },
  shadowking: { w: 28, h: 68, hp: 520, dmg: 13 } };
/* a boss that is not built yet can fight as one of the old ones (all ten are built now) */
const BOSS_STANDIN = {};
const bossType = (id) => (BOSSDEF[id] ? id : BOSS_STANDIN[id] || 'ogre');
function makeBoss(id) {
  const type = bossType(id), d = BOSSDEF[type], L = G.L;
  const b = { type, id, boss: true, name: L.bossName, x: WORLD_W + 70, y: GROUND, vx: 0, vy: 0, w: d.w, h: d.h, hp: d.hp, maxHp: d.hp,
    dmg: d.dmg * L.dm, face: -1, onGround: true, state: 'enter', t: 0, flash: 0, hpShow: 0, anim: 0, arm: 1.2, invuln: true,
    slamT: rand(4, 6), dashT: 2, leapT: 4, waveT: 2, phase2: false, armored: type === 'darkknight' || type === 'golem' || type === 'shadowking', flap: 0, mouth: 0, headY: 0, stepT: 0, enterDir: -1 };
  if (NB_INIT[type]) NB_INIT[type](b);
  return b;
}
function sayBossLine() { say(G.L.bossLine || 'bossAppear'); }
function smoke(x, y, n) {
  for (let i = 0; i < n; i++) part({ kind: 'puff', x: x + rand(-14, 14), y: y - rand(0, 60), vx: rand(-30, 30), vy: rand(-70, -20), life: rand(0.5, 0.9), size: rand(2, 4), grow: rand(6, 12), color: pick(['#2a2628', '#3a3436', '#221e20']), drag: 1.5, grav: -10 });
  if (Math.random() < 0.6) part({ kind: 'ember', x: x + rand(-14, 14), y: y - rand(5, 60), vx: rand(-20, 20), vy: rand(-60, -20), life: rand(0.4, 0.8), size: 1, color: pick(['#c0503a', '#e08a5a', '#8a2a20']) });
}

/* ---------- level flow ---------- */
function updatePhase(dt) {
  const L = G.L;
  if ((G.phase === 'intro' || G.phase === 'checkpoint') && Trans.blocking) return;   // wait until the clouds have cleared
  G.phaseT += dt; const t = G.phaseT;
  const gb = G.boss; G.gloom = approach(G.gloom || 0, gb && gb.gloom && gb.state !== 'dying' ? 1 : 0, dt * 0.7);   // the Shadow King's darkness
  switch (G.phase) {
    case 'intro':
      if (t > 0.3 && !G.flags.hello) { G.flags.hello = true; say('levelStart'); }
      if (t > 0.6 && !G.flags.pet) { G.flags.pet = true; startPet(); }
      if (G.flags.pet && !G.pet && G.cut) { G.cut = false; if (G.li === 0 && !save.tutorial) { save.tutorial = true; persist(); say(touchMode ? 'tutorial' : 'tutorialKeys', { left: keyFor('left'), right: keyFor('right'), jump: keyFor('jump'), block: keyFor('block'), hit: keyFor('hit') }); } }
      if (t > (G.cat ? 3.5 : 2.2)) startWave(0);
      break;
    case 'checkpoint': {   // continuing after a defeat: no intro, straight back into the wave or the boss fight
      const cp = G.cp;
      if (!G.flags.hello) { G.flags.hello = true; G.cut = false; say(cp.boss ? 'checkpointBoss' : 'checkpoint', { w: cp.wave + 1 }); }
      if (!cp.boss) { if (t > 0.5) startWave(cp.wave); }
      else if (t > 0.2 && !G.flags.roar) { G.flags.roar = true; bossRoar(G.boss); }
      break;
    }
    case 'wave': {
      G.spawnT -= dt; const alive = G.enemies.filter((e) => !e.boss).length;
      if (!alive) G.spawnT = Math.min(G.spawnT, 0.45);   // nobody left to fight: the next foe comes right away
      if (G.queue.length && G.spawnT <= 0 && alive < L.maxAlive) { spawnNext(alive); G.spawnT = rand(0.7, 1.2); }
      if (!G.queue.length && alive === 0) { G.phase = 'waveClear'; G.phaseT = 0; sfx('waveClear'); say('waveClear'); supplies(); }
      break;
    }
    case 'waveClear': if (t > 3.0) { if (G.waveIdx + 1 < L.waves.length) startWave(G.waveIdx + 1); else startBoss(); } break;
    case 'boss': {
      const b = G.boss;
      if (b && !b.phase2 && b.hp <= b.maxHp * 0.5) { b.phase2 = true; say('bossHalf'); if (NB_HALF[b.type]) NB_HALF[b.type](b); else sfx('roar', b.type === 'dragon' ? 'dragonShort' : b.type); G.shake = Math.max(G.shake, 6); }
      break;
    }
    case 'victory': updateVictory(); break;
    case 'ending': updateEnding(dt); break;
    case 'dying': if (t > 2.2) finishLevel(false); break;   // long enough to see the knight fall (updateDeath)
  }
}
function startWave(i) {
  G.waveIdx = i; G.phase = 'wave'; G.phaseT = 0; G.queue = G.L.waves[i].slice(); G.spawnT = 0.9; G.cut = false; setCheckpoint(false);
  sfx('horn'); say('waveStart', { w: i + 1 });
  if (i === 1 && !save.moveTip) { save.moveTip = true; persist(); say('moveTip'); }   // the special moves, told once
  if (i === 0) scareCat();
}
/* foes come from the world's ends; into an empty arena they appear just out of sight instead, so there is no long walk in */
function spawnNext(alive) {
  const type = G.queue.shift(), h = G.hero; G.spawnSide = -G.spawnSide;
  const near = (s) => clamp(s < 0 ? G.camX - 30 : G.camX + VW + 30, 24, WORLD_W - 24);
  let x = alive ? (G.spawnSide < 0 ? 24 : WORLD_W - 24) : near(G.spawnSide);
  if (Math.abs(x - h.x) < 170) x = alive ? (x < WORLD_W / 2 ? WORLD_W - 24 : 24) : near(-G.spawnSide);
  const e = makeEnemy(type, x); G.enemies.push(e); puff(e.x, e.y - e.h / 2, 7, G.th.dust); sfx('poof');
  const sd = ETYPES[type].spawn; if (sd && Math.random() < (type === 'crow' ? 1 : 0.5)) sfx(sd);
}
function startBoss() {
  G.phase = 'bossIntro'; G.phaseT = 0; sfx('setBoss', true); setCheckpoint(true);
  const L = G.L, h = G.hero;
  const type = bossType(L.boss);   // a new boss's entrance goes here (see the notes at the top)
  if (type === 'dragon') { G.egg = { x: clamp(h.x + (h.x < WORLD_W / 2 ? 230 : -230), 120, WORLD_W - 120), y: -90, vy: 0, landed: false, wob: 0, stage: 0, glow: 0, lt: 0 }; say('dragonEgg'); return; }
  const b = makeBoss(L.boss); G.boss = b; G.enemies.push(b);
  if (NB_ENTER[type]) { NB_ENTER[type](b, h); return; }   // the Northern Journey bosses say their line during their own entrance
  if (type === 'darkknight') { b.x = clamp(h.x + (h.x < WORLD_W / 2 ? 240 : -240), 80, WORLD_W - 80); b.state = 'appear'; b.t = 0; b.hidden = true; b.face = Math.sign(h.x - b.x) || -1; }
  else { b.enterDir = h.x > WORLD_W / 2 ? 1 : -1; b.x = b.enterDir > 0 ? -70 : WORLD_W + 70; b.state = 'enter'; }
  sayBossLine();
}
function bossBanner(b, t0) { G.banner = { text: b.name, sub: 'Boss', t: t0 || 0 }; b.showHud = true; }   // t0 > 0: a shorter flash
function bossReady(b) { b.invuln = false; b.showHud = true; G.phase = 'boss'; G.phaseT = 0; }

/* ---------- checkpoints: the start of every wave and of the boss intro (kept until the level is won or started over) ---------- */
function setCheckpoint(boss) { if (G.mode !== 'level') return; checkpoint = { li: G.li, wave: G.waveIdx, boss, coins: G.coins, time: G.time, arrows: G.hero.arrows, pot: G.potUsed }; }
/* continuing at the boss checkpoint skips the entrance: the boss already stands (or flies) in the arena */
function placeBoss() {
  const h = G.hero, b = makeBoss(G.L.boss); G.boss = b; G.enemies.push(b);
  b.x = clamp(h.x + (h.x < WORLD_W / 2 ? 240 : -240), 80, WORLD_W - 80); b.face = Math.sign(h.x - b.x) || -1; b.state = 'ready';
  if (b.type === 'dragon') { b.landed = false; b.tx = b.x; b.ty = b.y = DRAKE_Y + 26; }   // flying, in sight below the King's scroll
  if (NB_PLACE[b.type]) NB_PLACE[b.type](b, h);
}
/* the short beat before a continued boss fight: one roar (the dark knight laughs) and a quick banner, then it attacks after 1 s */
function bossRoar(b) {
  sfx('setBoss', true); b.state = 'roar'; b.t = 1.0; b.showHud = true;
  if (b.type !== 'dragon') bossBanner(b, 1.0);   // the banner would hide the flying dragon
  if (b.type === 'darkknight') { sfx('laugh'); return; }
  const r = NB_ROAR[b.type]; if (r) { sfx(r[0], r[1]); G.shake = r[2]; return; }
  sfx('roar', b.type); G.shake = 10; buzz(100); if (b.type === 'dragon') b.mouth = 1;
}
