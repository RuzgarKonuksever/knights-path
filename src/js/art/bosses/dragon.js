/* art/bosses/dragon.js: the picture of Ember the Dragon, and of the egg */

const DRAKE = { sc: ['#8f4f3d', '#6e3a2d', '#522a21', '#3b1d18'], belly: ['#b7925f', '#977649', '#7a5d3a'], horn: ['#d6caa9', '#a99c7e'], wing: ['#5c2f29', '#45221e', '#7a4236'], strut: '#2e1714', eye: '#f2c14e', teeth: '#ece4cf', mouth: '#3a1410' };
function dragonWing(fl, far) {
  const Q = DRAKE, jx = far ? 6 : 0, jy = -40, ex = jx - 10, ey = jy - 12 - fl * 22, tx = jx - 36, ty = jy - 20 - fl * 40, f1x = jx - 44, f1y = jy - 2 - fl * 24, f2x = jx - 26, f2y = jy + 8 - fl * 10;
  poly([jx, jy, ex, ey, tx, ty, f1x, f1y, jx - 34, jy + 6 - fl * 14, f2x, f2y, jx - 12, jy + 10 - fl * 3, jx - 2, jy + 6], far ? Q.wing[1] : Q.wing[0]);
  line(jx, jy, ex, ey, Q.strut, 3); line(ex, ey, tx, ty, Q.strut, 2); line(ex, ey, f1x, f1y, Q.strut); line(ex, ey, f2x, f2y, Q.strut); line(ex, ey, jx - 34, jy + 6 - fl * 14, Q.strut);
  if (!far) { line(ex - 1, ey + 2, tx + 3, ty + 4, Q.wing[2]); dot(ex, ey - 2, Q.horn[0]); }
}
function drawDragon(ctx, e) {
  const Q = DRAKE, s = e.scale || 1, fl = Math.sin(e.flap || 0), hy = Math.round(e.headY || 0), jm = clamp(e.mouth || 0, 0, 1), landed = e.landed;
  shadowAt(ctx, e.x, 40 * s * clamp(1 - (GROUND - e.y) / 300, 0.25, 1));
  spr(ctx, e.x, e.y, e.face, { flash: e.flash > 0, s });
  const wf = landed ? -0.25 + fl * 0.15 : fl;
  dragonWing(wf, true);
  const leg = (jx, jy, fx, fy, far) => { const k = ik(jx, jy, fx, fy - 2, 12, 11, -1), c1 = Q.sc[far ? 3 : 1], c2 = Q.sc[far ? 3 : 2]; line(jx, jy, k[0], k[1], c1, 7); line(k[0], k[1], k[2], k[3], c2, 5); rect(Math.round(k[2]) - 2, Math.round(k[3]) - 1, 7, 3, c2); dot(Math.round(k[2]) + 5, Math.round(k[3]) + 1, Q.horn[1]); };
  if (landed) { leg(-16, -22, -18, 0, true); leg(14, -22, 16, 0, true); } else { leg(-16, -22, -24, -14, true); leg(14, -24, 10, -16, true); }
  let px = -30, py = -30;
  for (let i = 1; i <= 10; i++) {
    const u = i / 10, x = -30 - u * 50, y = -30 + u * 22 + Math.sin(T * 3 + u * 4) * (1.5 + u * 6), th = Math.max(2, 8 * (1 - u) + 2);
    line(px, py, x, y, Q.sc[1], th); line(px, py - th / 2 + 1, x, y - th / 2 + 1, Q.sc[0]);
    if (i % 2 === 0 && i < 10) poly([x - 2, y - th / 2, x, y - th / 2 - 4, x + 2, y - th / 2], Q.horn[1]);
    px = x; py = y;
  }
  poly([px, py - 4, px - 7, py, px, py + 4, px + 2, py], Q.sc[2]);
  poly([-34, -32, -24, -44, -6, -48, 12, -46, 24, -38, 26, -26, 18, -16, 0, -13, -18, -15, -32, -22], Q.sc[1]);
  poly([-34, -32, -24, -44, -6, -48, 12, -46, 8, -42, -6, -43, -22, -39, -31, -30], Q.sc[0]);
  poly([22, -32, 26, -26, 18, -16, 0, -13, -18, -15, -16, -20, 0, -18, 14, -22], Q.belly[0]);
  for (let x = -12; x < 20; x += 5) line(x, -14 - (x > 10 ? 2 : 0), x + 2, -19 - (x > 10 ? 3 : 0), Q.belly[1]);
  for (let i = 0; i < 6; i++) { const x = -26 + i * 7, y = -44 - (i > 1 && i < 5 ? 3 : 0); poly([x - 2, y + 1, x + 1, y - 4, x + 3, y + 1], Q.horn[1]); }
  for (let i = 0; i < 14; i++) dot(-28 + ((i * 37) % 48), -38 + ((i * 13) % 18), Q.sc[2]);
  const hx = 50, hyy = -50 + hy;
  let nx0 = 16, ny0 = -36;
  for (let i = 1; i <= 6; i++) {
    const u = i / 6, x = 16 + u * (hx - 20), y = -36 - Math.sin(u * Math.PI * 0.5) * 12 + u * (hy - 2), th = 10 - u * 3;
    line(nx0, ny0, x, y, Q.sc[1], th); line(nx0 + 1, ny0 + th / 2 - 1, x + 1, y + th / 2 - 1, Q.belly[0], 2); line(nx0, ny0 - th / 2 + 1, x, y - th / 2 + 1, Q.sc[0]);
    if (i % 2) poly([x - 2, y - th / 2, x - 1, y - th / 2 - 4, x + 2, y - th / 2], Q.horn[1]);
    nx0 = x; ny0 = y;
  }
  line(hx - 4, hyy - 5, hx - 15, hyy - 11, Q.horn[0], 2); line(hx - 15, hyy - 11, hx - 19, hyy - 10, Q.horn[0]);
  line(hx - 2, hyy - 6, hx - 9, hyy - 14, Q.horn[1], 2); line(hx - 9, hyy - 14, hx - 12, hyy - 15, Q.horn[1]);
  poly([hx - 6, hyy - 5, hx + 2, hyy - 7, hx + 8, hyy - 5, hx + 16, hyy - 3, hx + 17, hyy + 1, hx + 8, hyy + 2, hx - 4, hyy + 4], Q.sc[1]);
  if (jm > 0.05) {
    poly([hx - 1, hyy + 2, hx + 16, hyy + 1, hx + 14, hyy + 2 + jm * 6, hx, hyy + 5], Q.mouth);
    if (jm > 0.4) { dot(hx + 12, hyy + 3, '#f2a24a'); dot(hx + 8, hyy + 3, '#e0702a'); }
  }
  poly([hx - 3, hyy + 3, hx + 14, hyy + 1 + jm * 6, hx + 13, hyy + 4 + jm * 6, hx - 2, hyy + 7], Q.sc[2]);
  line(hx - 4, hyy - 6, hx + 12, hyy - 4, Q.sc[0]); line(hx - 1, hyy - 5, hx + 6, hyy - 4, Q.sc[3]);
  if (e.tired) line(hx + 3, hyy - 3, hx + 5, hyy - 3, Q.sc[3]); else { rect(hx + 3, hyy - 3, 2, 1, Q.eye); dot(hx + 4, hyy - 3, '#2a1410'); }
  dot(hx + 15, hyy - 2, Q.sc[3]); dot(hx + 6, hyy + 2, Q.teeth); dot(hx + 11, hyy + 2, Q.teeth); dot(hx + 15, hyy + 1, Q.teeth);
  if (jm > 0.2) { dot(hx + 9, hyy + 2 + jm * 5, Q.teeth); dot(hx + 13, hyy + 1 + jm * 5, Q.teeth); }
  if (landed) { leg(-14, -20, -12, 0, false); leg(16, -20, 20, 0, false); } else { leg(-14, -20, -20, -12, false); leg(16, -22, 14, -14, false); }
  dragonWing(wf, false);
}

function drawEgg(ctx, g) {
  shadowAt(ctx, g.x, 20 * clamp(1 - (GROUND - g.y) / 400, 0.3, 1));
  spr(ctx, g.x, g.y, 1, { rot: g.wob || 0, px: 0, py: 0 });
  oval(0, -27, 20, 27, '#2a201c'); oval(-1, -28, 19, 26, '#33271f');
  for (let ry = -52; ry < -2; ry += 4) {
    const odd = ((ry / 4) | 0) % 2;
    for (let rx = -20 + (odd ? 2 : 0); rx < 20; rx += 5) {
      const u = rx / 19, v = (ry + 27) / 26; if (u * u + v * v > 0.8) continue;
      const lit = rx < 2, c1 = lit ? '#5a463b' : '#45362e';
      dot(rx, ry, c1); dot(rx - 1, ry + 1, c1); dot(rx + 1, ry + 1, lit ? '#4a3a31' : '#3a2d27'); dot(rx, ry + 2, '#251c18');
    }
  }
  oval(-8, -40, 2.5, 6, '#6a564a'); dot(-9, -45, '#8a7464');
  if (g.stage > 0) {
    const CR = [[[-4, -54], [1, -46], [-3, -40], [3, -32]], [[16, -40], [9, -36], [12, -29], [5, -23]], [[-17, -26], [-10, -24], [-12, -16], [-4, -12], [-7, -6]]];
    const pulse = 0.65 + 0.35 * Math.sin(T * 14);
    for (let i = 0; i < Math.min(g.stage, 3); i++) { const c = CR[i]; for (let k = 1; k < c.length; k++) { line(c[k - 1][0], c[k - 1][1], c[k][0], c[k][1], '#b4532a', 2); line(c[k - 1][0], c[k - 1][1], c[k][0], c[k][1], pulse > 0.8 ? '#fbe2a0' : '#f2a24a'); } }
    lightW(g.x, g.y - 30, 30 + g.stage * 8, '#ff9a48', (0.18 + g.stage * 0.08) * pulse);
  }
  if (g.glow > 0 && !g.stage) lightW(g.x, g.y - 30, 34, '#ffb060', 0.12 * g.glow);
}
