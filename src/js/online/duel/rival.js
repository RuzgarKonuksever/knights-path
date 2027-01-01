/* online/duel/rival.js: the other knight: he moves as the other side or the computer says */

/* ---------- the rival: the same body as mine, moved by the other side or by the computer ---------- */
function dlRival(D) {
  return Object.assign(makeHero(), { type: 'rival', fly: true, hpShow: 0, anim: 0, pots: 0, kit: D.kit, takeHit: dlTakeHit, draw: (c, e) => { if (!(e.unseen > 0)) drawFighter(c, e, e.kit); }, update: (e, dt) => {
    for (const k of DL_TICKS) if (e[k] > 0) e[k] = Math.max(0, e[k] - dt);
    if (e.dead) { dlLie(e, dt); return; } if (e.pw) pwStep(e, dt, D.link ? dlTick : dlBurn); if (e.dead) return;
    if (D.link) dlUnseen(D, e, !!D.net && !!(D.net.f & 2048) && T - D.veilT < FX.shade.time + 0.7); if (!(e.unseen > 0)) D.seenX = e.x; const n = [G.parts.length, G.fx.length, G.shake];
    if (D.link) dlFollow(D, e, dt); else dlBody(e, dlHeld(e, G.phase === 'fight' ? dlThink(D.mind, e, G.hero, dt) : DL_IDLE), dt);
    if (e.unseen > 0) { G.parts.length = Math.min(G.parts.length, n[0]); G.fx.length = Math.min(G.fx.length, n[1]); G.shake = Math.min(G.shake, n[2]); }   // no dust, no trail of his blade
    if (e.onGround && Math.abs(e.vx) > 25) e.runPhase += Math.abs(e.vx) * dt * 0.075; e.h = e.block || e.roll ? 32 : 44;
  } });
}
function dlHeld(e, inp) {   // the computer knight in the storm: he can walk, but not fight; in the ice nothing at all
  const id = e.pw ? e.pw.id : ''; if (id !== 'ice' && id !== 'storm') return inp; e.atk = e.bow = null; e.hitBuf = 0; if (id === 'ice') { e.roll = null; e.block = false; return DL_IDLE; } return Object.assign({}, inp, { hit: false, hitHeld: false, swap: false, roll: 0, y: 0 });
}
function dlLie(e, dt) { e.deadT += dt; e.vx = approach(e.vx, 0, (e.downT ? 900 : 400) * dt); physics(e, dt, true); e.x = clamp(e.x, 12, WORLD_W - 12); if (e.onGround || e.downT) updateDeath(e, dt); }
const DL_TICKS = ['inv', 'hurtT', 'landT', 'atkCd', 'comboT', 'bowCd', 'bowRel', 'rollCd'];
const DL_SOFT = { ahead: 0.24, x: 9, y: 16 };   // how long (s) he goes on without news, and how fast he is pulled to where he should be
/* he moves on from his last state the way he was going, and every new state pulls him softly to where he really is. Only a big gap makes him jump there */
function dlFollow(D, R, dt) {
  const S = D.net; D.lag = clamp((D.link.rtt || 60) / 2000, 0, 0.15); if (!S || S.t < 0) return;
  const old = Math.max(0, T - S.t - D.off) + D.lag, far = D.lag + DL_SOFT.ahead, on = old < far, k = Math.min(old, far), gr = !!(S.f & 2), air = !R.onGround;
  let x = clamp(S.x + S.vx * k, 12, WORLD_W - 12), y = S.y, vy = 0; if (!gr) { y = Math.min(GROUND, S.y + S.vy * k + GRAV * k * k / 2); vy = y >= GROUND ? 0 : S.vy + GRAV * k; }
  if (D.flyT > 0) { D.flyT -= dt; physics(R, dt, true); R.x = clamp(R.x, 12, WORLD_W - 12); }   // knocked back by my hit: he flies at once, his own side will say so in a moment
  else {
    const ex = x - R.x, ey = y - R.y;
    if (Math.abs(ex) > 130 || Math.abs(ey) > 150) { R.x = x; R.y = y; }
    else { if (on) { R.x += S.vx * dt; if (!gr) R.y += vy * dt; } R.x += (x - R.x) * (1 - Math.exp(-dt * DL_SOFT.x)); R.y = Math.min(GROUND, R.y + (y - R.y) * (1 - Math.exp(-dt * DL_SOFT.y))); }
    R.x = clamp(R.x, 12, WORLD_W - 12); R.vx = on ? S.vx : 0; R.vy = vy; R.onGround = gr || y >= GROUND; if (R.onGround && GROUND - R.y < 1) R.y = GROUND;
  }
  dlPose(R, S, dt, air);
  if (R.atk) { if (S.n === D.seen && S.ph > R.atk.ph) { if (S.ph === 2) R.onGround = true; R.atk.ph = Math.min(S.ph, 1); } if (!(S.f & 256) && S.n >= D.seen && R.atk.t > 0.1 && R.atk.ph < 2) { R.atk = null; return; } dlSwing(R, dt, false); }
}
/* the rest of his body follows what he reports: landing, where he looks, weapon, shield, roll, bow */
function dlPose(R, S, dt, air) {
  if (air && R.onGround) { dust(R.x, R.y, 6, true); R.landT = 0.12; }
  if (!R.atk) R.face = S.f & 1 ? 1 : -1; R.weapon = S.f & 4 ? 'bow' : 'sword'; R.block = !!(S.f & 8); if (S.f & 128) R.hurtT = Math.max(R.hurtT, 0.05); if (S.f & 64) R.inv = Math.max(R.inv, 0.05);
  R.lit.sword = R.lit.bow = !!(S.f & 1024); R.hot = approach(R.hot, S.f & 1024 ? 1 : 0, dt * 5);
  if (S.f & 32) { if (!R.roll) { R.roll = { t: S.rt, dir: R.face }; R.atk = R.bow = null; sfx('dash'); dust(R.x, R.y, 6, true); } } else if (R.roll && R.roll.t > 0.12) R.roll = null;
  if (R.roll && (R.roll.t += dt) >= ROLL_T) R.roll = null;
  if (S.f & 512) { if (!R.bow) { R.bow = { ang: S.ang, pow: 0, full: false }; sfx('draw'); } const B = R.bow; B.ang += (S.ang - B.ang) * (1 - Math.exp(-dt * 18)); B.pow = S.pow; dlFull(R); } else R.bow = null;
}
function dlFull(R) { const B = R.bow; if (B.pow < 0.97 || B.full) return; B.full = true; const o = bowOrigin(R, B.ang); burst(o.x, o.y, 7, '#cdeeff', 0.2); }   // the string is all the way back: a warning
/* a strike of the rival: how it looks, and for the computer knight (own) also where it goes and whom it hits. The same clock as updateSwing and updateMove */
function dlSwing(R, dt, own) {
  const a = R.atk, S = SWING[a.st], p = (a.t += a.st === SPIN && R.onGround ? dt * 2.5 : dt) / a.dur;
  if (a.st === PUNCH) {
    if (a.ph === 0) {
      if (own) { R.vx = approach(R.vx, 0, 700 * dt); if (R.vy > -170 || GROUND - R.y > 64) { a.hang += dt; R.vy = approach(R.vy, -20, 3600 * dt); } dlReach(R, S.dmg, -34, 34, -74, -18); }
      if (own ? a.hang > 0.1 || a.t > 0.36 : a.t > 0.42) { a.ph = 1; if (own) R.vy = 820; sfx('dash'); }
    } else if (a.ph === 1) {
      if (own) { R.vx = 0; R.vy = Math.max(R.vy, 820); dlReach(R, S.dmg, -20, 20, -30, 16); }
      if (R.onGround && GROUND - R.y < 6) { a.ph = 2; a.t = 0; punchFx(R); if (own) dlQuake(R); }
    } else if (a.t >= a.dur) { R.atk = null; R.atkCd = 0.05; }
    return;
  }
  if (!a.fired && p >= S.wind) { a.fired = true; swingFx(R, a.st, R.kit.sword); if (own) { if (S.lunge) { R.vx = R.face * S.lunge; R.lungeT = a.st === STAB ? 0.18 : 0.13; } else if (a.st === SPIN) R.vy = Math.min(R.vy, -150); } }
  if (own && p >= S.wind && p <= S.wind + S.sweep + (a.st < STAB ? 0.08 : 0)) { if (a.st === SPIN) dlReach(R, S.dmg, -S.reach, S.reach, -S.top, 14); else dlReach(R, S.dmg, -6, S.reach, -S.top, 2); }
  if (own && R.hitBuf > 0 && breathOk(R) && a.st < 2 && p >= 0.72) { R.atk = null; R.comboT = 0.4; dlStrike(R, 0); return; }
  if (own && R.hitBuf > 0 && a.st === SPIN && p >= 0.55 && !R.onGround) { R.hitBuf = 0; R.atk = dlAtk(PUNCH); return; }
  if (p >= 1) { R.atk = null; if (a.st === 2) { R.atkCd = 0.22; R.combo = 0; R.comboT = 0; } else if (a.st < 2) R.comboT = 0.4; else if (a.st === STAB) R.atkCd = 0.1; }
}
const dlAtk = (st) => ({ st, t: 0, dur: SWING[st].dur, fired: false, ph: 0, hang: 0, hit: false });
function dlReach(R, k, x0, x1, y0, y1) {   // the computer knight's blade against my knight, once per strike
  const a = R.atk, h = G.hero, f = R.face, b = { x0: f > 0 ? R.x + x0 : R.x - x1, x1: f > 0 ? R.x + x1 : R.x - x0, y0: R.y + y0, y1: R.y + y1 }; if (a.hit || h.dead || !rectsHit(b, hRect(h))) return; a.hit = true; dlLand(R, k, a.st >= SPIN ? Math.sign(h.x - R.x) || f : f, SWING[a.st]);
}
function dlLand(R, k, dir, S) { const D = G.duel, crit = Math.random() < S.crit, a = dlSuffer(D, dlBlade(R.kit.sword) * k * (crit ? 1.5 : 1), dir, !!S.heavy); dlTold(D, true, a, dir, (crit ? 1 : 0) | (S.heavy ? 2 : 0), -8 * dir, -28, T); if (a[0] === 2) R.vx = -dir * 140; if (G.hero.dead) dlFell(D); }
function dlQuake(R) { const S = SWING[PUNCH], h = G.hero, r = hRect(h), x = R.x + R.face * 9, d = Math.max(0, r.x0 - x, x - r.x1); if (R.atk.hit || h.dead || d > S.reach || r.y1 < GROUND - 26) return; R.atk.hit = true; dlLand(R, lerp(S.dmg, 1, d / S.reach), Math.sign(h.x - x) || R.face, S); }
