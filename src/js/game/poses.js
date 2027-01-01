/* game/poses.js: how the knight and the foes stand, run, strike and fall */

/* ---------- poses ---------- */
/* h: the knight, or any fighter with the same fields; bow: his bow (BOWS), your own when left out */
function heroPose(h, bow) {
  const run = h.onGround && Math.abs(h.vx) > 25 && !h.block, ph = h.runPhase;
  const P = { flash: h.flash > 0.1, crouch: 0, bob: 0, lean: 0, feet: [3, 0, -3, 0], arm: 0.95, reach: 0.78, wpn: -0.95, weapon: h.weapon, off: 'down',
    cape: clamp(Math.abs(h.vx) / SPEED, 0, 1) * 0.9 + Math.sin(T * 3) * 0.08, rot: 0, bow: bow || heroBow() };
  if (h.weapon === 'bow') P.wpn = 0.15;   // the bow stands upright in his hand
  if (!h.onGround) { P.feet = h.vy < 0 ? [5, -7, -3, -3] : [4, -2, -4, 0]; P.cape += 0.5; }
  else if (run) {
    const sp = Math.min(1, Math.abs(h.vx) / SPEED), A = 6 * sp + 1, Lf = 4.5 * sp;
    P.feet = [Math.sin(ph) * A, -Math.max(0, Math.cos(ph)) * Lf, -Math.sin(ph) * A, -Math.max(0, -Math.cos(ph)) * Lf];
    P.bob = Math.abs(Math.sin(ph)) > 0.75 ? -1 : 0; P.lean = sp > 0.6 ? 1 : 0;
  } else P.bob = Math.sin(T * 2.2) > 0.6 ? 1 : 0;
  if (h.landT > 0) P.crouch = 0.6;
  if (h.roll) { P.crouch = 1.5; P.feet = [4, -6, -2, -5]; P.rot = (h.roll.t / ROLL_T) * Math.PI * 2; P.pivot = -18; P.cape = 1.3; P.arm = 1.3; P.wpn = 0.6; P.reach = 0.7; P.lean = 0; P.bob = 0; return P; }
  if (h.petting) { P.crouch = 1.5; P.feet = [6, 0, -7, 0]; P.weapon = 'none'; P.arm = 1.05 + Math.sin(T * 9) * 0.22; P.reach = 0.95; P.cape = 0.2; return P; }
  if (h.dead) {   // knocked back (hurt pose), then on his knees, then tipping forward flat onto the ground (see updateDeath)
    const t = h.downT || 0; P.weapon = h.dropW ? 'none' : h.weapon; P.cape = 0.2; P.bob = 0;
    if (!t) { P.lean = -2; P.arm = -0.5; P.wpn = -1.2; P.crouch = 0.2; return P; }
    const k = easeOut(clamp(t / 0.2, 0, 1)), e = Math.pow(clamp((t - 0.5) / 0.4, 0, 1), 2);
    P.crouch = 2 * k * (1 - e); P.lean = k > 0.5 && e < 0.5 ? 1 : 0;
    P.feet = [lerp(lerp(3, -5, k), 2, e), 0, lerp(lerp(-3, -8, k), -2, e), 0];
    P.arm = e > 0 ? lerp(1.15, -1.45, e) : lerp(0.95, 1.15, k); P.wpn = lerp(-0.95, 0.6, k); P.reach = e > 0 ? 0.95 : 0.8;
    P.rot = e * Math.PI / 2; P.pivot = -4;
    return P;
  }
  if (h.hurtT > 0) { P.lean = -2; P.arm = -0.5; P.wpn = -1.2; P.crouch = 0.2; }
  if (h.block) { P.crouch = 0.55; P.feet = [5, 0, -5, 0]; P.off = 'block'; P.arm = 1.2; P.wpn = 0.5; P.lean = -1; P.reach = 0.7; return P; }
  if (h.weapon === 'sword') {
    if (h.atk && h.atk.st >= STAB) movePose(h, P);
    else if (h.atk) {
      const a = h.atk, S = SWING[a.st], p = a.t / a.dur;
      if (p < S.wind) { const u = easeOut(p / S.wind); P.arm = lerp(0.9, S.from, u); P.wpn = P.arm - 0.3 * Math.sign(S.to - S.from); P.reach = 0.9; }
      else if (p < S.wind + S.sweep) { P.arm = lerp(S.from, S.to, easeOut((p - S.wind) / S.sweep)); P.wpn = P.arm; P.reach = 1; }
      else { const u = (p - S.wind - S.sweep) / (1 - S.wind - S.sweep); P.arm = lerp(S.to, 0.9, easeInOut(u) * 0.6); P.wpn = lerp(S.to, -0.95, easeInOut(u) * 0.5); P.reach = 0.95; }
      if (h.onGround) {
        if (a.st === 2) { const strike = p >= S.wind; P.feet = strike ? [9, 0, -8, 0] : [4, 0, -6, 0]; P.crouch = strike ? 0.45 : 0.55; P.lean = strike ? 2 : -1; P.cape += strike ? 0.8 : 0; }
        else { P.feet = [6, 0, -5, 0]; P.crouch = 0.25; P.lean = 1; }
      }
    } else if ((G.phase === 'intro' || G.catScene) && G.cat) { P.arm = 0.35; P.wpn = -1.45; P.reach = 0.7; }
    else if (run) { P.arm = 0.75 + Math.sin(ph * 2) * 0.05; P.wpn = -0.25; P.reach = 0.75; }
    else if (!h.onGround) { P.arm = 0.4; P.wpn = -0.7; }
  } else {
    if (h.bow) { P.off = 'bow'; P.bowAng = h.bow.ang; P.bowDraw = Math.max(0.15, h.bow.pow); P.nock = h.bow.pow >= 0.97 ? 'power' : true; if (h.onGround && !run) P.feet = [5, 0, -4, 0]; }
    else if (h.bowRel > 0) { P.off = 'bow'; P.bowAng = h.lastAng; P.bowDraw = Math.sin(h.bowRel * 90) * 0.06; P.nock = false; }
    else { P.arm = run ? 0.62 + Math.sin(ph * 2) * 0.06 : 0.6; P.reach = 0.95; P.wpn = run ? 0.3 : 0.1; }
  }
  return P;
}
/* the special moves: running stab, air spin, ground punch (updateMove) */
function movePose(h, P) {
  const a = h.atk, S = SWING[a.st], p = a.t / a.dur; P.bob = 0;
  if (a.st === STAB) {
    const out = easeOut(clamp((p - S.wind) / 0.16, 0, 1)), back = easeInOut(clamp((p - 0.68) / 0.32, 0, 1));
    P.arm = lerp(0.75, 0.05, out); P.reach = lerp(lerp(0.45, 1.05, out), 0.8, back); P.wpn = lerp(lerp(-0.1, 0.03, out), -0.4, back);
    P.lean = out > 0.2 ? (back > 0.5 ? 1 : 3) : -1; P.crouch = lerp(0.35, 0.75, out) * (1 - back * 0.5); P.cape += 1 - back;
    P.feet = out > 0.2 ? [lerp(5, 12, out) - back * 5, 0, lerp(-4, -12, out) + back * 6, 0] : [4, -4, -4, 0];
  } else if (a.st === SPIN) {
    const u = easeOut(clamp(a.t / 0.36, 0, 1));
    P.rot = u * Math.PI * 2; P.pivot = -24; P.arm = 0.12; P.wpn = 0.1; P.reach = 1; P.crouch = 0.9 * (1 - Math.max(0, p - 0.8) * 4); P.cape = 1.4;
    P.feet = [4, -8, -3, -6]; P.lean = 0;
  } else {
    P.weapon = 'none'; P.off = 'sword'; P.cape = 0.6;
    if (a.ph === 0) { const u = easeOut(clamp(a.t / 0.16, 0, 1)); P.arm = lerp(0.6, -2.1, u); P.reach = 0.95; P.lean = -2; P.crouch = 0.5; P.feet = [5, -9, -2, -6]; P.rot = -0.18 * u; P.pivot = -22; P.offArm = 2.7; P.offWpn = 3.5; }
    else if (a.ph === 1) { P.arm = 1.0; P.reach = 1.05; P.lean = 3; P.crouch = 0.4; P.feet = [-1, -9, -7, -11]; P.rot = 0.42; P.pivot = -22; P.cape = 1.5; P.offArm = -2.6; P.offWpn = -2.4; }
    else { const u = easeInOut(clamp((a.t - 0.14) / (a.dur - 0.14), 0, 1)); P.arm = lerp(1.02, 0.9, u); P.reach = 1.1; P.lean = Math.round(3 - u * 2); P.crouch = lerp(2.3, 0.7, u); P.feet = [lerp(7, 4, u), 0, lerp(-9, -4, u), 0]; P.rot = lerp(0.5, 0, u); P.pivot = -4; P.offArm = lerp(3.4, 2.6, u); P.offWpn = lerp(3.9, 3.2, u); P.cape = lerp(1.2, 0.3, u); }
  }
}
function humanPose(e) {
  const run = Math.abs(e.vx) > 10 && e.onGround, ph = e.anim * 11, sp = Math.min(1, Math.abs(e.vx) / 120);
  const P = { flash: e.flash > 0, feet: [3, 0, -3, 0], arm: e.arm == null ? 0.8 : e.arm, reach: 0.85, wpn: null, weapon: 'sword', off: 'down',
    cape: Math.abs(e.vx) / 150 + Math.sin(T * 3 + e.x) * 0.1, crouch: e.crouch ? 0.6 : 0, lean: 0, bob: 0 };
  if (!e.onGround) P.feet = [4, -4, -4, -1];
  else if (run) { const A = 5 * sp + 1.5; P.feet = [Math.sin(ph) * A, -Math.max(0, Math.cos(ph)) * 4, -Math.sin(ph) * A, -Math.max(0, -Math.cos(ph)) * 4]; P.bob = Math.abs(Math.sin(ph)) > 0.75 ? -1 : 0; }
  else if (/windup|swing|slash/.test(e.state)) P.feet = [6, 0, -5, 0];
  if (e.state === 'stagger') { P.lean = -2; P.crouch = 0.2; }
  return P;
}
function guardPose(e) {
  const P = humanPose(e), swing = e.state === 'windup' || e.state === 'swing';
  P.wpn = swing ? P.arm : P.arm - 1.7;
  if (e.state === 'block') { P.off = 'block'; P.arm = 1.1; P.wpn = 0.3; P.crouch = 0.4; }
  return P;
}
function banditPose(e) { const P = humanPose(e), swing = e.state === 'windup' || e.state === 'swing'; P.weapon = 'axe'; P.wpn = swing ? P.arm : P.arm - 1.9; return P; }
function archerPose(e) {
  const P = humanPose(e); P.weapon = 'none';
  if (e.state === 'draw') { P.off = 'bow'; P.bowAng = e.aim || 0; P.bowDraw = clamp(1 - e.t / 0.65, 0, 1); P.feet = [5, 0, -4, 0]; }
  return P;
}
function dkPose(e) {
  const P = humanPose(e), st = e.state; P.reach = 0.95;
  P.wpn = /windup|slash|waveWind|leap/.test(st) ? P.arm : P.arm - 1.6;
  if (st === 'guard') { P.arm = 0.35; P.wpn = -1.5; P.crouch = 0.3; }
  if (st === 'dash') { P.cape = 1.6; P.lean = 2; P.arm = 0.2; P.wpn = 0.15; }
  if (!e.onGround) P.feet = [5, -6, -4, -3];
  return P;
}

/* cultist: hooded robes; while casting, the raised hand gathers a dark orb */
function drawCultist(c, e) {
  const P = humanPose(e), K = LOOKS.cultist, cast = e.state === 'draw', k = cast ? clamp(1 - e.t / 0.7, 0, 1) : 0;
  P.weapon = 'none';
  if (cast) { P.arm = lerp(0.6, -1.0, easeOut(k)); P.reach = 1; P.feet = [5, 0, -4, 0]; }
  drawHuman(c, e.x, e.y, e.face, P, K, null);
  lightW(e.x + e.face * 3 * K.s, e.y - 41 * K.s, 5, '#d0a0ff', 0.35);
  if (!cast) return;
  const s = K.s, shY = -34 + (P.bob || 0), rch = 12 * P.reach, hx = 1 + Math.cos(P.arm) * rch, hy = shY + 2 + Math.sin(P.arm) * rch;
  const ox = e.x + e.face * hx * s, oy = e.y + (hy - 4) * s, r = 1.5 + k * 2.5;
  spr(c, ox, oy, 1); disc(0, 0, r + 1, '#2a1630'); disc(0, 0, r, '#6a3a8a'); disc(-0.5, -0.5, r * 0.5, '#d4b0f0');
  lightW(ox, oy, 10 + k * 14, '#b070e0', 0.3 + k * 0.3);
}
