/* online/duel/computer-knight.js: the computer knight: how he moves and how he decides */

/* ---------- the computer knight's body: the rules of updateHero for a second knight. inp is what a player would press ---------- */
const DL_IDLE = { x: 0, y: 0, hit: false, hitHeld: false, swap: false, jump: false, roll: 0, ang: 0 };
function dlBody(R, inp, dt) {
  breathStep(R, dt); R.hitBuf = inp.hit ? 0.3 : Math.max(0, R.hitBuf - dt);
  if (inp.swap && !R.roll) { R.weapon = R.weapon === 'sword' ? 'bow' : 'sword'; R.atk = R.bow = null; R.hitBuf = 0; }
  if (inp.roll && !R.roll && !(R.rollCd > 0) && R.onGround && !R.block && !(R.hurtT > 0)) { R.roll = { t: 0, dir: inp.roll }; R.face = inp.roll; R.inv = Math.max(R.inv, 0.3); R.rollCd = ROLL_T + 0.6; R.atk = R.bow = null; R.hitBuf = R.lungeT = 0; sfx('dash'); dust(R.x, R.y, 6, true); }
  if (R.roll) { const r = R.roll; r.t += dt; R.vx = r.dir * ROLL_V; physics(R, dt, true); R.x = clamp(R.x, 12, WORLD_W - 12); if (r.t >= ROLL_T) { R.roll = null; R.vx = r.dir * 60; dust(R.x, R.y, 3); } return; }
  const ax = Math.abs(inp.x), hurt = R.hurtT > 0, fist = R.atk && R.atk.st === PUNCH; let mx = ax > 0.18 ? Math.sign(inp.x) * Math.min(1, (ax - 0.18) / 0.5) : 0;
  R.block = inp.y > 0.55 && R.onGround && !R.atk && !R.bow && !hurt;
  if (R.block) { if (ax > 0.35) R.face = Math.sign(inp.x); mx = 0; } else if (mx && !R.atk && !R.bow) R.face = Math.sign(mx);
  const v = mx * SPEED * (R.atk && R.onGround ? 0.25 : 1) * (R.bow ? 0.35 : 1) * (fist ? 0 : 1);
  if (R.lungeT > 0) R.lungeT -= dt; else if (!hurt) R.vx = approach(R.vx, v, (R.onGround ? 1700 : 1100) * dt);
  if (inp.jump && R.onGround && !R.block && !hurt && !fist) { R.vy = -JUMP; R.onGround = false; dust(R.x, R.y, 5); }
  const air = !R.onGround, vy = R.vy; physics(R, dt, true); R.x = clamp(R.x, 12, WORLD_W - 12);
  if (R.onGround) { R.spun = false; if (air && vy > 260) { dust(R.x, R.y, 8, true); R.landT = 0.12; } }
  R.runT = R.onGround && Math.abs(R.vx) > SPEED * 0.8 && !R.atk ? R.runT + dt : R.atk ? R.runT : 0;
  if (R.weapon === 'bow') { dlDraw(R, inp, dt); return; }
  if (R.hitBuf > 0 && !R.atk && !hurt && !(R.atkCd > 0) && breathOk(R)) dlStrike(R, inp.x); if (R.atk) dlSwing(R, dt, true);
}
function dlStrike(R, x) {   // which strike it is, as in swordInput: running stab, spin or punch in the air, the next one of three on the ground
  const push = Math.abs(x) > 0.35, foe = G.hero; let st; R.hitBuf = 0; breathTake(R);
  if (!R.onGround) st = !R.spun && ((push && Math.abs(R.vx) > 70) || (foe.y < GROUND - 34 && Math.abs(foe.x - R.x) < 88)) ? SPIN : PUNCH; else if (push && R.runT > 0.22 && Math.sign(x) === R.face) st = STAB; else st = R.combo = R.comboT > 0 ? (R.combo + 1) % 3 : 0;
  R.comboT = 0; if (st >= STAB) { R.combo = 0; R.runT = 0; if (st === SPIN) R.spun = true; } R.atk = dlAtk(st);
}
function dlDraw(R, inp, dt) {   // his bow
  if (R.hurtT > 0) { R.bow = null; return; }
  if (R.hitBuf > 0 && !R.bow && !(R.bowCd > 0)) { R.hitBuf = 0; if (R.arrows > 0) { R.bow = { t: 0, pow: 0, ang: inp.ang, full: false }; sfx('draw'); } }
  const B = R.bow; if (!B) return; if (inp.face) R.face = inp.face; B.t += dt; B.ang += (inp.ang - B.ang) * (1 - Math.exp(-dt * 14)); B.pow = clamp(B.t / R.kit.bow.draw, 0, 1); dlFull(R); if (inp.hitHeld) return;
  const w = Math.max(B.pow, 0.25), full = w >= 0.97, v = arrowSpeed(w), o = bowOrigin(R, B.ang); R.arrows--; R.bowCd = 0.18;
  dlShot(R, o.x, o.y, Math.cos(B.ang) * R.face * v, Math.sin(B.ang) * v, arrowGrav(w), full, 0, lerp(7, 15, w) * (full ? 1.5 : 1) * dlString(R.kit.bow) * (Math.random() < (full ? 0.3 : 0.08) ? 1.5 : 1));
}

/* ---------- the computer knight's head: it looks at both knights and presses buttons, like a player. The easy one is slow to notice things, rests long,
   seldom lifts his shield and aims badly; the hard one is quick and uses every move, but he can be fooled as well ---------- */
const DL_WITS = [
  { react: [0.36, 0.62], guard: 0.14, roll: 0.08, chain: 0.4, rest: [0.8, 1.6], miss: 0.17, moves: 0.12, bow: 0.3 },
  { react: [0.24, 0.42], guard: 0.36, roll: 0.24, chain: 0.72, rest: [0.42, 1.0], miss: 0.08, moves: 0.34, bow: 0.42 },
  { react: [0.14, 0.27], guard: 0.6, roll: 0.42, chain: 0.94, rest: [0.16, 0.6], miss: 0.035, moves: 0.55, bow: 0.42 }
];
const dlMind = (lvl) => ({ w: DL_WITS[lvl - 1], plan: 'look', t: rand(0.3, 0.9), want: 120, seen: null, rx: 0, mine: null, more: false, near: 50, up: false, shots: 0, err: 0, hold: 0.8, foes: 'harrow', o: Object.assign({}, DL_IDLE, { face: 0 }) });
const dlPlan = (m, plan, t) => { m.plan = plan; m.t = t; m.up = false; m.near = rand(40, 62); };
const dlAim = (m) => { dlPlan(m, 'bow', 3); m.shots = Math.random() < 0.4 ? 2 : 1; };
function dlRest(m) { const r = Math.random(); if (r < 0.32) dlPlan(m, 'back', rand(0.2, 0.45)); else if (r < 0.46) dlPlan(m, 'away', rand(0.7, 1.1)); else { dlPlan(m, 'look', rand(m.w.rest[0], m.w.rest[1])); m.want = rand(82, 160); } }
function dlThink(m, me, foe, dt) {
  const w = m.w, o = m.o, dx = foe.x - me.x, d = Math.abs(dx), to = dx < 0 ? -1 : 1, wall = me.x < 70 ? 1 : me.x > WORLD_W - 70 ? -1 : 0, r = Math.random();
  o.x = o.y = o.roll = 0; o.hit = o.swap = o.jump = false; o.face = to; if (foe.dead || me.dead) { o.hitHeld = false; return o; }
  m.t -= dt;
  /* a strike of the other one is noticed a moment after it began, an arrow when it is close */
  if (foe.atk !== m.seen) { m.seen = foe.atk; if (foe.atk && d < 175) m.rx = rand(w.react[0], w.react[1]); }
  for (const p of G.projs) if (p.kind === m.foes && !p.thought && !p.spent && !p.stuck && (me.x - p.x) * p.vx > 0 && Math.abs(me.x - p.x) < Math.abs(p.vx) * 0.34) { p.thought = true; if (Math.random() < w.guard + 0.12) m.rx = 0.001; }
  if (m.rx > 0 && (m.rx -= dt) <= 0 && !me.atk && !me.bow) {
    if (r < w.roll) { o.roll = wall || (d < 90 && Math.random() < 0.5 ? to : -to); dlPlan(m, 'look', 0.25); } else if (r < w.roll + w.guard) dlPlan(m, 'guard', rand(0.3, 0.75));
  }
  if (me.weapon === 'bow' && m.plan !== 'bow') { o.swap = true; o.hitHeld = false; return o; }   // the bow goes away as soon as the plan changes
  switch (m.plan) {
    case 'look':   // at the edge of his reach, a step in, a step out
      if (d > m.want + 12) o.x = to; else if (d < m.want - 26) o.x = wall || -to; else if (Math.abs(me.vx) < 5 && me.face !== to) o.x = to * 0.4;
      if (d < 78 && foe.vx * to < -60 && r < w.guard * dt * 7) { dlPlan(m, 'guard', rand(0.3, 0.7)); break; }   // you come running: shield up
      if (m.t > 0) break;
      if (d > 200 && me.arrows > 0 && r < w.bow) dlAim(m); else if (d < 120 && r < w.guard * 0.45) dlPlan(m, 'guard', rand(0.35, 0.9)); else if (r > 1 - w.moves) dlPlan(m, d > 125 ? 'stab' : 'leap', 1.8); else dlPlan(m, 'go', 1.5);
      break;
    case 'go': o.x = to; if (d < m.near && me.face === to) { o.hit = true; o.x = 0; dlPlan(m, 'chain', 1.2); } else if (m.t <= 0) dlRest(m); break;
    case 'chain':   // one, two, three
      if (me.atk && me.atk !== m.mine) { m.mine = me.atk; m.more = r < w.chain; }
      if (d > 46) o.x = to * 0.7; if (me.atk) { if (m.more && me.atk.st < 2 && me.atk.t > me.atk.dur * 0.6) o.hit = true; } else if (m.t < 1.1) dlRest(m);
      break;
    case 'stab': o.x = to; if (d < 116 && me.runT > 0.24) { o.hit = true; dlRest(m); } else if (d < 60) dlPlan(m, 'go', 0.8); else if (m.t <= 0) dlRest(m); break;
    case 'leap':
      o.x = d > 16 ? to : 0; if (me.onGround) { if (m.up || m.t <= 0) dlRest(m); else if (d < 132) { o.jump = true; m.up = true; } } else if ((d < 34 && me.vy > -330) || (me.vy > -40 && d < 82)) { if (d < 40 || r < 0.4) o.x = 0; o.hit = true; dlRest(m); }
      break;
    case 'guard': o.y = 1; o.x = to * 0.4; if (m.t <= 0) { if (d < 80 && r < 0.6) dlPlan(m, 'go', 0.7); else dlRest(m); } break;
    case 'back': o.x = wall || -to; if (m.t <= 0) dlPlan(m, 'look', rand(w.rest[0], w.rest[1]) * 0.6); break;
    case 'away': o.x = wall || -to; if (m.t <= 0 || d > 270) { if (d > 165 && me.arrows > 0) dlAim(m); else dlPlan(m, 'look', 0.2); } break;   // room for a shot
    case 'bow': {
      if (me.weapon !== 'bow') { o.swap = true; break; }
      if (d < 115 || m.shots <= 0 || me.arrows <= 0 || m.t <= 0) { o.hitHeld = false; dlRest(m); break; }
      const B = me.bow, pw = Math.max(0.25, Math.min(1, m.hold)), v = arrowSpeed(pw); o.ang = clamp(solveAim(d - 14 + foe.vx * to * (d / v) * 0.7, foe.y - 24 - (me.y - 32), v, arrowGrav(pw)) + m.err, -1.2, 0.8);
      if (!B) { if (!(me.bowCd > 0)) { o.hit = o.hitHeld = true; m.hold = rand(0.6, 1.25); m.err = rand(-1, 1) * w.miss; } } else if (B.pow >= Math.min(1, m.hold) && B.t > m.hold * me.kit.bow.draw) { o.hitHeld = false; m.shots--; }
    }
  }
  return o;
}
