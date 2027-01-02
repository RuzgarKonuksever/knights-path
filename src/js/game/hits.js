/* game/hits.js: hits on foes: damage, combo, blood and sparks, crumbling to dust */

/* ---------- damage to enemies ---------- */
const PUSH = { back: 0.45, hop: -55, hopHeavy: -110 };      // how far a hit throws a foe: a part of its kb, and a small hop
function damageEnemy(e, dmg, dir, src, hx, hy, o) {
  o = o || {}; if (e.takeHit) return e.takeHit(dmg, dir, src, hx, hy, o);   // another knight in a duel decides for himself
  if (e.invuln || e.gone || e.hidden || e.phased || e.state === 'dying' || G.phase === 'dying') return false;
  if (hx == null) { hx = e.x; hy = e.y - e.h / 2; }
  const front = Math.sign(G.hero.x - e.x) === e.face;
  if ((e.type === 'darkknight' && src === 'arrow' && !o.power && (e.state === 'walk' || e.state === 'guard' || e.state === 'recover') && front && Math.random() < 0.6) ||
      (e.def && e.def.block && !o.heavy && !o.crit && (e.state === 'walk' || e.state === 'rest') && front && Math.random() < e.def.block)) {
    e.state = e.type === 'darkknight' ? 'guard' : 'block'; e.t = 0.45; clang(hx, hy, '#efe2bd'); floatText(e.x, e.y - e.h - 8, 'Blocked!', '#e6dcc4');
    if (src === 'sword') G.hero.vx = -dir * 140; if (G.two && !G.two.lead) twoHit(G.two, e, 0, dir, src, { blocked: true });
    return 'blocked';
  }
  const crit = !!o.crit, far = G.two && !G.two.lead; if (crit) dmg *= 1.8;      // (far: the friend's game leads, it says when a foe falls)
  if (far) twoHit(G.two, e, dmg, dir, src, Object.assign({ kb: o.kb || (src === 'sword' ? 170 : 120) }, o)); e.hp = far ? Math.max(0.5, e.hp - dmg) : e.hp - dmg; e.flash = 0.11; e.hpShow = 2.2;
  if (src === 'sword' || src === 'arrow') addCombo(e);
  floatText(e.x + rand(-5, 5), e.y - e.h - 6, Math.round(dmg) + (crit ? '!' : ''), crit ? '#f2c35a' : '#efe6d2', crit ? 19 : o.heavy ? 14 : 12);
  impact(hx, hy, dir, src, crit, !!o.heavy, !!o.power);
  if (src === 'arrow') { if (!sfx('thunk', e.armored)) sfx('hit', e.armored, false); } else sfx('hit', e.armored, !!(o.heavy || crit));
  if (crit) sfx('crit');
  if (!e.boss) {
    const kb = (o.kb || (src === 'sword' ? 170 : 120)) * (e.def && e.def.light ? 1.2 : 1);
    e.vx = dir * kb * PUSH.back; if (!e.fly) { e.vy = o.heavy ? PUSH.hopHeavy : PUSH.hop; e.onGround = false; }
    e.state = 'stagger'; e.t = src === 'sword' ? (o.heavy ? 0.45 : 0.3) : 0.2;
  } else e.vx += dir * 25;
  if (!G.two) G.hitstop = Math.max(G.hitstop, src === 'sword' ? (o.heavy ? 0.1 : 0.055) + (crit ? 0.035 : 0) : crit ? 0.04 : 0.02);
  kick(dir, (o.heavy ? 4.5 : 2) + (crit ? 2 : 0) + (e.boss ? 1 : 0));
  if (e.hp <= 0) { killEnemy(e, dir); if (G.hero.unseen > 0) pwShow(G.hero); } else pwLand(e, src, dir, o.fx);
  return true;
}
/* ---------- hit combo: every sword or arrow hit adds 1; getting hurt or 3 s without a hit ends it; every 25th hit pays a coin ---------- */
function addCombo(e) {
  const k = G.cmb; if (!k) return;
  k.n++; k.t = 3; k.pop = 0; k.fade = 0; k.best = Math.max(k.best, k.n);
  if (k.n % 25 === 0) {
    G.coins += G.coinV || 1; k.coinT = 0.8; sfx('coin');
    for (let i = 0; i < 4; i++) part({ kind: 'star', x: e.x + rand(-10, 10), y: e.y - e.h - rand(2, 16), vy: rand(-30, -10), life: rand(0.3, 0.5), size: rand(3, 5), color: '#f0d890' });
  }
}
function breakCombo() { const k = G.cmb; if (!k) return; if (k.n >= 5) { k.last = k.n; k.fade = 0.45; } k.n = 0; k.t = 0; }
function comboTick(dt) {
  const k = G.cmb; k.pop += dt; k.fade = Math.max(0, k.fade - dt); k.coinT = Math.max(0, k.coinT - dt);
  if (k.n > 0) { k.t -= dt; if (k.t <= 0) breakCombo(); }
}
function impact(x, y, dir, src, crit, heavy, power, by) {   // by: the knight who hits, when it is not yours
  const sw = by ? by.kit.sword : heroSword(), who = by || G.hero, tc = rgbStr(sw.trail), n = heavy ? 12 : 7;
  burst(x, y, heavy ? 13 : crit ? 12 : 8, crit ? '#f6d27a' : power ? '#cdeeff' : src === 'sword' ? tc : '#efe6d2', heavy || crit ? 0.22 : 0.16);
  for (let i = 0; i < n; i++) part({ kind: 'spark', x, y, vx: dir * rand(60, 260) + rand(-70, 70), vy: rand(-210, 70), life: rand(0.14, 0.32), color: crit ? pick(['#f6d27a', '#ffefb0', '#e8a84a']) : pick(['#ffffff', '#f2ead8', tc]), grav: 620 });
  if (crit) { ringFx(x, y, 3, 18, '#f6d27a', 0.28); for (let i = 0; i < 8; i++) part({ kind: 'ember', x, y, vx: rand(-90, 90), vy: rand(-140, -30), life: rand(0.3, 0.6), size: 2, color: pick(['#f6d27a', '#e8b04a']), grav: 160 }); }
  if (heavy) { ringFx(x, y, 4, 16, '#fff6e0', 0.2); dust(who.x + who.face * 18, GROUND, 6, true); }
  lightW(x, y, crit ? 28 : 18, crit ? '#ffd27a' : '#fff4dc', crit ? 0.6 : 0.35);
}
function deathSound(t) {
  const d = ETYPES[t];
  if (d && d.die && sfx(d.die, d.dieArg)) return;
  if (t === 'wolf' || t === 'icewolf') { if (!sfx('wolfDie')) sfx('enemyDie'); }
  else if (d && d.fly) { if (!sfx('crowDie')) sfx('enemyDie'); }
  else if (!sfx('banditDie')) sfx('enemyDie');
}
function killEnemy(e, dir) {
  if (e.pw) pwEnd(e); if (G.two && G.two.lead) { twoSend(G.two, 'die', [e.no || 0, dir || 1]); G.two.map.delete(e.no); }
  if (e.boss) { startBossDeath(e); tally('bosses'); dayCount('bosses'); const id = BOSS_TROPHY[e.id || e.type]; if (id) award(id); return; }
  if (e.type === 'ghost') e.alpha = 1;   // crumbles fully visible
  e.gone = true; dissolve(e, dir || 1, false); deathSound(e.type);
  award('first'); tally('kills'); dayCount('foes'); if (e.type === 'wolf' || e.type === 'icewolf') tally('wolves'); else if (e.type === 'bandit' || e.type === 'archer') tally('bandits');
  if (Math.random() < 0.15) dropPickup('coin', e.x, e.y - e.h / 2);   // about every seventh foe has one
  const h = G.hero;
  if (h.hp < h.maxHp && Math.random() < 0.16) dropPickup('heart', e.x, e.y - e.h / 2);
  else if (Math.random() < (h.arrows < 6 ? 0.45 : 0.18)) dropPickup('arrows', e.x, e.y - e.h / 2);
}
/* enemies flash and crumble into pixel dust: the sprite is rendered offscreen and every
   pixel becomes a particle that waits its turn, then drifts away like ash */
const DIS = { cv: null, c: null };
function dissolve(e, dir, big) {
  if (!DIS.cv) { DIS.cv = mkCanvas(280, 230); DIS.c = DIS.cv.getContext('2d', { willReadFrequently: true }); }
  const c2 = DIS.c, W = 280, Hh = 230, ox = 140, oy = 205, ex = Math.round(e.x), ey = Math.round(e.y);
  c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, W, Hh); c2.setTransform(1, 0, 0, 1, ox - ex, oy - ey);
  const fl = e.flash, hid = e.hidden; e.flash = 0; e.hidden = false;
  try { drawEnemy(c2, e); } catch (err) { /* nothing to crumble */ }
  e.flash = fl; e.hidden = hid; c2.setTransform(1, 0, 0, 1, 0, 0);
  let d; try { d = c2.getImageData(0, 0, W, Hh).data; } catch (err) { return; }
  let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++;
  if (!n) return;
  const cap = big ? 1300 : 560, stride = Math.max(1, Math.ceil(n / cap)), sz = big && stride > 1 ? 2 : 1, span = e.w + 24;
  let k = 0;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (d[i + 3] <= 200 || k++ % stride) continue;
    const wx = x - ox + ex, wy = y - oy + ey, u = clamp(((wx - e.x) * dir) / span + 0.5, 0, 1), r = d[i], g = d[i + 1], b = d[i + 2];
    G.dust.push({ x: wx, y: wy, vx: dir * rand(10, 46) + rand(-14, 14), vy: rand(-46, -8), col: 'rgb(' + r + ',' + g + ',' + b + ')',
      col2: 'rgb(' + ((r + 190) >> 1) + ',' + ((g + 182) >> 1) + ',' + ((b + 168) >> 1) + ')', delay: 0.06 + u * (big ? 0.7 : 0.3) + Math.random() * 0.08,
      life: rand(0.45, 0.95), max: 0, sz, born: G.t });
  }
  if (G.dust.length > 2600) G.dust.splice(0, G.dust.length - 2600);
}
function updateDust(dt) {
  for (const p of G.dust) {
    if (p.delay > 0) { p.delay -= dt; continue; }
    if (!p.max) p.max = p.life;
    p.life -= dt; p.vx += 26 * dt; p.vy -= 24 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  }
  G.dust = G.dust.filter((p) => p.delay > 0 || p.life > 0);
}
function drawDust(c) {
  for (const p of G.dust) {
    if (p.delay > 0) { c.fillStyle = G.t - p.born < 0.07 ? '#fbf6ec' : p.col; c.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz); continue; }
    const k = clamp(p.life / p.max, 0, 1); c.globalAlpha = k; c.fillStyle = k > 0.65 ? p.col : p.col2; c.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz);
  }
  c.globalAlpha = 1;
}
