/* art/beasts/wolf.js: the grey wolf and the ice wolf */

/* =====================================================================
   BEASTS — grey wolf, red-eyed crow, the ogre brute, Ember the dragon
   (also drawn tiny while hatching), the scaly egg, the orange tabby,
   projectiles and pickups. All pixel-rasterized like the people.
   ===================================================================== */
const WOLF = { fur: ['#a29c90', '#7f7a71', '#5f5b55', '#46433f'], belly: '#bdb5a5', eye: '#e2b04a', nose: '#211d1b', teeth: '#e8e2d2', mouth: '#5a2a26' };
const ICEWOLF = { fur: ['#eef2f4', '#cbd5dc', '#9eacb8', '#6f7d8a'], belly: '#f6f9fa', eye: '#8fe0ff', nose: '#2a3038', teeth: '#ffffff', mouth: '#5a3a46', glow: '#9fe6ff' };
function wolfLeg(jx, jy, fx, fy, col, paw) {
  const k = ik(jx, jy, fx, fy - 1, 5, 5.5, -1);
  line(jx, jy, k[0], k[1], col, 2); line(k[0], k[1], k[2], k[3], col);
  rect(Math.round(k[2]), Math.round(k[3]), 2, 1, paw);
}
function drawWolf(ctx, e) {
  const Q = e.type === 'icewolf' ? ICEWOLF : WOLF, st = e.state, cr = st === 'crouch' ? 1 : 0, air = !e.onGround, run = !air && Math.abs(e.vx) > 25;
  shadowAt(ctx, e.x, 13);
  const tilt = air ? clamp(e.vy / 700, -0.35, 0.35) : 0;
  spr(ctx, e.x, e.y, e.face, { flash: e.flash > 0, rot: tilt, px: 0, py: -10 });
  const ph = e.anim * 15, sq = cr * 3, bY = -17 + sq + (run ? Math.round(Math.abs(Math.sin(ph)) * 1) : 0), lY = -9 + sq * 0.6;
  let f1, f2, b1, b2;
  if (air) { f1 = [17, -9]; f2 = [15, -7]; b1 = [-18, -4]; b2 = [-16, -2]; }
  else if (run) { const s = Math.sin, c = Math.cos; f1 = [9 + s(ph) * 6, -Math.max(0, c(ph)) * 4]; f2 = [9 + s(ph + 3.1) * 6, -Math.max(0, c(ph + 3.1)) * 4]; b1 = [-10 + s(ph + 1.6) * 6, -Math.max(0, c(ph + 1.6)) * 4]; b2 = [-10 + s(ph + 4.7) * 6, -Math.max(0, c(ph + 4.7)) * 4]; }
  else if (cr) { f1 = [13, 0]; f2 = [11, 0]; b1 = [-8, 0]; b2 = [-10, 0]; }
  else { f1 = [10, 0]; f2 = [8, 0]; b1 = [-9, 0]; b2 = [-11, 0]; }
  wolfLeg(8, lY - 1, f2[0], f2[1], Q.fur[2], Q.fur[3]); wolfLeg(-10, lY - 2, b2[0], b2[1], Q.fur[2], Q.fur[3]);
  const tw = Math.sin(T * 6 + e.x * 0.1), tx = run || air ? -24 : cr ? -21 : -21, ty = run || air ? bY + 1 + tw : cr ? lY + 3 : bY + 8 + tw;
  line(-14, bY + 3, tx, ty, Q.fur[1], 3); line(tx + 2, ty, tx, ty, Q.fur[0], 2); line(-14, bY + 2, tx + 4, ty - 2, Q.fur[2]);
  poly([-15, bY + 2, -5, bY, 6, bY - 1, 10, bY - 2, 13, lY - 3, 10, lY + 1, 0, lY, -10, lY, -15, lY - 2], Q.fur[1]);
  poly([-15, bY + 2, -5, bY, 6, bY - 1, 9, bY - 2, 6, bY + 2, -5, bY + 3, -14, bY + 4], Q.fur[2]);
  line(-8, lY, 6, lY, Q.belly); poly([9, bY + 1, 13, lY - 3, 10, lY + 1, 8, lY - 2], Q.fur[0]);
  for (let i = -12; i < 6; i += 4) dot(i, bY + 1, Q.fur[3]);
  const hx = 15, hy = bY - 3 + cr * 4 + (air ? -1 : 0), jaw = air || cr ? 1 : 0;
  poly([9, bY - 1, hx - 3, hy - 3, hx - 2, hy + 3, 10, lY - 2], Q.fur[1]);
  poly([hx - 4, hy - 3, hx + 1, hy - 4, hx + 3, hy - 2, hx + 9, hy, hx + 9, hy + 2, hx + 3, hy + 3, hx - 3, hy + 3], Q.fur[1]);
  line(hx - 3, hy - 3, hx + 2, hy - 3, Q.fur[0]); line(hx + 3, hy - 1, hx + 8, hy, Q.fur[0]);
  if (cr || air) { poly([hx - 3, hy - 3, hx - 7, hy - 5, hx - 1, hy - 2], Q.fur[2]); poly([hx - 1, hy - 3, hx - 4, hy - 6, hx + 1, hy - 3], Q.fur[1]); }
  else { poly([hx - 3, hy - 3, hx - 2, hy - 8, hx, hy - 3], Q.fur[2]); poly([hx - 1, hy - 3, hx + 1, hy - 7, hx + 2, hy - 3], Q.fur[1]); }
  dot(hx + 1, hy - 1, Q.eye); dot(hx, hy - 2, Q.fur[3]); dot(hx + 9, hy, Q.nose);
  if (jaw) { rect(hx + 3, hy + 2, 6, 1, Q.mouth); dot(hx + 4, hy + 1, Q.teeth); dot(hx + 7, hy + 1, Q.teeth); line(hx + 2, hy + 3, hx + 7, hy + 4, Q.fur[2]); }
  else line(hx + 3, hy + 2, hx + 8, hy + 2, Q.fur[3]);
  dot(hx - 1, hy + 2, Q.belly);
  wolfLeg(9, lY - 1, f1[0], f1[1], Q.fur[1], Q.fur[3]); wolfLeg(-9, lY - 2, b1[0], b1[1], Q.fur[1], Q.fur[3]);
  if (Q.glow) lightW(e.x + e.face * (hx + 1), e.y + hy - 1, 6, Q.glow, 0.45);
}
