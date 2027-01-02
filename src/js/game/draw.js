/* game/draw.js: draws the fight: darkness, figures, the aiming line, everything on the scene */

/* ---------- darkness in the crypt: everything outside the lights fades into the dark; the knight's lantern,
   the wall torches, fire and glowing blades cut soft holes, and the ghosts glow a little ---------- */
const DARK = { cv: null, c: null };
function drawDarkness(b) {
  if (!DARK.cv) { DARK.cv = mkCanvas(WB.w, WB.h); DARK.c = DARK.cv.getContext('2d'); }
  if (DARK.cv.width !== WB.w || DARK.cv.height !== WB.h) { DARK.cv.width = WB.w; DARK.cv.height = WB.h; }
  const d = DARK.c, h = G.hero, fl = Math.sin(T * 9) * 2 + Math.sin(T * 23) * 1;
  d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, WB.w, WB.h);
  d.fillStyle = 'rgba(5,4,10,0.88)'; d.fillRect(0, 0, WB.w, WB.h);
  d.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => { const g = d.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(0.55, 'rgba(0,0,0,' + (a * 0.75).toFixed(3) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(x - r, y - r, r * 2, r * 2); };
  hole(h.x + VIEW.ox, h.y - 26 + VIEW.oy, 92 + fl, 1);
  for (let i = 0; i < LIGHTS.length; i += 5) hole(LIGHTS[i], LIGHTS[i + 1], LIGHTS[i + 2] * 1.5 + 8, Math.min(1, LIGHTS[i + 4] * 1.8));
  for (const e of G.enemies) if (e.type === 'ghost' && !e.gone) hole(e.x + VIEW.ox, e.y - 13 + VIEW.oy, 30, 0.55 * e.alpha);
  for (const p of G.pickups) hole(p.x + VIEW.ox, p.y + VIEW.oy, 14, 0.5);
  d.globalCompositeOperation = 'source-over';
  b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(DARK.cv, 0, 0);
}

/* ---------- drawing the world ---------- */
/* a fighting knight, whole: shadow, dropped weapon, body, glowing gear. kit: { K: rig colours, sword, bow } (lookKit), your own when left out */
function myKit() { return { K: LOOKS.hero, sword: heroSword(), bow: heroBow() }; }
function drawHeroEnt(c) { drawFighter(c, G.hero, myKit()); }
function drawFighter(c, h, kit) {
  /* (h.hot 0..1: how far his weapon is lit, for fxBlade and fxBits) */
  if (h.unseen > 0) { pwFaint(c, h, (x) => drawFighter(x, h, kit)); return; } if (h.pw && !h.pw.on) { pwDraw(c, h, () => drawFighter(c, h, kit)); return; }
  const sw = kit.sword, bw = kit.bow, P = heroPose(h, bw), fall = h.dead ? Math.pow(clamp(((h.downT || 0) - 0.5) / 0.4, 0, 1), 2) : 0, d = h.dropW;
  shadowAt(c, h.x + h.face * 20 * fall, 10 + 14 * fall);
  if (d) {   // his dropped sword or bow
    spr(c, d.x, d.y, h.face, { rot: d.a });
    if (d.sw) { swordDraw(-sw.len * 0.45, 0, 0, sw, false); if (sw.glow) lightW(d.x, d.y, 16, sw.glow, 0.3); fxHeld(c, sw, 0, null); } else bowDraw(0, 0, -Math.PI / 2, 0, false, bw);
  }
  if (h.inv > 0 && !h.dead && !h.roll && ((h.inv * 14) | 0) % 2) c.globalAlpha = 0.45;
  drawHuman(c, h.x, h.y, h.face, P, kit.K, sw);
  if (G.L.dark && !fall) heroLantern(c, h, P);
  c.globalAlpha = 1;
  const W = P.weapon === 'sword' ? sw : P.weapon === 'bow' ? bw : null;
  const Q = P.off === 'sword' ? sw : W;   // (while he punches the ground his sword is in the other hand)
  if (Q && Q.fx) fxHeld(c, Q, W ? h.hot : 0, h);   // fire, lightning, shadow or ice lives on it: art/effects/weapons.js
  else if (W && W.glow && !P.rot) {
    const hipY = -20 + Math.round((P.crouch || 0) * 5) + (P.bob || 0), sx = 1 + Math.round(P.lean || 0), sy = hipY - 12, isBow = W === bw, a = P.off === 'bow' ? P.bowAng || 0 : P.arm, rch = 12 * (P.reach || 0.85), wa = isBow ? (P.off === 'bow' ? a : P.wpn) + Math.PI / 2 : P.wpn == null ? a : P.wpn;
    const hx = sx + Math.cos(a) * rch, hy = sy + Math.sin(a) * rch, bx = (u) => h.x + h.face * (hx + Math.cos(wa) * u), by = (u) => h.y + hy + Math.sin(wa) * u, u0 = isBow ? -11 : 5, u1 = isBow ? 11 : 22;
    lightW(bx((u0 + u1) / 2), by((u0 + u1) / 2), isBow ? 18 : 22, W.glow, isBow ? 0.32 : 0.4);
    if (Math.random() < (W.sparkle ? 0.18 : 0.12)) { const u = rand(u0, u1); part({ kind: 'ember', x: bx(u), y: by(u), vx: rand(-8, 8), vy: rand(-22, -6), life: rand(0.3, 0.6), size: 1, color: W.sparkle ? '#ffffff' : '#d6f2ff' }); }
    if (W.sparkle && Math.random() < 0.07) { const u = rand(u0, u1); part({ kind: 'star', x: bx(u), y: by(u), life: rand(0.25, 0.4), size: rand(2, 3.2), color: '#dff9ff' }); }   // the diamond twinkles
  }
}
/* the little lantern on his belt in dark lands (the darkness pass cuts a soft circle of light around him) */
function heroLantern(c, h, P) {
  const hipY = -20 + Math.round((P.crouch || 0) * 5) + (P.bob || 0), sw = Math.round(Math.sin(T * 4 + h.x * 0.05));
  spr(c, h.x, h.y, h.face);
  line(-4, hipY + 1, -6 + sw, hipY + 4, '#3a2e24');
  rect(-8 + sw, hipY + 4, 4, 5, '#4a3a2a'); rect(-7 + sw, hipY + 5, 2, 3, '#f2c86a'); dot(-7 + sw, hipY + 5, '#fff0c0'); rect(-8 + sw, hipY + 3, 4, 1, '#2e241c');
  lightW(h.x - h.face * (6 - sw), h.y + hipY + 7, 26, '#ffc070', 0.32);
}
function drawEnemy(c, e) {
  if (e.hidden) return; if (e.pw && !e.pw.on) { pwDraw(c, e, () => drawEnemy(c, e)); return; }
  if (typeof e.draw === 'function') { e.draw(c, e); return; }   // (an archer's draw is a number: how far his bow is pulled)
  switch (e.type) {   // the draw switch (new bosses: see the notes at the top of game/waves.js)
    case 'wolf': case 'icewolf': drawWolf(c, e); break;
    case 'crow': drawCrow(c, e); break;
    case 'icebat': drawBat(c, e); break;
    case 'ghost': drawGhost(c, e); break;
    case 'leech': drawLeech(c, e); break;
    case 'imp': drawImp(c, e); break;
    case 'skeleton': drawSkeleton(c, e); break;
    case 'goblin': shadowAt(c, e.x, 8); drawHuman(c, e.x, e.y, e.face, banditPose(e), LOOKS.goblin, GOBLIN_KNIFE); break;
    case 'cultist': shadowAt(c, e.x, 9); drawCultist(c, e); break;
    case 'shadowknight': shadowAt(c, e.x, 11); drawHuman(c, e.x, e.y, e.face, guardPose(e), LOOKS.shadowk, SHADOW_SWORD); lightW(e.x + e.face * 3, e.y - 49, 6, '#b080f0', 0.4); break;
    case 'ogre': drawOgre(c, e); break;
    case 'dragon': drawDragon(c, e); break;
    case 'bandit': shadowAt(c, e.x, 9); drawHuman(c, e.x, e.y, e.face, banditPose(e), LOOKS.bandit, BANDIT_AXE); break;
    case 'archer': shadowAt(c, e.x, 9); drawHuman(c, e.x, e.y, e.face, archerPose(e), LOOKS.archer, null); break;
    case 'guard': shadowAt(c, e.x, 10); drawHuman(c, e.x, e.y, e.face, guardPose(e), LOOKS.guard, GUARD_SWORD); break;
    case 'darkknight': shadowAt(c, e.x, 14); drawHuman(c, e.x, e.y, e.face, dkPose(e), LOOKS.dark, DK_SWORD); break;
    case 'golem': drawGolem(c, e); break; case 'icetroll': drawTroll(c, e); break; case 'icespider': drawSpider(c, e); break; case 'spiderling': drawSpiderling(c, e); break;
    case 'necromancer': drawNecro(c, e); break; case 'witch': drawWitch(c, e); break; case 'minotaur': drawMinotaur(c, e); break; case 'shadowking': drawKing(c, e); break;
  }
}
/* where the arrow will fly: dots running along its path, a mark where it lands, and corners around the first foe it will hit */
function drawAim(b) {
  const h = G.hero, B = h.bow; if (!B || h.dead) return;
  const pw = Math.max(B.pow, 0.25), v = arrowSpeed(pw), g = arrowGrav(pw), dx = Math.cos(B.ang) * h.face, dy = Math.sin(B.ang), o = bowOrigin(h, B.ang), full = B.pow >= 0.97;
  let x = o.x, y = o.y, vx = dx * v, vy = dy * v, run = 0, next = 14 + ((T * 26) % 9), hit = null, n = 0;
  const col = full ? '#dff4ff' : B.pow > 0.6 ? '#f6d27a' : '#f4ecd6';
  for (let i = 0; i < 260 && !hit; i++) {
    vy += g * 0.008; x += vx * 0.008; y += vy * 0.008; run += Math.hypot(vx, vy) * 0.008;
    if (y > GROUND - 1 || x < 2 || x > WORLD_W - 2) break;
    if (n > 0) for (const e of G.enemies) { if (e.gone || e.hidden || e.phased || e.unseen > 0) continue; const r = eRect(e); if (x > r.x0 - 4 && x < r.x1 + 4 && y > r.y0 - 4 && y < r.y1 + 4) { hit = r; break; } }
    if (run < next || hit) continue;
    next += 9; n++;
    const X = Math.round(x), Y = Math.round(y), s = n % 2 ? 2 : 1;
    b.globalAlpha = clamp(1.05 - run / 720, 0.3, 1);
    b.fillStyle = 'rgba(14,10,8,.65)'; b.fillRect(X, Y + 1, s + 1, s); b.fillStyle = col; b.fillRect(X, Y, s, s);
  }
  b.globalAlpha = 1; b.fillStyle = col; const X = Math.round(x), Y = Math.round(Math.min(y, GROUND - 1));
  if (hit) {   // corners around the foe
    const p = Math.round(Math.sin(T * 10)), q = [Math.round(hit.x0) - 4 - p, Math.round(hit.x1) + 3 + p, Math.round(hit.y0) - 4 - p, Math.round(Math.min(hit.y1, GROUND - 1)) + 2 + p]; b.fillStyle = full ? '#dff4ff' : '#ffd27a';
    for (const [cx, sx] of [[q[0], 1], [q[1], -1]]) for (const [cy, sy] of [[q[2], 1], [q[3], -1]]) { b.fillRect(Math.min(cx, cx + sx * 4), cy, 5, 1); b.fillRect(cx, Math.min(cy, cy + sy * 4), 1, 5); }
  } else if (y > GROUND - 1) { b.fillRect(X - 4, Y, 9, 1); b.fillRect(X - 2, Y - 1, 5, 1); }
  if (full) lightW(o.x + dx * 4, o.y + dy * 4, 18 + Math.sin(T * 20) * 3, '#9fd8ff', 0.5);
}
function drawEntities(c) {
  for (const p of G.pickups) drawPickup(c, p);
  if (G.egg) drawEgg(c, G.egg);
  for (const e of G.enemies) if (e.boss) drawEnemy(c, e);
  if (G.cat && G.cat.state !== 'gone') drawCat(c, G.cat);
  for (const e of G.enemies) if (!e.boss) drawEnemy(c, e);
  if (G.two && twoFriend(G.two)) drawEnemy(c, G.two.R); if (!G.noHero) drawHeroEnt(c);
  for (const p of G.projs) if (p.kind === 'harrow' || p.kind === 'earrow' || p.kind === 'shock') { drawProjectile(c, null, p); if (p.fx) pwArrow(c, p); } else if (p.kind === 'bk' && !p.glow) drawBossProj(c, p);
}
/* sprites go into E, get a dark outline + the land's colour grade, then sit on the scene */
function composeEntities(b, th, drawSprites, drawLoose) {
  const e = WB.ec;
  e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, WB.w, WB.h); e.setTransform(1, 0, 0, 1, VIEW.ox, VIEW.oy);
  drawSprites(e);
  e.setTransform(1, 0, 0, 1, 0, 0); makeOutline(th.outline || 'rgba(22,17,13,0.82)');
  if (drawLoose) { e.setTransform(1, 0, 0, 1, VIEW.ox, VIEW.oy); drawLoose(e); e.setTransform(1, 0, 0, 1, 0, 0); }
  if (th.tint) { e.globalCompositeOperation = 'source-atop'; e.fillStyle = th.tint; e.fillRect(0, 0, WB.w, WB.h); e.globalCompositeOperation = 'source-over'; }
  drawOutline(b); b.drawImage(WB.ecv, 0, 0);
}
function renderGame(c) {
  worldBuffers(VW / ZOOM);
  const b = WB.c, th = G.th, ci = Math.floor(G.camX);
  VIEW.ox = WB.M - ci; VIEW.oy = WB.M - VIEW_Y0;
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
  drawSceneBack(b, th, G.camX);
  composeEntities(b, th, drawEntities, (e) => { drawDust(e); drawPartsE(e); });
  b.setTransform(1, 0, 0, 1, VIEW.ox, VIEW.oy);
  for (const p of G.projs) if (p.kind === 'fireball' || p.kind === 'flame' || p.kind === 'dwave' || p.kind === 'orb') drawProjectile(null, b, p); else if (p.kind === 'bk' && p.glow) drawBossProj(b, p);
  drawFx(b); drawPartsB(b); drawAim(b);
  b.setTransform(1, 0, 0, 1, 0, 0);
  drawSceneFront(b, th, G.camX, G.amb);
  if (G.L.dark) drawDarkness(b);
  if (G.gloom > 0.01) drawGloom(b);   // the Shadow King's darkness (art/bosses/shadow-king.js)
  drawLights(b);
  const sh = shakeOff();
  blitWorld(c, G.camX, sh.x, sh.y);
  vignette(c, th.vig);
  drawTexts(c, sh); drawMiniHearts(c, sh);
  if (G.flash > 0) { c.fillStyle = 'rgba(250,244,226,' + Math.min(1, G.flash).toFixed(3) + ')'; c.fillRect(0, 0, VW, H); }
}
