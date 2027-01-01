/* game/bosses/northern.js: what the bosses of the later lands have in common: entrance, half health, puffs of dust and ice */

/* =====================================================================
   THE NORTHERN JOURNEY BOSSES — brains, entrances and attacks (their art is in art/bosses/).
   Every attack has a tell (a wind-up pose, a glow, a sound or a mark on the ground) and can be
   escaped with a roll, a jump or the shield. Each one turns nastier at half health (NB_HALF).
   ===================================================================== */
const KING_DEF = { block: 0.3 };   // the Shadow King parries: damageEnemy turns a blocked cut into his 'block' state
const ICE_TOP = 96, CEIL_Y = 128;  // where the icicles hang; the cave roof the spider crawls along
ETYPES.spiderling = { w: 16, h: 10, hp: 14, dmg: 7, speed: 150, crouch: 0.4, leap: -240, lunge: 300, light: true, cry: 'web', die: 'leech' };
const NB_INIT = {
  golem(b) { b.arm = 1.3; b.armB = 1.45; b.steamT = 3; b.slamT = rand(3.5, 5); },
  icetroll(b) { b.arm = 1; b.throwT = 2.5; b.stompT = 5; b.ballT = 3; },
  icespider(b) { b.webT = 2; b.climbT = rand(6, 8); b.broodT = 99; },
  necromancer(b) { b.lit = [0, 0, 0, 0]; b.alpha = 0; b.rise = 0; b.sumT = 4; b.tpT = 6; b.spikeT = 3; b.hurtAcc = 0; b.torch = 0; },
  witch(b) { b.potT = 1.5; b.crowT = 6; b.hexT = 4; b.minT = 99; },
  minotaur(b) { b.arm = 0.8; b.chargeT = 3; b.poundT = 6; },
  shadowking(b) { b.arm = 0.6; b.lungeT = 3; b.def = KING_DEF; b.handT = 2; b.sdashT = 4; }
};
const NB_ENTER = {   // startBoss: where and how each one makes its entrance (state 'enter')
  golem(b, h) { b.x = clamp(h.x + (h.x < WORLD_W / 2 ? 220 : -220), 90, WORLD_W - 90); b.y = -150; b.vy = 0; b.onGround = false; b.wake = 0; b.crouch = 0.8; b.face = Math.sign(h.x - b.x) || -1; },
  icetroll(b, h) { b.enterDir = h.x > WORLD_W / 2 ? 1 : -1; b.face = b.enterDir; b.x = b.enterDir > 0 ? -60 : WORLD_W + 60; b.vy = -712; b.vx = ((b.enterDir > 0 ? 190 : WORLD_W - 190) - b.x) / 0.95; b.onGround = false; },
  icespider(b, h) { b.x = clamp(h.x + (h.x < WORLD_W / 2 ? 230 : -230), 90, WORLD_W - 90); b.y = 40; b.dangle = true; b.face = Math.sign(h.x - b.x) || -1; },
  necromancer(b, h) { b.torch = farTorch(h.x); b.x = torchStand(b.torch); b.phased = true; b.face = Math.sign(h.x - b.x) || -1; },
  witch(b, h) { b.tx = clamp(h.x + (h.x < WORLD_W / 2 ? 230 : -230), 70, WORLD_W - 70); b.fx0 = b.tx > h.x ? WORLD_W + 40 : -40; b.x = b.fx = b.fx0; b.fy = 200; b.crows = true; b.phased = true; b.alpha = 0; },
  minotaur(b, h) { b.enterDir = h.x > WORLD_W / 2 ? 1 : -1; b.face = b.enterDir; b.x = b.enterDir > 0 ? -70 : WORLD_W + 70; },
  shadowking(b, h) { b.x = clamp(h.x + (h.x < WORLD_W / 2 ? 220 : -220), 80, WORLD_W - 80); b.alpha = 0; b.draw = 0; b.phased = true; b.face = Math.sign(h.x - b.x) || -1; }
};
const NB_PLACE = {   // placeBoss: already standing in the arena for a continued fight
  golem(b) { b.wake = 1; b.crouch = 0; },
  icespider(b) { b.y = GROUND; b.dangle = false; b.ceil = false; },
  necromancer(b, h) { b.torch = farTorch(h.x); b.x = torchStand(b.torch); b.lit = [1, 1, 1, 1]; b.alpha = 1; b.rise = 1; },
  witch(b) { b.crows = false; b.alpha = 1; },
  shadowking(b) { b.alpha = 1; b.draw = 1; }
};
const NB_ROAR = { golem: ['golem', 0, 8], icetroll: ['troll', 0, 10], icespider: ['spider', 0, 4], necromancer: ['necro', 'chant', 3], witch: ['witch', 0, 0], minotaur: ['minotaur', 0, 8], shadowking: ['king', 0, 4] };
const NB_DIE = { golem: 'golem', icetroll: 'troll', icespider: 'spider', necromancer: 'ghostDie', witch: 'witch', minotaur: 'minotaur', shadowking: 'shadow' };
const NB_HALF = {   // half health (from updatePhase)
  golem(b) { b.rageQ = true; },     // overheats as soon as it is free
  icetroll(b) { b.rageQ = true; },
  icespider(b) { b.broodT = 0; sfx('spider'); },
  necromancer(b) { b.sumT = 0; b.tpT = 0; b.spikeT = 2.5; sfx('necro'); G.flash = 0.25; for (let i = 0; i < N_TORCH.length; i++) flareTorch(i, true); },
  witch(b) { b.minT = 16; sfx('witch'); crowsJoin(); },
  minotaur(b) { b.rageQ = true; },
  shadowking(b) { b.state = 'transform'; b.t = 0; b.invuln = true; b.def = null; b.vx = 0; b.crouch = false; b.gloom = 1; b.hitDone = true; sfx('phase'); G.shake = 8; G.projs = G.projs.filter((p) => p.kind === 'harrow'); }
};

function nbFace(e) { e.face = Math.sign(G.hero.x - e.x) || e.face; }
function nbHit(e, box, dmg, o) { if (e.hitDone || G.hero.dead || !rectsHit(box, hRect(G.hero))) return false; e.hitDone = true; return hurtHero(dmg, e.x, o); }
/* 'ready' / 'roar': a continued fight (and the walk-in entrances) end in a short roar, then the fight starts */
function nbHold(e, dt, next, t) {
  if (e.state !== 'ready' && e.state !== 'roar') return false;
  e.vx = approach(e.vx || 0, 0, 900 * dt); nbFace(e);
  if (e.state === 'roar' && (e.t -= dt) <= 0) { e.state = next; e.t = t; bossReady(e); }
  return true;
}
function bp(bk, o) { o.kind = 'bk'; o.bk = bk; if (o.vx == null) o.vx = 0; if (o.vy == null) o.vy = 0; if (o.life == null) o.life = 4; G.projs.push(o); return o; }
function steam(x, y, n, vx) { for (let i = 0; i < n; i++) part({ kind: 'puff', x: x + rand(-4, 4), y: y + rand(-4, 4), vx: (vx || 0) + rand(-20, 20), vy: rand(-60, -20), life: rand(0.4, 0.8), size: rand(1.5, 3), grow: rand(6, 10), color: pick(['#e6eaea', '#d2d8da', '#c0c8ca']), drag: 2, grav: -30 }); }
function bits(x, y, n, cols, sp) { sp = sp || 1; for (let i = 0; i < n; i++) part({ kind: 'px', x: x + rand(-6, 6), y: y - rand(0, 8), vx: rand(-180, 180) * sp, vy: rand(-280, -60) * sp, life: rand(0.5, 0.9), size: 2, color: pick(cols), grav: 800 }); }
function snowBurst(x, n) { bits(x, GROUND - 4, n, ['#ffffff', '#e6f4fa', '#c8e4f0']); puff(x, GROUND - 8, Math.ceil(n / 3), '#eef6fa', true); }
function frostBreath(e) { part({ kind: 'puff', x: e.x + e.face * 34, y: e.y - 56, vx: e.face * rand(40, 90), vy: rand(-20, 10), life: 0.6, size: 2, grow: 8, color: '#e8f4fa', drag: 2 }); }
