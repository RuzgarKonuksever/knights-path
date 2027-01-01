/* art/people/weapons.js: swords, axes, bows and shields in the hand */

/* ---------- weapons & shields (local coords, angle 0 = forward) ---------- */
/* where the weapon that was drawn last is in the buffer: a blade from the guard to the tip, or the two limbs of a bow (for the effects in art/effects/weapons.js) */
const HELD = { n: 0, p: new Float64Array(8), arrow: null };   // arrow: [x, y, angle] of the arrow on the string of a special bow
function held(i, x0, y0, x1, y1) { const p = HELD.p; tp(x0 + 0.5, y0 + 0.5); p[i * 4] = PX_ - 0.5; p[i * 4 + 1] = PY_ - 0.5; tp(x1 + 0.5, y1 + 0.5); p[i * 4 + 2] = PX_ - 0.5; p[i * 4 + 3] = PY_ - 0.5; HELD.n = i + 1; HELD.arrow = null; }
function swordDraw(hx, hy, ang, W, big) {
  if (W.royal) { clubSword(hx, hy, ang, W, big); return; }   // the members' blades: art/effects/club.js
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, L = W.len;
  line(hx - dx * 3, hy - dy * 3, hx + dx, hy + dy, W.grip, big ? 2 : 1);
  dot(hx - dx * 4, hy - dy * 4, W.guard);
  const gx = hx + dx * 2, gy = hy + dy * 2, gw = big ? 4 : 3;
  line(gx + nx * gw, gy + ny * gw, gx - nx * gw, gy - ny * gw, W.guard, big ? 2 : 1);
  const bx = hx + dx * 3, by = hy + dy * 3, ex = hx + dx * (2 + L), ey = hy + dy * (2 + L); held(0, bx, by, hx + dx * (3 + L), hy + dy * (3 + L));
  if (W.fx === 'ice') { iceBlade(bx, by, dx, dy, L - 0.5, W, big, 0); return; }
  if (big) line(bx - nx, by - ny, ex - nx - dx, ey - ny - dy, W.edge || W.light);
  line2(bx, by, ex, ey, W.mid, W.dark);
  line(bx + dx, by + dy, hx + dx * (2 + L * 0.7), hy + dy * (2 + L * 0.7), W.light);
  dot(hx + dx * (3 + L), hy + dy * (3 + L), W.light);
}
/* the Frozen Sword: one long shard of clear ice, bright on its upper side and deep blue below, with crystals growing out of it.
   grow: how much longer the crystals are (the effect is ready) */
const ICE_SP = [[0.02, -1, 4, 1], [0.05, 1, 3.6, 0.9], [0.36, 1, 2.6, 1.2], [0.5, -1, 2.8, 1.2], [0.7, 1, 2, 1.4]];
function iceBlade(x, y, dx, dy, L, W, big, grow) {
  const k = big ? 1.35 : 1, P = (u, v) => [x + dx * u - dy * v * k, y + dy * u + dx * v * k], at = (...q) => { const o = []; for (let i = 0; i < q.length; i += 2) o.push(...P(q[i], q[i + 1])); return o; };
  for (const [u, s, r, a] of ICE_SP) { const g = r * k * (1 + grow), b = L * u + 1; const t = big ? 2.3 : 1.3; poly(at(b - t, s * 0.8, b + t, s * 0.8, b + a * g, s * (1 + g * 0.8)), s < 0 ? W.edge : W.mid); if (big) { const p = P(b, s), q = P(b + a * g * 0.62, s * (1 + g * 0.5)); line(p[0], p[1], q[0], q[1], W.mid, 2); line(p[0], p[1], q[0], q[1], W.edge); } const p = P(b + a * g * 0.9, s * (1 + g * 0.72)); dot(p[0], p[1], W.light); }
  poly(at(0, -1.7, L * 0.3, -2, L * 0.8, -1.3, L + 1.5, 0, L * 0.75, 1.4, L * 0.28, 2.1, 0, 1.7), W.dark);
  poly(at(0, -1.7, L * 0.3, -2, L * 0.8, -1.3, L + 1.5, 0, L * 0.75, 0.5, L * 0.28, 0.9, 0, 0.7), W.mid);
  poly(at(0.5, -1.7, L * 0.3, -2, L * 0.8, -1.3, L + 1.5, 0, L * 0.6, -0.4, L * 0.3, -0.5, 0.5, -0.4), W.edge);
  for (const u of [0.18, 0.44, 0.66]) { const p = P(L * u, -0.6), q = P(L * u + 2, 0.9); line(p[0], p[1], q[0], q[1], W.light); }   // cracks that catch the light
}
function axeDraw(hx, hy, ang, A) {
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, L = A.len, ax = hx + dx * (L - 3), ay = hy + dy * (L - 3);
  line(hx - dx * 3, hy - dy * 3, hx + dx * L, hy + dy * L, A.grip, 2);
  poly([ax - dx * 2 + nx, ay - dy * 2 + ny, ax + dx * 3 + nx, ay + dy * 3 + ny, ax + dx * 5 + nx * 6, ay + dy * 5 + ny * 6, ax - dx * 4 + nx * 6, ay - dy * 4 + ny * 6], A.mid);
  line(ax + dx * 5 + nx * 6, ay + dy * 5 + ny * 6, ax - dx * 4 + nx * 6, ay - dy * 4 + ny * 6, A.light);
  dot(ax + nx * 2, ay + ny * 2, A.dark);
}
/* longbow held at (hx,hy) aiming along ang; B: the bow's colours (BOWS) */
function bowDraw(hx, hy, ang, draw, arrow, B) {
  B = B || BOWS[0];
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, half = 13, bend = 4 + draw * 2, P = [];
  for (let i = 0; i <= 8; i++) { const s = i / 4 - 1, curl = Math.abs(s) > 0.8 ? 1 : 0; P.push([hx + nx * s * half - dx * (bend * s * s - curl), hy + ny * s * half - dy * (bend * s * s - curl)]); }
  const kx = hx - dx * (bend + draw * 8), ky = hy - dy * (bend + draw * 8);
  line(P[0][0], P[0][1], kx, ky, B.string); line(kx, ky, P[8][0], P[8][1], B.string);
  for (let i = 1; i <= 8; i++) line(P[i - 1][0] + dx, P[i - 1][1] + dy, P[i][0] + dx, P[i][1] + dy, B.dark);   // a dark edge in front, so the bow stands out from everything behind it
  for (let i = 1; i <= 8; i++) line(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], B.wood);
  line(hx - nx * 2, hy - ny * 2, hx + nx * 2, hy + ny * 2, B.dark, 2);   // the grip
  dot(P[0][0], P[0][1], B.tip); dot(P[8][0], P[8][1], B.tip); dot(P[2][0], P[2][1], B.tip); dot(P[6][0], P[6][1], B.tip);
  held(0, hx - nx * 2, hy - ny * 2, P[0][0], P[0][1]); held(1, hx + nx * 2, hy + ny * 2, P[8][0], P[8][1]);
  if (B.fx === 'fire') for (const i of [1, 3, 5, 7]) dot((P[i][0] + P[i - 1][0]) / 2, (P[i][1] + P[i - 1][1]) / 2, fxr(i * 7 + Math.floor(T * 7)) < 0.6 ? '#ffb040' : '#ee7a26');   // glowing cracks in the charred wood
  else if (B.fx === 'ice') for (const [i, r] of [[1, 3], [3, 2], [5, 2], [7, 3]]) { const s = i < 4 ? -1 : 1, x = P[i][0] + dx * 1.6, y = P[i][1] + dy * 1.6; line(x, y, x + dx * r + nx * s * r * 0.5, y + dy * r + ny * s * r * 0.5, i % 2 ? B.tip : '#bfe9ff'); dot(P[i][0], P[i][1], B.tip); }   // crystals along the ice
  if (B.royal) clubBow(hx, hy, ang, bend, B);
  if (arrow) {
    line(kx, ky, kx + dx * 16, ky + dy * 16, arrow === 'power' ? '#d8f0fa' : '#9a7f5a');
    dot(kx + dx * 17, ky + dy * 17, arrow === 'power' ? '#ffffff' : '#c4c9cb');
    if (B.fx) { line(kx + dx * 14, ky + dy * 14, kx + dx * 17, ky + dy * 17, B.tip); tp(kx + 0.5, ky + 0.5); const ax = PX_, ay = PY_; tp(kx + dx * 17 + 0.5, ky + dy * 17 + 0.5); HELD.arrow = [PX_ - 0.5, PY_ - 0.5, Math.atan2(PY_ - ay, PX_ - ax)]; }
    line(kx - nx, ky - ny, kx + dx * 2 - nx, ky + dy * 2 - ny, '#8a3b33'); line(kx + nx, ky + ny, kx + dx * 2 + nx, ky + dy * 2 + ny, '#d8d0bb');
  }
}
function shieldBack(S, x, y) { rect(x - 1, y - 6, 3, 13, S.rim); rect(x, y - 5, 1, 11, S.fieldD); }
function shieldFront(S, cx, cy) {
  if (S.kind === 'round') {
    disc(cx, cy, 6.5, S.rim); disc(cx - 0.5, cy - 0.5, 5.4, S.field); disc(cx + 1.5, cy + 1.5, 3.5, S.fieldD);
    disc(cx, cy, 2, S.mark); dot(cx - 1, cy - 1, S.rimL); dot(cx - 4, cy - 3, S.rimL); return;
  }
  poly([cx - 5, cy - 8, cx + 5, cy - 8, cx + 5, cy + 1, cx, cy + 9, cx - 5, cy + 1], S.rim);
  poly([cx - 4, cy - 7, cx + 4, cy - 7, cx + 4, cy + 1, cx, cy + 8, cx - 4, cy + 1], S.field);
  poly([cx + 0.5, cy - 7, cx + 4, cy - 7, cx + 4, cy + 1, cx + 0.5, cy + 7.5], S.fieldD);
  rect(cx, cy - 6, 1, 12, S.mark); rect(cx - 3, cy - 3, 7, 1, S.mark);
  rect(cx - 5, cy - 8, 10, 1, S.rimL); dot(cx - 3, cy - 5, S.fieldD); dot(cx + 2, cy + 2, S.field);
}
