/* art/bosses/swamp-witch.js: the picture of the Swamp Witch and her flock of crows */

/* ---------- the Swamp Witch: a crooked hat, grey hair, green skin, a hooked nose; potions at her sash; or a flock of crows ---------- */
const WITCH = { hat: ['#473e58', '#342c42', '#5e5570'], band: '#7c4e3a', buckle: '#dcbc62', skin: ['#b8c892', '#94a674', '#6e8054'], hair: ['#a4a4a8', '#7e7e84', '#5e5e64'],
  dress: ['#4a583e', '#38442f', '#60704e'], shawl: ['#5e4c60', '#48394a'], rag: '#6a5640', eye: '#f6e66c', pot: ['#d2ff98', '#88e052', '#3e9030'], glass: '#dcefe4', cork: '#8a6a44', stick: ['#6c5438', '#4a3a28'], shoe: '#2a2420' };
function drawFlock(ctx, e) {
  const d = e.flyDir || e.face;
  for (let i = 0; i < 7; i++) {
    const q = i * 0.9 + e.anim * 5, r = 8 + (i % 3) * 5, x = e.fx + Math.cos(q) * r * 1.2, y = e.fy + Math.sin(q * 1.3) * r * 0.55;
    drawCrow(ctx, { x, y: y + 7, face: d, flap: e.anim * 14 + i * 1.3, anim: e.anim + i, state: 'walk', flash: 0, vx: 0, vy: 0 });
  }
  lightW(e.fx, e.fy, 26, '#9cff6a', 0.15);
}
function drawWitch(ctx, e) {
  if (e.crows) { drawFlock(ctx, e); return; }
  const a = clamp(e.alpha == null ? 1 : e.alpha, 0, 1); if (a <= 0.02) return;
  const Q = WITCH, st = e.state, walk = Math.abs(e.vx) > 6, ph = e.anim * 8, bob = walk ? Math.round(Math.abs(Math.sin(ph))) : 0, pot = e.pot || 0, cack = st === 'cackle' || e.cackle;
  shadowAt(ctx, e.x, 11);
  ctx.globalAlpha = a;
  spr(ctx, e.x, e.y, e.face, { flash: e.flash > 0 });
  const sx = -11, sTop = -38 + bob;
  line(sx, 0, sx + 2, sTop, Q.stick[0], 2); line(sx + 2, sTop, sx + 5, sTop - 3, Q.stick[1]); dot(sx + 1, sTop + 4, Q.stick[1]);
  const w = Math.sin(T * 5 + e.x) * 1.2, sh = -30 + bob, step = walk ? Math.round(Math.sin(ph) * 2) : 0;
  poly([-5, sh, 6, sh, 9, -12, 11, -2, 7 + w, 1, 3, -2, -1, 1, -5, -2, -9 - w, 1, -11, -3, -8, -14], Q.dress[0]);
  poly([-5, sh, -1, sh, -3, -2, -9 - w, 1, -11, -3, -8, -14], Q.dress[1]);
  line(4, sh + 2, 8, -4, Q.dress[2]); rect(2, -15, 3, 3, Q.rag); dot(3, -14, Q.dress[1]);
  poly([2 + step, -1, 9 + step, -1, 11 + step, -4, 6 + step, -3], Q.shoe); dot(11 + step, -5, Q.shoe);
  rect(-6, -20 + bob, 12, 2, Q.rag); rect(-4, -18 + bob, 2, 3, Q.pot[2]); dot(-4, -19 + bob, Q.cork); rect(0, -18 + bob, 2, 3, Q.pot[1]); dot(0, -19 + bob, Q.cork);
  poly([-7, sh - 4, 5, sh - 4, 8, sh + 3, 2, sh + 8, -4, sh + 6, -8, sh + 2], Q.shawl[0]); line(-7, sh - 3, 5, sh - 3, Q.shawl[1]);
  for (let i = 0; i < 4; i++) dot(-6 + i * 3, sh + 6 + (i % 2), Q.shawl[1]);
  line(-4, sh - 1, sx + 2, sTop + 6, Q.shawl[1], 2); dot(sx + 2, sTop + 6, Q.skin[1]);
  const tb = cack ? 1 : 0, hx = 5 - tb, hy = -36 + bob - tb, laugh = cack && Math.sin(T * 28) > 0;
  poly([hx - 6, hy - 6, hx - 2, hy - 8, hx - 3, hy + 6, hx - 9, hy + 12, hx - 8, hy + 2], Q.hair[1]); line(hx - 5, hy - 4, hx - 8, hy + 10, Q.hair[0]); line(hx - 3, hy - 2, hx - 6, hy + 11, Q.hair[2]);
  rect(hx - 2, hy - 6, 6, 7, Q.skin[0]); rect(hx - 2, hy - 6, 2, 7, Q.skin[1]);
  poly([hx + 3, hy - 4, hx + 9, hy - 1, hx + 6, hy + 1, hx + 3, hy - 1], Q.skin[1]); dot(hx + 6, hy - 2, Q.skin[2]);
  poly([hx + 1, hy + 1, hx + 5, hy + 2, hx + 2, hy + 4], Q.skin[0]);
  dot(hx + 2, hy - 4, Q.eye);
  if (cack) { rect(hx + 1, hy, 3, laugh ? 2 : 1, '#2a1a1a'); dot(hx + 2, hy, '#e8e0c8'); } else line(hx + 1, hy + 1, hx + 3, hy + 1, '#3a2a2a');
  rect(hx - 9, hy - 7, 17, 2, Q.hat[1]); rect(hx - 9, hy - 7, 17, 1, Q.hat[2]);
  poly([hx - 6, hy - 8, hx + 5, hy - 8, hx + 1, hy - 17, hx - 4, hy - 24, hx - 11, hy - 23, hx - 5, hy - 17], Q.hat[0]);
  poly([hx - 6, hy - 8, hx - 2, hy - 8, hx - 3, hy - 17, hx - 4, hy - 24, hx - 11, hy - 23, hx - 5, hy - 17], Q.hat[1]);
  line(hx + 1, hy - 9, hx - 2, hy - 18, Q.hat[2]);
  rect(hx - 5, hy - 11, 10, 2, Q.band); rect(hx - 1, hy - 11, 2, 2, Q.buckle);
  const ang = pot > 0 ? lerp(0.8, -2.5, easeOut(pot)) : cack ? -1.3 : st === 'crowOut' ? -1.8 : 0.8;
  const ax = 3, ay = sh + 1, hx2 = ax + Math.cos(ang) * 10, hy2 = ay + Math.sin(ang) * 10;
  line(ax, ay, hx2, hy2, Q.shawl[0], 2); dot(hx2, hy2, Q.skin[0]); dot(hx2 + 1, hy2, Q.skin[1]);
  if (pot > 0) { rect(hx2 - 2, hy2 - 6, 4, 5, Q.pot[1]); rect(hx2 - 1, hy2 - 8, 2, 2, Q.glass); dot(hx2 - 1, hy2 - 9, Q.cork); dot(hx2 - 1, hy2 - 5, Q.pot[0]); }
  ctx.globalAlpha = 1;
  lightW(e.x + e.face * (hx + 2), e.y + hy - 4, 6, '#f0e070', 0.45 * a);
  if (pot > 0) lightW(e.x + e.face * hx2, e.y + hy2 - 4, 14 + pot * 6, '#9cff6a', 0.45 * a);
}
