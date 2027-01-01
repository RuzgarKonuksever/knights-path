/* art/bosses/ice-troll.js: the picture of the Ice Troll, also rolled up into a snowball */

/* ---------- the Ice Troll: white-blue hide, a shaggy white mane, tusks, icicles in the beard, an ice-studded club ---------- */
const TROLL = { sk: ['#eaf0f4', '#c6d3dc', '#9badbc', '#718597', '#4f6172'], fur: ['#fbfdfe', '#dfe7ec', '#b9c6d0'], tusk: '#f4eedb', eye: '#92f2ff', mouth: '#33202e', club: ['#907e68', '#6c5c4c', '#4c4036'], ice: ['#f2fbff', '#b8e6f6', '#76bad6'], hide: ['#6e5c4a', '#4e4034'] };
function drawTroll(ctx, e) {
  const Q = TROLL, S = Q.sk, curl = e.curl || 0;
  shadowAt(ctx, e.x, 32 * clamp(1 - (GROUND - e.y) / 300, 0.3, 1));
  if (curl > 0.55) { drawTrollBall(ctx, e); return; }
  const walk = Math.abs(e.vx) > 4 && e.onGround, ph = e.anim * 5, roar = e.state === 'roar' || e.state === 'rage', hold = e.hold || 0, lift = e.foot || 0;
  spr(ctx, e.x, e.y, e.face, { flash: e.flash > 0 });
  const bob = walk ? Math.round(Math.abs(Math.sin(ph)) * 2) : roar ? Math.round(Math.sin(T * 14)) : 0, cr = Math.round(curl * 14);
  const hipY = -32 + bob + cr, shY = -68 + bob + Math.round(cr * 1.4);
  let fn = [9, 0], ff = [-8, 0];
  if (!e.onGround) { fn = [11, -9]; ff = [-9, -5]; }
  else if (walk) { fn = [6 + Math.sin(ph) * 9, -Math.max(0, Math.cos(ph)) * 5]; ff = [-6 - Math.sin(ph) * 9, -Math.max(0, -Math.cos(ph)) * 5]; }
  else if (lift > 0) fn = [12, -14 * lift];
  const leg = (hx, f, far) => {
    const c0 = S[far ? 3 : 2], k = ik(hx, hipY, f[0], f[1] - 4, 17, 15, 1);
    line(hx, hipY, k[0], k[1], c0, 11); line(k[0], k[1], k[2], k[3], c0, 9); line(hx + 4, hipY + 1, k[0] + 4, k[1], S[far ? 2 : 1], 2);
    const fx = Math.round(k[2]), fy = Math.round(k[3]) + 4;
    rect(fx - 6, fy - 4, 16, 4, c0); rect(fx - 6, fy - 4, 16, 1, S[far ? 2 : 1]); dot(fx + 9, fy - 2, Q.tusk); dot(fx + 6, fy - 1, Q.tusk);
  };
  { // the back arm: long, knuckles near the ground (raised when lifting a boulder or roaring)
    const sx = -10, sy = shY + 9, sw = walk ? Math.sin(ph) * 6 : 0, tx = hold > 0 ? -4 : roar ? -16 : -7 - sw, ty = hold > 0 ? shY - 18 : roar ? shY - 14 : hipY + 12, k = ik(sx, sy, tx, ty, 17, 16, -1);
    line(sx, sy, k[0], k[1], S[3], 10); line(k[0], k[1], tx, ty, S[3], 9); disc(tx, ty + 1, 6, S[3]); dot(tx + 4, ty + 4, Q.tusk);
  }
  leg(-8, ff, true); leg(8, fn, false);
  poly([-22, shY + 10, -14, shY - 4, 4, shY - 6, 16, shY, 22, shY + 14, 24, hipY - 6, 18, hipY + 4, -14, hipY + 4, -22, hipY - 10], S[1]);
  poly([-22, shY + 10, -14, shY - 4, -4, shY - 5, -8, hipY + 4, -14, hipY + 4, -22, hipY - 10], S[2]);
  oval(10, hipY - 11, 14, 11, S[0]); oval(12, hipY - 9, 9, 7, mix(S[0], '#ffffff', 0.4)); line(2, hipY - 3, 18, hipY - 3, S[2]);
  poly([-26, shY + 20, -22, shY - 2, -10, shY - 11, 6, shY - 11, 15, shY - 4, 9, shY + 3, 2, shY + 6, -5, shY + 13, -10, shY + 8, -14, shY + 20, -19, shY + 13], Q.fur[1]);
  line(-20, shY - 1, 4, shY - 10, Q.fur[0], 2); for (let i = 0; i < 5; i++) line(-22 + i * 5, shY + 2 + i, -24 + i * 5, shY + 12 + (i % 2) * 5, Q.fur[2]);
  for (let i = 0; i < 3; i++) poly([-20 + i * 6, shY + 16 - i * 2, -18 + i * 6, shY + 23 - i * 2, -16 + i * 6, shY + 16 - i * 2], Q.ice[1]);
  poly([-14, hipY - 1, 18, hipY - 1, 16, hipY + 10, 6, hipY + 14, -2, hipY + 9, -14, hipY + 6], Q.hide[0]); line(-14, hipY - 1, 18, hipY - 1, Q.hide[1], 2); dot(4, hipY + 3, Q.hide[1]);
  const hx = 18, hy = shY + 7 - (roar ? 3 : 0);
  poly([hx - 7, hy + 2, hx - 6, hy - 7, hx, hy - 11, hx + 8, hy - 9, hx + 12, hy - 3, hx + 13, hy + 5, hx + 8, hy + 10, hx - 2, hy + 9], S[1]);
  poly([hx - 7, hy + 2, hx - 6, hy - 7, hx - 2, hy - 10, hx - 1, hy + 9, hx - 2, hy + 9], S[2]);
  poly([hx - 6, hy - 4, hx - 13, hy - 9, hx - 6, hy - 1], S[2]);
  poly([hx - 3, hy - 9, hx + 1, hy - 15, hx + 6, hy - 12, hx + 9, hy - 9], Q.fur[0]);
  line(hx + 1, hy - 6, hx + 12, hy - 4, S[3], 2);
  dot(hx + 8, hy - 3, Q.eye); dot(hx + 7, hy - 3, '#2a3a48');
  poly([hx + 11, hy - 4, hx + 16, hy + 1, hx + 12, hy + 2], S[2]);
  if (roar) { poly([hx + 2, hy + 3, hx + 12, hy + 3, hx + 11, hy + 10, hx + 3, hy + 9], Q.mouth); rect(hx + 4, hy + 9, 6, 1, S[1]); }
  else line(hx + 3, hy + 5, hx + 11, hy + 5, '#3a2a36');
  rect(hx + 4, hy + 2, 1, 4, Q.tusk); rect(hx + 10, hy + 2, 1, 4, Q.tusk);
  for (let i = 0; i < 3; i++) poly([hx + 2 + i * 4, hy + 9, hx + 3 + i * 4, hy + 13 + (i % 2) * 2, hx + 4 + i * 4, hy + 9], Q.ice[1]);
  lightW(e.x + e.face * (hx + 8), e.y + hy - 3, 7, '#8fe8ff', 0.5);
  if (hold > 0) {   // both hands up, an ice boulder overhead
    const bx = 2, by = shY - 26, r = 4 + hold * 7, k = ik(8, shY + 8, bx + 7, by + 6, 15, 15, -1);
    line(8, shY + 8, k[0], k[1], S[1], 10); line(k[0], k[1], bx + 7, by + 6, S[1], 8);
    disc(bx, by, r + 1, '#3e6a86'); disc(bx, by, r, Q.ice[2]); disc(bx - 2, by - 2, r * 0.6, Q.ice[1]); dot(bx - 3, by - 4, '#ffffff');
    disc(bx + 7, by + 6, 5, S[1]);
  } else {
    const a = e.arm == null ? 1 : e.arm, sx = 8, sy = shY + 8, hnx = sx + Math.cos(a) * 26, hny = sy + Math.sin(a) * 26, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
    const cx0 = hnx - dx * 4, cy0 = hny - dy * 4, cx1 = hnx + dx * 34, cy1 = hny + dy * 34;
    poly([cx0 + nx * 2, cy0 + ny * 2, cx1 + nx * 5, cy1 + ny * 5, cx1 - nx * 5, cy1 - ny * 5, cx0 - nx * 2, cy0 - ny * 2], Q.club[1]);
    line(cx0 + nx * 1.5, cy0 + ny * 1.5, cx1 + nx * 4, cy1 + ny * 4, Q.club[0]); line(cx0 - nx * 2, cy0 - ny * 2, cx1 - nx * 5, cy1 - ny * 5, Q.club[2]);
    for (let i = 0; i < 3; i++) { const u = 20 + i * 6, s = i % 2 ? 1 : -1, px = hnx + dx * u + nx * 5 * s, py = hny + dy * u + ny * 5 * s; poly([px - dx * 2, py - dy * 2, px + nx * 4 * s, py + ny * 4 * s, px + dx * 2, py + dy * 2], Q.ice[1]); }
    const k = ik(sx, sy, hnx, hny, 14, 14, -1);
    line(sx, sy, k[0], k[1], S[1], 10); line(k[0], k[1], hnx, hny, S[1], 8); line(sx - 2, sy - 3, k[0] - 1, k[1] - 4, S[0], 2);
    disc(hnx, hny, 5, S[2]); disc(hnx - 1, hny - 1, 3.5, S[1]);
  }
  oval(8, shY + 6, 8, 6, S[1]); oval(7, shY + 4, 5, 3, S[0]);
}
function drawTrollBall(ctx, e) {   // curled up into a great snowball
  const Q = TROLL, r = 22, sp = e.spin || 0;
  spr(ctx, e.x, e.y - r, 1, { flash: e.flash > 0 });
  disc(0, 0, r + 1, Q.fur[2]); disc(-1, -1, r - 1, Q.fur[1]); disc(-6, -7, 9, Q.fur[0]);
  for (let i = 0; i < 6; i++) {
    const a = sp + i * 1.047, c = Math.cos(a), s = Math.sin(a);
    line(c * 7, s * 7, c * (r - 2), s * (r - 2), Q.fur[2]);
    if (i % 2) poly([c * (r - 3) - s * 2, s * (r - 3) + c * 2, c * (r + 4), s * (r + 4), c * (r - 3) + s * 2, s * (r - 3) - c * 2], Q.ice[1]);
  }
  disc(Math.cos(sp + 0.6) * 12, Math.sin(sp + 0.6) * 12, 5, Q.sk[2]); disc(Math.cos(sp + 3.4) * 13, Math.sin(sp + 3.4) * 13, 4, Q.sk[3]);
  lightW(e.x, e.y - r, 24, '#bfefff', 0.18);
}
