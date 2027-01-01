/* game/victory.js: the boss falls, the cat comes home, the land is won or lost */

/* ---------- boss defeat, victory, the cat comes home ---------- */
function startBossDeath(e) {
  e.state = 'dying'; e.dyingT = 1.5; e.invuln = true; e.vx = 0; e.mouth = 0.6;
  G.phase = 'bossDying'; G.phaseT = 0; G.slow = 0.45; G.slowT = 1.3; G.shake = 8; Msg.clear();
  e.phased = false; e.hidden = false; e.alpha = 1; e.crows = false; e.curl = 0; e.rise = 1; e.dizzy = false; e.hold = 0; G.hero.webT = 0;   // whatever form it was in, it falls as itself
  if (e.ceil || (e.y < GROUND && e.type !== 'dragon' && e.type !== 'shadowking')) { e.ceil = false; e.dangle = false; e.fallDie = true; e.vy = 0; }
  if (!(NB_DIE[e.type] && sfx(NB_DIE[e.type]))) sfx('roar', e.type === 'dragon' ? 'dragonShort' : 'die');
  for (const m of G.enemies) if (!m.boss && !m.gone) { m.gone = true; dissolve(m, Math.sign(m.x - e.x) || 1, false); }
  G.projs = G.projs.filter((p) => p.kind === 'harrow');
}
function updateBossDying(e, dt) {
  e.dyingT -= dt; e.flash = ((e.dyingT * 16) | 0) % 2 ? 0.05 : 0;
  if (e.type === 'dragon' && e.y < GROUND) { e.y = Math.min(GROUND, e.y + 170 * dt); if (e.y >= GROUND) e.landed = true; }
  if (e.fallDie && e.y < GROUND) { e.vy = (e.vy || 0) + 1400 * dt; e.y = Math.min(GROUND, e.y + e.vy * dt); if (e.y >= GROUND) { G.shake = Math.max(G.shake, 8); dust(e.x, GROUND, 14, true); } }
  if (Math.random() < 0.4) part({ kind: 'ember', x: e.x + rand(-e.w / 2, e.w / 2), y: e.y - rand(0, e.h), vx: rand(-30, 30), vy: rand(-80, -20), life: rand(0.4, 0.8), size: 2, color: pick(['#f4ead2', '#f6d27a', '#e8a07a']) });
  if (Math.random() < 0.2) burst(e.x + rand(-e.w / 2, e.w / 2), e.y - rand(0, e.h), 6, '#fff4dc', 0.16);
  if (e.dyingT > 0) return;
  e.flash = 0; dissolve(e, -G.hero.face || 1, true);
  e.gone = true; G.flash = 0.8; G.shake = 12; sfx('explode'); buzz(150);
  ringFx(e.x, e.y - e.h / 2, 8, 70, '#f4ead2', 0.5);
  for (let i = 0; i < 26; i++) part({ kind: 'ember', x: e.x, y: e.y - e.h / 2, vx: rand(-260, 260), vy: rand(-320, 60), life: rand(0.5, 1.1), size: 2, color: pick(['#fff4c2', '#f6d27a', '#e8a07a', '#ffffff']), grav: 300 });
  for (let i = 0; i < 5; i++) dropPickup('coin', e.x, e.y - e.h / 2, rand(-260, 260), rand(-460, -200));
  G.phase = 'victory'; G.phaseT = 0; G.boss = null; sfx('setBoss', false); sfx('victory');
}
function catReturn() {
  const h = G.hero;
  const k = G.cat || (G.cat = { x: 0, y: GROUND, face: 1, state: 'gone', t: 0, anim: 0 });
  k.x = Math.max(-30, G.camX - 30); k.y = GROUND; k.state = 'return'; k.t = 0; k.hop = null; k.face = 1;
  let tx = h.x - 16; if (tx < 16) tx = h.x + 16;
  k.tx = tx; k.ty = h.onGround ? h.y : GROUND; sfx('meow', false);
}
function updateVictory() {
  const t = G.phaseT, h = G.hero, f = G.flags;
  if (G.li !== LEVELS.length - 1) { if (t > 3.2) finishLevel(true); return; }   // Kitty comes home after the last land only
  if (t > 0.9 && !f.catBack) { f.catBack = true; G.catScene = true; catReturn(); }
  const k = G.cat;
  if (f.catBack && !f.petEnd) {
    if (!f.petStarted && k && k.state === 'sit' && h.onGround && Math.abs(h.vx) < 5) { f.petStarted = true; say('catReturns'); startPet(); }
    if (f.petStarted && !G.pet) { f.petEnd = true; f.endT = t; }
  }
  if ((f.petEnd && t - f.endT > 1.2 && !Msg.cur && !Msg.q.length) || t > 16) startEnding();   // let Kitty finish her line, then the ending
}
function finishLevel(win) {
  if (state !== 'play') return;
  if (G.finish) { G.finish(win); return; }
  const i = G.li, L = G.L, h = G.hero, combo = G.cmb.best, bc = save.bestCombo || (save.bestCombo = [0, 0, 0]), rec = bc[i] || 0;
  if (combo > rec) bc[i] = combo;   // the best hit combo per level (kept after a defeat too)
  if (win) {
    const hpOk = h.hp >= h.maxHp * 0.5, parOk = G.time <= L.par, stars = 1 + (hpOk ? 1 : 0) + (parOk ? 1 : 0);
    save.stars[i] = Math.max(save.stars[i] || 0, stars); G.paid = addCoins(G.coins);
    if (i + 1 < LEVELS.length) save.unlocked = Math.max(save.unlocked, i + 2);
    if (!deathCount[i] && (G.lowHp == null || G.lowHp > h.maxHp - HEART_HP)) award('untouch');
    if (i === LEVELS.length - 1) award('hero');
    if (L.boss === 'dragon' && !G.potUsed) award('nopot');   // the dragon's land without a potion
    if (save.coins >= 300) award('rich');
    persist(); deathCount[i] = 0; checkpoint = null;
    showResult({ win: true, level: i, stars, hpOk, parOk, coins: G.paid, time: G.time, combo, rec });
  } else { deathCount[i]++; if (combo > rec) persist(); showResult({ win: false, level: i, deaths: deathCount[i], combo, rec }); }
}
