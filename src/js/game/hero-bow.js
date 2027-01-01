/* game/hero-bow.js: the bow: drawing, aiming, letting go */

/* bow: press to draw, slide back to aim (touch), release to shoot; quick tap = auto-aim shot */
const arrowSpeed = (p) => lerp(390, 820, p), arrowGrav = (p) => lerp(430, 170, p);
function bowOrigin(h, a) { return { x: h.x + h.face * (-1 + Math.cos(a) * 15), y: h.y - 32 + Math.sin(a) * 15 }; }
function solveAim(dx, dy, v, g) {
  if (dx < 4) return -0.9;
  const y = -dy, v2 = v * v, disc = v2 * v2 - g * (g * dx * dx + 2 * y * v2);
  if (disc < 0) return -0.75;
  return -Math.atan2(v2 - Math.sqrt(disc), g * dx);
}
/* bow, always by hand: hold to draw, let go to shoot. On a phone the fight button is the aim stick (the thumb's direction from the button's
   center is the aim, all the way round, the center itself is straight ahead); a mouse points with its pointer; with keys only, up and down tilt
   the bow while the attack key is held. The aim follows softly, and the last few hundredths before letting go don't count, so lifting
   the thumb never spoils a shot */
const AIM_DEAD = 14;
function pointerAngle(h, m) {   // the angle that sends a full shot right through the mouse pointer
  const dx0 = m.x / ZOOM + G.camX - h.x, dy = m.y / ZOOM + VIEW_Y0 - (h.y - 32); if (Math.abs(dx0) > 6) h.face = dx0 > 0 ? 1 : -1;
  const dx = Math.abs(dx0), a0 = clamp(Math.atan2(dy, dx), -1.5, 1.5); if (dx < 16) return a0;
  const v2 = arrowSpeed(1) * arrowSpeed(1), g = arrowGrav(1), disc = v2 * v2 - g * (g * dx * dx - 2 * dy * v2);
  return disc < 0 ? a0 : -Math.atan2(v2 - Math.sqrt(disc), g * dx);
}
function bowInput(h, inp, dt) {
  if (h.hurtT > 0) { h.bow = null; return; }
  if (h.hitBuf > 0 && !h.bow && h.bowCd <= 0) {
    h.hitBuf = 0;
    if (h.arrows <= 0) { sfx('ui'); h.bowCd = 0.6; if (!G.said.noArrows || G.t - G.said.noArrows > 8) { G.said.noArrows = G.t; say('noArrows'); } }
    else { h.bow = { t: 0, pow: 0, ang: 0, full: false, face: h.face, tr: [], late: touchMode && !inp.hitHeld && !inp.aim ? h.aimBuf : null }; sfx('draw'); }
  }
  const B = h.bow; if (!B) return;
  B.t += dt;
  let tg = null, quick = 22;
  if (inp.mAim) { tg = pointerAngle(h, inp.mAim); quick = 45; }
  else if (inp.aim || B.late) {
    const ag = inp.aim || B.late, len = Math.hypot(ag.dx, ag.dy);
    if (len > AIM_DEAD) { if (Math.abs(ag.dx) > len * 0.08) h.face = ag.dx > 0 ? 1 : -1; tg = Math.atan2(ag.dy, Math.abs(ag.dx)); } else tg = 0;
  } else if (inp.kAim) { if (inp.kAim.dx) h.face = Math.sign(inp.kAim.dx); B.ang = clamp(B.ang + Math.sign(inp.kAim.dy) * 1.8 * dt, -1.5, 1.2); }
  if (tg != null) B.ang = B.face !== h.face || B.t < 0.06 ? tg : B.ang + (tg - B.ang) * (1 - Math.exp(-dt * quick));
  B.face = h.face;
  B.tr.push({ t: B.t, ang: B.ang, face: h.face }); while (B.tr.length > 1 && B.t - B.tr[1].t >= 0.06) B.tr.shift();
  B.pow = clamp(B.t / heroBow().draw, 0, 1);
  if (B.pow >= 0.97 && !B.full) { B.full = true; sfx('bowCharge'); const o = bowOrigin(h, B.ang); burst(o.x, o.y, 7, '#cdeeff', 0.2); }
  if (!inp.hitHeld) {
    const was = inp.aim && B.t > 0.14 ? B.tr[0] : null; if (was) { h.face = was.face; B.ang = was.ang; }
    h.bow = null; h.bowCd = 0.18; fireArrow(h, B.ang, Math.max(B.pow, 0.25));
  }
}
function fireArrow(h, ang, pow) {
  if (h.arrows <= 0) return;
  h.arrows--;
  const power = pow >= 0.97, sp = arrowSpeed(pow), dx = Math.cos(ang) * h.face, dy = Math.sin(ang), o = bowOrigin(h, ang);
  G.projs.push({ kind: 'harrow', x: o.x, y: o.y, vx: dx * sp, vy: dy * sp, grav: arrowGrav(pow), life: 2.2, dmg: lerp(7, 15, pow) * (power ? 1.5 : 1) * heroBow().pow, power, pierce: power ? 3 : 0, hits: [], fx: h.lit.bow ? heroBow().fx || '' : '' });
  sfx('bow');
  if (power) { sfx('powerShot'); burst(o.x, o.y, 10, '#cdeeff', 0.2); ringFx(o.x, o.y, 2, 12, '#bfe6fa', 0.2); kick(h.face, 1.5); }
  h.bowRel = 0.2; h.lastAng = ang;
  if (h.arrows === 3) say('lowArrows');
}
