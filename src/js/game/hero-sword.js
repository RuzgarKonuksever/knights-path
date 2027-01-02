/* game/hero-sword.js: the sword: the three cuts, stab, spin and ground punch */

/* sword: tap to chain the 3-hit combo, hold to keep swinging. Two quick cuts and a strong one, then a short rest (COMBO_REST, in s). In a 1v1, where nobody is protected after a hit, it is
   longer, so that the other one gets his turn. A tap while running is a stab, a tap in the air is the ground punch (or an air spin while the stick pushes to a side or something flies near), see updateMove */
const COMBO_REST = { duel: 0.5, land: 0.22 }, comboNext = (k) => (k.comboT > 0 ? (k.combo + 1) % 3 : 0), comboRest = () => COMBO_REST[G.duel ? 'duel' : 'land'];
/* he has frozen somebody: a whole combo is free for him, even if that was the last cut of one */
function comboFresh(h) { h.combo = 0; h.fresh = !!h.atk && h.atk.st === 2; }
function swordInput(h, inp) {
  if (h.hurtT > 0 || h.atk || h.atkCd > 0 || !(h.hitBuf > 0 || inp.hitHeld)) return;
  const fresh = h.hitBuf > 0, push = Math.abs(inp.x) > 0.35; h.hitBuf = 0;
  if (fresh && !h.onGround) startMove(h, !h.spun && inp.y < 0.55 && ((push && Math.abs(h.vx) > 70) || airFoe(h)) ? SPIN : PUNCH);
  else if (fresh && push && h.runT > 0.22 && Math.sign(inp.x) === h.face) startMove(h, STAB);
  else startSwing(h);
}
const airFoe = (h) => G.enemies.some((e) => { if (e.gone || e.hidden || e.phased || e.unseen > 0) return false; const r = eRect(e); return r.y1 < GROUND - 34 && r.x0 < h.x + 78 && r.x1 > h.x - 78 && r.y1 > h.y - 100 && r.y0 < h.y + 20; });
function startSwing(h) {
  const st = h.combo = comboNext(h); h.atk = { st, t: 0, dur: SWING[st].dur, fired: false }; h.hitList = []; h.comboT = 0;
}
function startMove(h, st) {
  h.combo = 0; h.comboT = 0; h.atk = { st, t: 0, dur: SWING[st].dur, fired: false, ph: 0, hang: 0 }; h.hitList = []; h.runT = 0;
  if (st === SPIN) h.spun = true;
}
/* what an attack looks and sounds like, for any fighter h with the sword sw */
function swingFx(h, st, sw) {
  const S = SWING[st], big = st === 2 || st === STAB;
  sfx('swing', Math.max(0, SWORDS.indexOf(sw)), st === STAB ? 2 : st === SPIN ? 1 : st);
  if (Math.random() < (big ? 0.75 : 0.2)) sfx('grunt');
  if (st === STAB) { G.fx.push({ kind: 'stab', who: h, face: h.face, len: sw.len + 44, col: toHex(sw.trail), t: 0, life: 0.26 }); dust(h.x - h.face * 8, h.y, 8, true); }
  else if (st === SPIN) slashFx(h, 0, -26, S.from, S.to, sw.len + 24, S.w, toHex(sw.trail), 0.32, 0.12, 1);
  else { slashFx(h, 2, -31, S.from, S.to, sw.len + 16, S.w, toHex(sw.trail), S.sweep * S.dur, st === 2 ? 0.22 : 0.15, 1); if (S.lunge) dust(h.x - h.face * 6, h.y, 6, true); }
}
function updateSwing(h, dt) {
  const a = h.atk, S = SWING[a.st]; if (a.st >= STAB) { updateMove(h, dt); return; }
  a.t += dt; const p = a.t / a.dur;
  if (!a.fired && p >= S.wind) {
    a.fired = true; swingFx(h, a.st, heroSword());
    if (S.lunge) { h.vx = h.face * S.lunge; h.lungeT = 0.13; }
  }
  if (p >= S.wind && p <= S.wind + S.sweep + 0.08) swordHits(h, S, a.st);
  if (h.hitBuf > 0 && a.st < 2 && p >= 0.72) { h.atk = null; h.comboT = 0.4; h.hitBuf = 0; startSwing(h); return; }
  if (p >= 1) { h.atk = null; if (a.st === 2) { h.atkCd = h.fresh ? 0.05 : comboRest(); h.fresh = false; h.combo = 0; h.comboT = 0; } else h.comboT = 0.4; }
}
/* running stab: a long lunge, blade first. Air spin: a full turn with the blade out, it hits on both sides.
   Ground punch: up, a short stop in the air, straight down, and his fist sends a shock along the ground */
function updateMove(h, dt) {
  const a = h.atk, S = SWING[a.st]; a.t += dt; if (a.st === SPIN && h.onGround) a.t += dt * 1.5;   // landing ends the spin sooner
  const p = a.t / a.dur;
  if (a.st === PUNCH) {
    if (a.ph === 0) {
      h.vx = approach(h.vx, 0, 700 * dt);
      if (h.vy > -170 || GROUND - h.y > 64) { a.hang += dt; h.vy = approach(h.vy, -20, 3600 * dt); }
      swordHits(h, S, PUNCH, { x0: h.x - 34, x1: h.x + 34, y0: h.y - 74, y1: h.y - 18 });   // whatever flies right around him
      if (a.hang > 0.1 || a.t > 0.36) { a.ph = 1; h.vy = 820; sfx('dash'); }
    } else if (a.ph === 1) {
      h.vx = 0; h.vy = Math.max(h.vy, 820);
      swordHits(h, S, PUNCH, { x0: h.x - 20, x1: h.x + 20, y0: h.y - 30, y1: h.y + 16 });
      if (h.onGround) { a.ph = 2; a.t = 0; punchFx(h); punchHits(h); }
    } else if (a.t >= a.dur) { h.atk = null; h.atkCd = 0.05; }
    return;
  }
  if (!a.fired && p >= S.wind) {
    a.fired = true; swingFx(h, a.st, heroSword());
    if (a.st === STAB) { h.vx = h.face * S.lunge; h.lungeT = 0.18; } else h.vy = Math.min(h.vy, -150);   // the spin lifts him a little
  }
  if (p >= S.wind && p <= S.wind + S.sweep) swordHits(h, S, a.st, a.st === SPIN ? { x0: h.x - S.reach, x1: h.x + S.reach, y0: h.y - S.top, y1: h.y + 14 } : null);
  if (a.st === SPIN && h.hitBuf > 0 && p >= 0.55 && !h.onGround) { h.hitBuf = 0; startMove(h, PUNCH); return; }   // hit again in the air: down he goes
  if (p >= 1) { h.atk = null; if (a.st === STAB) h.atkCd = 0.1; }
}
function punchFx(h) {   // the ground shakes: cracks, a ring of dust running out both ways, flying stones
  const x = h.x + h.face * 9, R = SWING[PUNCH].reach, col = G.th.dust;
  if (!sfx('slam')) { sfx('stomp', 1.2); sfx('boulder'); } buzz(40);
  G.shake = Math.max(G.shake, 8); G.ky += 3; ringFx(x, h.y - 4, 6, 34, '#fff2d0', 0.26); burst(x, h.y - 5, 13, '#fff2d0', 0.18);
  G.fx.push({ kind: 'crack', x, y: h.y, seed: (h.x * 7) | 0, t: 0, life: 1.1 });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) part({ kind: 'puff', x: x + s * rand(2, 14), y: h.y - rand(0, 3), vx: s * rand(60, 60 + R * 3.2), vy: rand(-46, -6), life: rand(0.35, 0.65), size: rand(1.6, 3), grow: rand(6, 11), color: col, drag: 4.5, grav: 20 });
  for (let i = 0; i < 12; i++) part({ kind: 'px', x: x + rand(-16, 16), y: h.y - 2, vx: rand(-130, 130), vy: rand(-300, -120), life: rand(0.4, 0.75), size: pick([1, 2]), color: pick([col, '#6b6054', '#4a4238']), grav: 900 });
  lightW(x, h.y - 6, 40, '#ffe2b0', 0.6);
}
function punchHits(h) {
  const S = SWING[PUNCH], x = h.x + h.face * 9; let n = 0;
  for (const e of G.enemies) {
    if (e.gone || e.hidden || e.phased || h.hitList.includes(e)) continue;   // whoever the fist already met on the way down has had enough
    const r = eRect(e), d = Math.max(0, r.x0 - x, x - r.x1); if (d > S.reach || r.y1 < GROUND - 26) continue;   // only what stands on the ground feels it
    if (damageEnemy(e, heroSword().dmg * lerp(S.dmg, 1, d / S.reach), Math.sign(e.x - x) || h.face, 'sword', clamp(x, r.x0, r.x1), Math.min(r.y1 - 6, GROUND - 8), { crit: Math.random() < S.crit, heavy: true, kb: S.kb })) n++;
  }
  if (n && h.atk && !h.atk.counted) { h.atk.counted = true; dayCount('moves'); }
}
function swordHits(h, S, st, box) {
  const f = h.face; if (!box) box = f > 0 ? { x0: h.x - 6, x1: h.x + S.reach, y0: h.y - S.top, y1: h.y + 2 } : { x0: h.x - S.reach, x1: h.x + 6, y0: h.y - S.top, y1: h.y + 2 };
  for (const e of G.enemies) {
    if (e.gone || e.hidden || e.phased || h.hitList.includes(e)) continue;
    const r = eRect(e); if (!rectsHit(box, r)) continue;
    const crit = Math.random() < S.crit, dir = st >= SPIN ? Math.sign(e.x - h.x) || f : f;
    const res = damageEnemy(e, heroSword().dmg * S.dmg, dir, 'sword', clamp(h.x + dir * 30, r.x0, r.x1), clamp(h.y - 28, r.y0 + 2, r.y1 - 2), { crit, heavy: !!S.heavy, kb: S.kb });
    if (res !== false) h.hitList.push(e);      // (nothing can hurt him just now: the blade may still reach him a moment later)
    if (res && st >= STAB && h.atk && !h.atk.counted) { h.atk.counted = true; dayCount('moves'); }
  }
  for (const p of G.projs) {
    if ((p.kind === 'earrow' || p.kind === 'fireball' || p.kind === 'orb' || p.parry) && !p.stuck && !p.dead && p.x > box.x0 && p.x < box.x1 && p.y > box.y0 && p.y < box.y1) {
      p.dead = true; clang(p.x, p.y, '#f3e2b0'); floatText(p.x, p.y - 10, 'Parry!', '#efe3c4');
    }
  }
}
