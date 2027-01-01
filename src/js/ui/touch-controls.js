/* ui/touch-controls.js: the stick and the buttons on a phone */

/* ---------- touch controls ---------- */
function chevron(c, x, y, rot, on) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = on ? 'rgba(240,226,190,.95)' : 'rgba(232,220,192,.4)';
  c.beginPath(); c.moveTo(-6, 3); c.lineTo(0, -4); c.lineTo(6, 3); c.closePath(); c.fill(); c.restore();
}
function ring(c, x, y, r, fill, stroke) { c.fillStyle = fill; circ(c, x, y, r); c.strokeStyle = stroke; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); }
function drawPauseBtn(c) {
  const pp = Input.pausePos();
  ring(c, pp.x, pp.y, 13, 'rgba(22,16,12,.78)', '#8f7240'); c.fillStyle = '#e6d6b0'; c.fillRect(pp.x - 4.5, pp.y - 5.5, 3, 11); c.fillRect(pp.x + 1.5, pp.y - 5.5, 3, 11);
}
function drawControls(c) {
  if (G && G.noHero) return;
  if (touchMode) drawTouchControls(c, G.hero); else drawPauseBtn(c);   // the keys stand in Settings > Keys
}
function drawWalkStick(c) {
  const kj = Input.JR / 50, j = Input.joy, hm = Input.home(), R = Input.JR, bx = j.id !== null ? j.bx : hm.x, by = j.id !== null ? j.by : hm.y;
  ring(c, bx, by, R, 'rgba(18,12,8,.22)', 'rgba(222,204,160,.5)');
  chevron(c, bx, by - R + 10, 0, j.dy < -0.5); chevron(c, bx, by + R - 10, Math.PI, j.dy > 0.55);
  chevron(c, bx - R + 10, by, -Math.PI / 2, j.dx < -0.3); chevron(c, bx + R - 10, by, Math.PI / 2, j.dx > 0.3);
  ring(c, bx + j.dx * R * 0.62, by + j.dy * R * 0.62, 21 * kj, 'rgba(236,224,196,.32)', 'rgba(250,240,214,.7)');
}
/* the touch controls, sized, placed and faded as set in Settings (also drawn small in the Settings preview) */
function drawTouchControls(c, hero) {
  const A = clamp(save.ctrl.alpha || 1, 0.2, 1), kb = Input.HR / 38;
  c.save(); c.globalAlpha = A;
  drawPauseBtn(c); drawWalkStick(c);
  const hp = Input.hitPos(), held = Input.hitHeld(), hr = Input.HR * (held ? 0.94 : 1);
  ring(c, hp.x, hp.y, hr, held ? 'rgba(236,214,160,.3)' : 'rgba(18,12,8,.24)', 'rgba(222,204,160,.65)');
  breathRing(c, hero, hp.x, hp.y, hr + 4.5); if (hero.weapon === 'sword') drawIcon(c, iconSword(heroSword()), hp.x, hp.y, 1.45 * kb);
  else { drawIcon(c, iconBow(), hp.x - 2 * kb, hp.y, 1.3 * kb); if (!held) outNum(c, String(hero.arrows), hp.x + 17 * kb, hp.y + 17 * kb, '#f2e8d0', 'center', 16); }
  const B = hero.bow;
  if (B) {
    const full = B.pow >= 0.97;
    c.strokeStyle = full ? 'rgba(200,236,255,.95)' : 'rgba(217,180,106,.9)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.arc(hp.x, hp.y, (held && hero.weapon === 'bow' ? Input.JR : hr) + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, B.pow)); c.stroke();
  }
  if (held && hero.weapon === 'bow') {   // the bow aim stick: a ring and a knob fixed on the fight button
    const hb = Input.hitB, R = Input.JR; let dx = (hb.x - hp.x) / R, dy = (hb.y - hp.y) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
    ring(c, hp.x, hp.y, R, 'rgba(18,12,8,.16)', 'rgba(222,204,160,.5)');
    if (B) { const ax = Math.cos(B.ang) * hero.face, ay = Math.sin(B.ang); c.strokeStyle = 'rgba(250,240,214,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(hp.x + ax * R * 0.2, hp.y + ay * R * 0.2); c.lineTo(hp.x + ax * R * 0.95, hp.y + ay * R * 0.95); c.stroke(); }   // the way the arrow leaves
    ring(c, hp.x + dx * R * 0.62, hp.y + dy * R * 0.62, 17 * kb, B && B.pow >= 0.97 ? 'rgba(200,236,255,.45)' : 'rgba(236,224,196,.32)', 'rgba(250,240,214,.75)');
  }
  const sp = Input.swapPos(), sh = Input.swapHeld();
  ring(c, sp.x, sp.y, Input.SR, sh ? 'rgba(236,214,160,.3)' : 'rgba(18,12,8,.24)', 'rgba(222,204,160,.65)');
  c.save(); c.translate(sp.x, sp.y); c.scale(kb, kb);   // the swap arrows, drawn around (0, 0)
  c.strokeStyle = 'rgba(240,230,206,.9)'; c.lineWidth = 2.2; c.lineCap = 'round';
  c.beginPath(); c.arc(0, 0, 9, -2.6, -0.3); c.stroke(); c.beginPath(); c.arc(0, 0, 9, 0.55, 2.85); c.stroke();
  c.fillStyle = 'rgba(240,230,206,.9)';
  c.beginPath(); c.moveTo(9.5, -6); c.lineTo(5, -3); c.lineTo(11, 0.5); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-9.5, 6); c.lineTo(-5, 3); c.lineTo(-11, -0.5); c.closePath(); c.fill();
  c.restore();
  if (pwShown()) {   // the special effect: bright while the weapon is lit, a ring that runs out while he cannot be seen
    const P = pwState(hero), q = Input.powPos(), r = Input.SR - kb, col = PW_COL[P.id]; c.globalAlpha = A * (P.on || P.gone ? 1 : 0.42);
    ring(c, q.x, q.y, r, P.lit ? rgba(col, 0.3 + Math.sin(T * 9) * 0.1) : 'rgba(18,12,8,.24)', P.lit ? col : rgba(col, 0.75)); if (P.gone) { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, r + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * P.gone); c.stroke(); }
    if (P.wait) { c.globalAlpha = A; c.strokeStyle = rgba(col, 0.9); c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, r + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - P.wait / fxWait(P.id))); c.stroke(); outNum(c, String(Math.ceil(P.wait)), q.x, q.y, '#f2e8d0', 'center', 22); } else drawIcon(c, fxIcon(P.id), q.x, q.y, (P.lit ? 1.75 : 1.5) * kb); outNum(c, String(P.left), q.x + 16 * kb, q.y + 15 * kb, '#f2e8d0', 'center', 16); c.globalAlpha = A;
  }
  if (G && G.noPotions) { c.restore(); return; }
  const pt = Input.potPos(), ok = canDrink(hero);   // potion flask: dimmed at full health or with none left
  c.globalAlpha = A * (ok ? 1 : 0.45);
  ring(c, pt.x, pt.y, Input.SR - 3 * kb, 'rgba(18,12,8,.24)', ok ? 'rgba(196,224,150,.75)' : 'rgba(222,204,160,.65)');
  drawIcon(c, iconFlask(), pt.x, pt.y, 1.5 * kb); outNum(c, String(save.potions || 0), pt.x + 15 * kb, pt.y + 14 * kb, '#f2e8d0', 'center', 16);
  c.restore();
}
