/* art/people/figure.js: the whole figure in any pose: drawHuman, drawKnight */

/* ---------- the whole figure ----------
   P: { flash, rot, crouch, bob, lean, feet:[nx,ny,fx,fy], arm, reach, wpn, weapon:'sword'|'axe'|'bow'|'none',
        off:'down'|'block'|'bow'|'sword' (offArm, offWpn: angles), bowAng, bowDraw, nock, bow: the bow's colours, cape } */
function drawHuman(ctx, x, y, face, P, K, W) {
  spr(ctx, x, y, face, { s: K.s, flash: P.flash, rot: P.rot || 0, px: 0, py: P.pivot || -6 }); HELD.n = 0;
  const cr = P.crouch || 0, hipY = -20 + Math.round(cr * 5) + (P.bob || 0), shY = hipY - 14, ln = Math.round(P.lean || 0);
  const ft = P.feet || IDLE_FEET, off = P.off || 'down', shNx = 1 + ln, shNy = shY + 2, shFx = -2 + ln, shFy = shY + 2;
  if (K.cape) capeDraw(K, shY, hipY, ln, P.cape || 0);
  if (K.quiver || P.weapon === 'bow') quiverDraw(K.quiver ? K : QUIVER, shY, hipY);
  if (off === 'down') {
    const hx = -3 + ln * 0.5, hy = shY + 12;
    armDraw(shFx, shFy, hx, hy, K, true);
    if (K.shield) shieldBack(K.shield, hx - 1, hy - 3);
    if (K.bow) bowDraw(hx + 1, hy, 0.35, 0, false);
  } else if (off === 'sword') {   // the blade waits in his other hand
    const a = P.offArm == null ? 2.4 : P.offArm, hx = shFx + Math.cos(a) * 11, hy = shFy + Math.sin(a) * 11;
    if (W) swordDraw(hx, hy, P.offWpn == null ? a : P.offWpn, W, false); armDraw(shFx, shFy, hx, hy, K, true);
    if (K.shield) shieldBack(K.shield, -5, shY + 9);
  } else if (K.shield && off !== 'block') shieldBack(K.shield, -5, shY + 9);
  let bhx = 0, bhy = 0;
  if (off === 'bow') { const ba = P.bowAng || 0; bhx = shFx + 1 + Math.cos(ba) * 11; bhy = shFy + Math.sin(ba) * 11; armDraw(shFx, shFy, bhx, bhy, K, true); }
  if (off === 'block') armDraw(shFx, shFy, 5 + ln, shY + 7, K, true);
  legDraw(-1.5, hipY, ft[2], ft[3], K, true);
  legDraw(1.5, hipY, ft[0], ft[1], K, false);
  torsoDraw(K, shY, hipY, ln);
  headDraw(K, P, ln, shY);
  if (off === 'bow') {
    const ba = P.bowAng || 0, d = P.bowDraw || 0;
    bowDraw(bhx, bhy, ba, d, P.nock === false ? false : P.nock || true, P.bow);
    armDraw(shNx, shNy, bhx - Math.cos(ba) * (3 + d * 10), bhy - Math.sin(ba) * (3 + d * 10), K, false);
  } else {
    const a = P.arm == null ? 0.9 : P.arm, rch = 12 * (P.reach || 0.85), hx = shNx + Math.cos(a) * rch, hy = shNy + Math.sin(a) * rch, wa = P.wpn == null ? a : P.wpn;
    if (P.weapon === 'sword' && W) swordDraw(hx, hy, wa, W, K.s > 1.1);
    else if (P.weapon === 'axe' && W) axeDraw(hx, hy, wa, W);
    else if (P.weapon === 'bow') bowDraw(hx + 1, hy, P.wpn == null ? 0.15 : wa, 0, false, P.bow);   // the bow in his hand, in front of him, whatever he is doing
    armDraw(shNx, shNy, hx, hy, K, false);
  }
  if (off === 'block' && K.shield) shieldFront(K.shield, 6 + ln, shY + 10);
  if (K.plate) { limb(7, -4, hipY); if (!P.still) plateLife(ctx, K, P.cape || 0, SP.f, K.s, P.flash); }   // (still: a picture that is kept)
}
function drawKnight(ctx, x, y, face, P, W) { drawHuman(ctx, x, y, face, P, LOOKS.hero, W); fxHeld(ctx, P.weapon === 'bow' ? P.bow : W, LOOKS.hero.s < 0.8 ? -0.5 : 0, null); }   // (the tiny knight on the map: a tiny flame)
