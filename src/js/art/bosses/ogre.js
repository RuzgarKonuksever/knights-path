/* art/bosses/ogre.js: the picture of Grumbold the Ogre */

const OGRE = { sk: ['#9a9274', '#7b745b', '#5f5946', '#474233'], tusk: '#ddd3b3', horn: ['#d0c5a7', '#9e9378'], eye: '#e4a845', cloth: ['#5f4835', '#47362a'], fur: ['#8a7660', '#6e5d4b'], strap: '#3c2e24', club: ['#7a5b3e', '#5b432d', '#3f2e20'], stud: '#9a9c99' };
function drawOgre(ctx, e) {
  const Q = OGRE, walk = Math.abs(e.vx) > 5 && e.onGround, air = !e.onGround, ph = e.anim * 6.5, sq = e.squat ? 6 : 0;
  shadowAt(ctx, e.x, 32);
  spr(ctx, e.x, e.y, e.face, { flash: e.flash > 0 });
  const bob = walk ? Math.round(Math.abs(Math.sin(ph)) * 2) : Math.round(Math.sin(T * 2) * 1), hipY = -32 + sq + bob, shY = -68 + sq + bob;
  let fn, ff;
  if (air) { fn = [9, -10]; ff = [-8, -6]; }
  else if (walk) { fn = [4 + Math.sin(ph) * 9, -Math.max(0, Math.cos(ph)) * 5]; ff = [-4 + Math.sin(ph + 3.1) * 9, -Math.max(0, Math.cos(ph + 3.1)) * 5]; }
  else if (sq) { fn = [13, 0]; ff = [-12, 0]; }
  else { fn = [9, 0]; ff = [-8, 0]; }
  const leg = (hx, f, far) => { const k = ik(hx, hipY, f[0], f[1] - 4, 17, 15, 1); line(hx, hipY, k[0], k[1], Q.sk[far ? 2 : 1], 9); line(k[0], k[1], k[2], k[3], Q.sk[far ? 3 : 2], 7); rect(Math.round(k[2]) - 5, Math.round(k[3]), 13, 4, far ? Q.strap : Q.cloth[1]); rect(Math.round(k[2]) + 6, Math.round(k[3]) + 2, 3, 2, Q.tusk); };
  const sw = walk ? Math.sin(ph) * 5 : 0;
  { const sx = -11, sy = shY + 6, hx = -10 - sw, hy = hipY + 4, k = ik(sx, sy, hx, hy, 15, 14, -1); line(sx, sy, k[0], k[1], Q.sk[2], 9); line(k[0], k[1], hx, hy, Q.sk[3], 8); disc(hx, hy + 1, 5, Q.sk[3]); }
  leg(-7, ff, true); leg(7, fn, false);
  poly([-18, shY + 4, -10, shY - 2, 10, shY, 18, shY + 6, 22, shY + 18, 25, hipY - 8, 20, hipY + 4, -12, hipY + 4, -20, hipY - 10, -21, shY + 16], Q.sk[1]);
  poly([-18, shY + 4, -10, shY - 2, -6, shY, -8, hipY, -12, hipY + 4, -20, hipY - 10, -21, shY + 16], Q.sk[2]);
  oval(10, hipY - 12, 13, 11, Q.sk[0]); oval(12, hipY - 10, 10, 8, mix(Q.sk[0], '#b8b392', 0.4)); dot(13, hipY - 9, Q.sk[2]);
  line(2, shY + 8, 14, shY + 12, Q.sk[2]); line(-4, shY + 2, 8, shY + 3, Q.sk[0]);
  poly([-16, shY + 2, -6, shY - 3, 6, shY + 1, 0, shY + 12, -14, shY + 14], Q.fur[0]);
  for (let i = 0; i < 5; i++) line(-14 + i * 4, shY + 12, -15 + i * 4, shY + 16, Q.fur[1]);
  line(-6, shY - 2, 16, hipY - 2, Q.strap, 2);
  poly([-14, hipY - 2, 20, hipY - 2, 18, hipY + 12, 6, hipY + 17, -4, hipY + 12, -14, hipY + 8], Q.cloth[0]);
  rect(-14, hipY - 3, 34, 3, Q.strap); line(-10, hipY + 6, -4, hipY + 12, Q.cloth[1]); line(10, hipY + 4, 6, hipY + 16, Q.cloth[1]);
  const hx = 15, hy = shY - 4, roar = !!e.roarFx;
  poly([hx - 7, hy + 4, hx - 6, hy - 6, hx + 1, hy - 10, hx + 8, hy - 7, hx + 10, hy - 1, hx + 9, hy + 6, hx + 2, hy + 9, hx - 4, hy + 8], Q.sk[1]);
  poly([hx - 7, hy + 4, hx - 6, hy - 6, hx - 2, hy - 8, hx - 3, hy + 8], Q.sk[2]);
  line(hx - 2, hy - 4, hx + 9, hy - 2, Q.sk[3], 2); dot(hx + 6, hy - 1, Q.eye); dot(hx + 7, hy - 1, '#2a1c12');
  rect(hx + 8, hy, 2, 3, Q.sk[2]);
  if (roar) { poly([hx + 1, hy + 4, hx + 10, hy + 3, hx + 9, hy + 10, hx + 2, hy + 9], '#2a1714'); rect(hx + 3, hy + 9, 6, 2, Q.sk[1]); }
  else line(hx + 2, hy + 5, hx + 9, hy + 5, '#3a2a24');
  rect(hx + 2, hy + 2, 1, 4, Q.tusk); rect(hx + 8, hy + 2, 1, 4, Q.tusk);
  line(hx - 3, hy - 7, hx - 7, hy - 12, Q.horn[1], 2); line(hx + 2, hy - 9, hx + 2, hy - 14, Q.horn[0], 2); dot(hx + 3, hy - 15, Q.horn[0]);
  dot(hx - 6, hy - 1, Q.sk[0]); dot(hx - 7, hy, Q.sk[2]);
  const a = e.arm == null ? 1.1 : e.arm, sx = 8, sy = shY + 7, hnx = sx + Math.cos(a) * 26, hny = sy + Math.sin(a) * 26, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  const cx0 = hnx - dx * 3, cy0 = hny - dy * 3, cx1 = hnx + dx * 34, cy1 = hny + dy * 34;
  poly([cx0 + nx * 2, cy0 + ny * 2, cx1 + nx * 5, cy1 + ny * 5, cx1 - nx * 5, cy1 - ny * 5, cx0 - nx * 2, cy0 - ny * 2], Q.club[1]);
  line(cx0 + nx * 1.5, cy0 + ny * 1.5, cx1 + nx * 4, cy1 + ny * 4, Q.club[0]); line(cx0 - nx * 2, cy0 - ny * 2, cx1 - nx * 5, cy1 - ny * 5, Q.club[2]);
  for (let i = 0; i < 4; i++) { const u = 18 + i * 5; dot(hnx + dx * u + nx * (i % 2 ? 4 : -4), hny + dy * u + ny * (i % 2 ? 4 : -4), Q.stud); }
  const k = ik(sx, sy, hnx, hny, 14, 14, -1);
  line(sx, sy, k[0], k[1], Q.sk[1], 10); line(k[0], k[1], hnx, hny, Q.sk[1], 8); line(sx - 2, sy - 3, k[0] - 1, k[1] - 4, Q.sk[0], 2);
  disc(hnx, hny, 5, Q.sk[2]); disc(hnx - 1, hny - 1, 3.5, Q.sk[1]);
  oval(sx, sy - 2, 8, 6, Q.sk[1]); oval(sx - 1, sy - 4, 5, 3, Q.sk[0]);
}
