/* art/effects/club.js: the gear of the members: VIP in bright gold, ADMIN in dark matt black (things with club in core/items.js) */

/* =====================================================================
   THE MEMBERS' GEAR — solid parts (CLUB_PLATE, clubSword, clubBow,
   clubCape, clubCat) are painted with the knight himself, the living light
   and the smoke (BLADE_FX, ARROW_FX, PLATE_FX, OVER_FX) over him
   ===================================================================== */
FXC.vip = ['#a8600a', '#f2a81c', '#ffe25a', '#fffbe0']; FXC.admin = ['#050607', '#0d0f11', '#1a1d21', '#5b626a']; FXL.vip = '#ffc838'; FXL.admin = '#58616a';
const SMOKE = ['#050607', '#0d0f11', '#1a1d21', '#262a2f'];
/* a star of light that swells and dies */
function fxStar(c, x, y, r, col) { if (r < 0.6) return; fxGlint(c, x, y, r, col); if (r > 2) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); c.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); } }
function fxAsh(c, x, y, i) { c.fillStyle = i % 3 ? '#2b2f34' : '#5b626a'; c.fillRect(Math.round(x), Math.round(y), 1, 1); }

/* ---------- helmet, shoulder, leg and the sign on the chest ---------- */
const CLUB_PLATE = {
  vip: {
    helm(hx, hy) {   // a real crown with stones, light on the gold
      rect(hx - 4, hy - 13, 9, 2, '#ffd84a'); rect(hx - 4, hy - 12, 9, 1, '#b87008'); for (const [x, h] of [[-4, 3], [-2, 2], [0, 4], [2, 2], [4, 3]]) { rect(hx + x, hy - 13 - h, 1, h, '#ffe98a'); dot(hx + x, hy - 14 - h, '#ffffff'); }
      dot(hx, hy - 13, '#ff3348'); dot(hx + 3, hy - 13, '#5ad0ff'); dot(hx - 3, hy - 13, '#5ad0ff'); rect(hx - 1, hy - 11, 1, 3, '#ffffff'); rect(hx - 4, hy - 3, 9, 1, '#fff0a0');
    },
    arm(sx, sy, e) { oval(sx, sy - 1, 4, 2.8, '#ffcf2e'); line(sx - 3, sy - 2, sx + 1, sy - 3, '#ffffff'); line(sx - 3, sy + 1, sx + 3, sy + 1, '#a8600a'); dot(sx, sy - 1, '#ff3348'); line(sx, sy + 3, e[0], e[1], '#fff0a0'); },
    leg(k) { rect(k[0] - 1, k[1] - 1, 3, 3, '#ffe25a'); dot(k[0], k[1], '#ffffff'); line(k[0] + 1, k[1] + 2, k[2] + 1, k[3] - 2, '#fff0a0'); },
    sign(ln, shY) { for (const [x, h] of [[-1, 2], [1, 3], [3, 2]]) rect(ln + x, shY + 7 - h, 1, h, '#ffe25a'); rect(ln - 1, shY + 7, 5, 2, '#ffcf2e'); dot(ln + 1, shY + 7, '#ff3348'); },
    front(h, sh, hip, back) {   // seen from the front or from behind
      rect(-4, h - 13, 9, 2, '#ffd84a'); rect(-4, h - 12, 9, 1, '#b87008'); for (const [x, t] of [[-4, 3], [-2, 2], [0, 4], [2, 2], [4, 3]]) { rect(x, h - 13 - t, 1, t, '#ffe98a'); dot(x, h - 14 - t, '#ffffff'); } if (!back) { dot(0, h - 13, '#ff3348'); dot(3, h - 13, '#5ad0ff'); dot(-3, h - 13, '#5ad0ff'); }
      for (const s of [-1, 1]) { oval(s * 7.5, sh + 1, 3.6, 2.4, '#ffcf2e'); line(s * 6, sh, s * 9, sh, '#ffffff'); rect(s * 4 - 1, hip + 10, 3, 2, '#ffe25a'); }
    }
  },
  admin: {
    helm(hx, hy) {   // hard black blades, and a narrow slit that looks at you
      poly([hx - 2, hy - 12, hx + 2, hy - 12, hx - 1, hy - 21], '#24272c'); line(hx - 1, hy - 12, hx - 1, hy - 20, '#5b626a'); poly([hx + 2, hy - 12, hx + 5, hy - 10, hx + 6, hy - 18], '#16181b'); line(hx + 4, hy - 12, hx + 6, hy - 17, '#3b4046');
      poly([hx - 4, hy - 12, hx - 2, hy - 11, hx - 8, hy - 17], '#1a1c20'); line(hx - 4, hy - 12, hx - 7, hy - 16, '#4b5158'); poly([hx - 4, hy - 8, hx - 4, hy - 5, hx - 9, hy - 8], '#141619');
      rect(hx, hy - 9, 5, 3, '#020303'); rect(hx + 1, hy - 8, 1, 1, '#4b5158'); rect(hx + 3, hy - 8, 2, 1, '#d5dce2'); line(hx + 1, hy - 5, hx + 1, hy - 3, '#050607'); line(hx + 3, hy - 5, hx + 3, hy - 3, '#050607'); rect(hx - 4, hy - 3, 9, 1, '#33383e'); line(hx - 3, hy - 10, hx - 3, hy - 5, '#33383e');
    },
    arm(sx, sy, e) {
      oval(sx, sy - 1, 4.4, 3, '#1a1c20'); poly([sx - 4, sy - 1, sx - 1, sy - 3, sx - 7, sy - 9], '#24272c'); line(sx - 3, sy - 3, sx - 7, sy - 8, '#5b626a'); poly([sx - 1, sy - 3, sx + 2, sy - 3, sx - 1, sy - 8], '#1d2024'); line(sx, sy - 4, sx - 1, sy - 7, '#3b4046'); line(sx - 2, sy - 1, sx + 3, sy - 2, '#3b4046');
      line(sx - 3, sy + 1, sx + 3, sy + 1, '#070809'); line(sx, sy + 3, e[0], e[1], '#33383e'); poly([e[0] - 1, e[1] + 1, e[0] + 1, e[1] + 1, e[0] - 3, e[1] + 4], '#24272c');
    },
    leg(k) { rect(k[0] - 1, k[1] - 1, 3, 3, '#3b4046'); poly([k[0] + 1, k[1] - 2, k[0] + 2, k[1] + 1, k[0] + 5, k[1] - 3], '#4b5158'); dot(k[0], k[1] - 1, '#a3acb5'); line(k[0] + 1, k[1] + 2, k[2] + 1, k[3] - 2, '#8a949d'); },
    sign(ln, shY) { rect(ln - 1, shY + 4, 5, 3, '#6a7179'); rect(ln, shY + 7, 3, 2, '#6a7179'); dot(ln, shY + 5, '#050607'); dot(ln + 2, shY + 5, '#050607'); dot(ln + 1, shY + 8, '#050607'); },   // a small skull
    front(h, sh, hip, back) {
      poly([-1.5, h - 12, 2.5, h - 12, 0.5, h - 21], '#24272c'); line(0, h - 12, 0, h - 20, '#5b626a'); for (const s of [-1, 1]) { poly([s * 2, h - 12, s * 4.6, h - 10, s * 7, h - 18], '#1a1c20'); line(s * 4, h - 12, s * 6, h - 17, '#4b5158'); poly([s * 5.5, sh, s * 9, sh, s * 11, sh - 7], '#24272c'); line(s * 8, sh - 1, s * 10, sh - 6, '#5b626a'); oval(s * 7.5, sh + 1.4, 3.6, 2.4, '#1a1c20'); rect(s * 4 - 1, hip + 10, 3, 2, '#2b2f34'); }
      if (!back) { rect(-3, h - 9, 7, 3, '#020303'); rect(-2, h - 8, 2, 1, '#d5dce2'); rect(1, h - 8, 2, 1, '#d5dce2'); rect(-2, sh + 4, 5, 3, '#6a7179'); rect(-1, sh + 7, 3, 2, '#6a7179'); dot(-1, sh + 5, '#050607'); dot(1, sh + 5, '#050607'); dot(0, sh + 8, '#050607'); }
    }
  }
};

/* ---------- blade and bow ---------- */
function clubSword(hx, hy, ang, W, big) {   // twice as wide as the ordinary ones
  const dx = Math.cos(ang), dy = Math.sin(ang), L = W.len, k = big ? 1.5 : 1, at = (...q) => { const o = []; for (let i = 0; i < q.length; i += 2) o.push(hx + dx * q[i] - dy * q[i + 1] * k, hy + dy * q[i] + dx * q[i + 1] * k); return o; }, ln = (p, col, t) => line(p[0], p[1], p[2], p[3], col, t);
  const b = at(3, 0, 3 + L, 0);
  if (W.royal === 'vip') {
    ln(at(-4, 0, 2, 0), W.grip, big ? 3 : 2); const p = at(-5, 0), g = at(2.4, 0); disc(p[0], p[1], big ? 1.8 : 1.2, '#ff3348'); held(0, b[0], b[1], b[2], b[3]);
    poly(at(3, -2.2, L * 0.72, -1.8, L + 4, 0, L * 0.72, 1.8, 3, 2.2), W.dark); poly(at(3, -2.2, L * 0.72, -1.8, L + 4, 0, L * 0.72, 0.9, 3, 1.1), W.mid); poly(at(3, -2.2, L * 0.72, -1.8, L + 4, 0, L * 0.7, -0.6, 3, -0.8), W.light); ln(at(4, -0.2, L * 0.9, -0.2), W.edge);
    poly(at(1, 0, 3.6, 0, 4.6, -5.4, 2.4, -4.4), W.guard); poly(at(1, 0, 3.6, 0, 4.6, 5.4, 2.4, 4.4), '#e0a018'); disc(g[0], g[1], big ? 1.6 : 1, '#ff3348'); return;
  }
  ln(at(-5, 0, 2, 0), W.grip, big ? 3 : 2); poly(at(-8, 0, -5, -1.8, -5, 1.8), '#33383e'); held(0, b[0], b[1], b[2], b[3]);
  poly(at(3, -2.6, L * 0.24, -2.4, L * 0.2, -4.6, L * 0.36, -2.3, L * 0.5, -2.2, L * 0.47, -4.2, L * 0.62, -2, L * 0.76, -1.9, L * 0.74, -3.4, L * 0.88, -1.5, L + 5, 0.4, L * 0.7, 2.3, 3, 2.7), W.dark); poly(at(3, -2.4, L * 0.76, -1.8, L + 4, 0.3, L * 0.7, 1, 3, 1.2), W.mid); poly(at(4, 0.2, L * 0.8, 0.2, L * 0.7, 1, 4, 1.1), '#101214');
  ln(at(4, -2, L * 0.78, -1.6), W.light); ln(at(L * 0.78, -1.6, L + 4, 0.2), W.edge); ln(at(6, -0.3, L * 0.7, -0.3), '#0a0b0d'); poly(at(0.6, 0, 4, 0, 7.5, -6.5, 2.6, -4.8), W.guard); poly(at(0.6, 0, 4, 0, 7.5, 6.5, 2.6, 4.8), '#16181b'); ln(at(3.4, -2, 7, -6), '#5b626a');
}
function clubBow(hx, hy, ang, bend, B) {   // over the ordinary bow: thicker limbs with golden feathers, or with black thorns
  const vip = B.royal === 'vip', dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, P = (s, o) => [hx + nx * s * 13 - dx * (bend * s * s - o), hy + ny * s * 13 - dy * (bend * s * s - o)], to = (a, b, col) => line(a[0], a[1], b[0], b[1], col);
  for (let i = -7; i < 7; i++) { to(P(i / 7, 1), P((i + 1) / 7, 1), vip ? '#ffcf2e' : '#1d2024'); to(P(i / 7, 2), P((i + 1) / 7, 2), vip ? '#a8600a' : '#3b4046'); }
  for (const s of [-1, 1]) {
    if (vip) { for (const [u, r, t] of [[0.35, 4, 0.16], [0.6, 5, 0.2], [0.85, 4.6, 0.24]]) { const b = P(s * (u + t), 2 + r); to(P(s * u, 2), b, '#ffe98a'); dot(b[0], b[1], '#ffffff'); } const t = P(s, 0); dot(t[0], t[1], '#ff3348'); }
    else for (const [u, r, t] of [[0.3, 4, 0.1], [0.55, 5.4, 0.16], [0.82, 6, 0.3]]) { const a = P(s * (u + 0.07), 2), b = P(s * (u + t), 2 + r); poly([...P(s * (u - 0.07), 2), ...a, ...b], '#24272c'); to(a, b, '#5b626a'); }
  }
  const g = P(0, 1); disc(g[0], g[1], vip ? 1.6 : 1.8, vip ? '#ff3348' : '#33383e');
}

/* ---------- cape: L, R are the two edges of the cloth from the neck to the hem ---------- */
function clubCape(id, L, R) {
  const on = (A, v) => { const n = A.length / 2 - 1, i = Math.min(n - 1, Math.floor(v * n)), f = v * n - i; return [lerp(A[i * 2], A[i * 2 + 2], f), lerp(A[i * 2 + 1], A[i * 2 + 3], f)]; }, at = (u, v) => { const a = on(L, v), b = on(R, v); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }, to = (a, b, col) => line(a[0], a[1], b[0], b[1], col);
  if (id === 'vip') {   // light runs down the gold, pearls and rubies along the hem
    const v = ((T * 0.36) % 1.5) - 0.2; for (let i = 0; i < 6; i++) { const q = v + i * 0.02; if (q > 0 && q < 0.86) to(at(0.04, q), at(0.96, Math.min(1, q + 0.16)), i === 2 || i === 3 ? '#ffffff' : '#fff0a0'); }
    for (let i = 0; i <= 8; i++) { const p = at(i / 8, 1); dot(p[0], p[1], i & 1 ? '#ffffff' : '#ff3348'); } return;
  }
  for (const u of [0.2, 0.45, 0.72]) to(at(u * 0.8 + 0.05, 0.15), at(u, 0.93), u === 0.45 ? '#33383e' : '#1d2024');
  for (let i = 0; i < 6; i++) to(at(0, 0.1 + i * 0.15), at(0, 0.25 + i * 0.15), i & 1 ? '#565e66' : '#747e88');      // a worn grey edge, so that the cloth stands out from the black armor
  for (let i = 0; i <= 10; i++) { const p = at(i / 10, 1); dot(p[0], p[1], i & 1 ? '#808a94' : '#4b5158'); if (i % 2) line(p[0], p[1], p[0] - 1, p[1] + 2 + fxr(i * 3) * 2, '#16181b'); }   // torn
}

/* ---------- the cats ---------- */
const CLUB_FUR = {
  vip: { o: '#f2b632', d: '#b8740c', l: '#ffe488', w: '#fff8dc', wD: '#e0c070', nose: '#d0705a', eye: '#4fc0ff', pupil: '#1d1a14', inner: '#e8a070' },
  admin: { o: '#131417', d: '#060708', l: '#33383e', w: '#1d2024', wD: '#4b5158', nose: '#2b2f34', eye: '#d5dce2', pupil: '#060708', inner: '#2b2f34' }
};
/* every player's cat is the orange one, apart from the members' */
const catFur = (gear) => CLUB_FUR[gear] || CAT;
function clubCat(g, nx, ny, hx, hy, o) {
  if (g === 'vip') {   // crown, a red cape, a golden collar with a ruby
    catBack('cape', nx, ny, o, hy); rect(nx - 2, ny, 6, 2, '#ffe25a'); dot(nx + 1, ny + 2, '#ff3348'); rect(hx - 3, hy - 2, 7, 2, '#ffd84a'); rect(hx - 3, hy - 1, 7, 1, '#b87008'); for (const x of [-3, 0, 3]) rect(hx + x, hy - 5, 1, 3, '#ffe98a'); dot(hx, hy - 2, '#ff3348');
  } else { rect(nx - 2, ny, 6, 2, '#33383e'); for (const x of [-2, 0, 2]) poly([nx + x - 0.4, ny, nx + x + 1.4, ny, nx + x + 0.6, ny - 3], '#5b626a'); }   // spikes around the neck
  const at = (x, y) => { tp(x, y); return [PX_, PY_]; }, a = at(hx, hy), b = at(nx, ny), s = SP.s;
  late(SP.c, (c) => {
    if (g === 'vip') { const k = Math.sin(Math.PI * ((T * 0.7) % 1)); fxStar(c, a[0] + 6 * s, a[1] - 4 * s, 2.6 * k, '#ffe070'); fxStar(c, b[0] - 9 * s, b[1] - 2 * s, 2.2 * (1 - k), '#ffe070'); }
    else for (let i = 0; i < 9; i++) { const v = T * 0.5 + fxr(i * 7), F = Math.floor(v), u = v - F, j = F * 9 + i; fxWisp(c, b[0] + (fxr(j) - 0.7) * 20 * s, b[1] + 8 * s - u * 15 * s, (1 + 1.4 * Math.sin(Math.PI * u)) * s, SMOKE[j & 3], 0.5 * (1 - u), j * 7); }
  });
}

/* ---------- living light and smoke: on the blade or a limb of the bow, on arrows, on the armour, over whoever was struck ---------- */
BLADE_FX.vip = function (c, x0, y0, x1, y1, hot) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, small = L < 17;
  if (hot > 0.05) { c.fillStyle = FXC.vip[3]; fxLine(c, x0, y0, x1, y1); const g = c.globalAlpha; c.globalAlpha = g * hot * 0.8; c.fillStyle = FXC.vip[2]; fxLine(c, x0 + nx * 2, y0 + ny * 2, x1, y1); fxLine(c, x0 - nx * 2, y0 - ny * 2, x1, y1); c.globalAlpha = g; }
  for (let i = 0, n = (small ? 4 : 12) + Math.round(hot * 8); i < n; i++) { const v = T * (0.6 + 0.3 * fxr(i)) + fxr(i + 9), F = Math.floor(v), a = v - F, j = F * 7 + i * 3, u = 0.1 + 0.95 * fxr(j), s = fxr(j + 4) < 0.5 ? -1 : 1, r = 2 + a * (7 + hot * 5); c.fillStyle = a < 0.4 ? FXC.vip[3] : a < 0.75 ? FXC.vip[2] : FXC.vip[1]; c.fillRect(Math.round(x0 + dx * u + nx * s * r), Math.round(y0 + dy * u + ny * s * r - a * 4), a < 0.35 ? 2 : 1, 1); }
  for (const [u, p, r] of small ? [[1, 0, 2]] : [[0.98, 0, 4], [0.55, 0.45, 3], [0.25, 0.8, 2]]) fxStar(c, x0 + dx * u, y0 + dy * u, (r + hot * 2) * (0.4 + 0.6 * Math.sin(Math.PI * ((T * 0.8 + p) % 1))), '#ffe98a');
};
BLADE_FX.admin = function (c, x0, y0, x1, y1, hot) {
  const dx = x1 - x0, dy = y1 - y0, n = Math.round((Math.hypot(dx, dy) < 17 ? 6 : 14) * (1 + hot * 0.8));
  for (let i = 0; i < n; i++) { const v = T * 0.7 + i / n, F = Math.floor(v), a = v - F, j = F * 11 + i * 5, u = 0.15 + 0.9 * fxr(j); fxWisp(c, x0 + dx * u - a * 5, y0 + dy * u - 2 - a * 12, (1.4 + 1.9 * Math.sin(Math.PI * a)) * (1 + hot * 0.5), SMOKE[j & 3], 0.62 * (1 - a), j * 7); }
  for (let i = 0; i < n / 2; i++) { const v = T * 0.5 + fxr(i + 40), F = Math.floor(v), a = v - F, j = F * 5 + i; fxAsh(c, x0 + dx * fxr(j * 7) + (fxr(j) - 0.5) * 9, y0 + dy * fxr(j * 7) + 2 + a * 12, i); }
  if (hot > 0.05) { const g = c.globalAlpha; c.globalAlpha = g * hot * (0.6 + 0.3 * Math.sin(T * 14)); c.fillStyle = '#c9d1d8'; fxLine(c, x0, y0, x1, y1); c.globalAlpha = g; }   // ready: a pale edge in the smoke
};
ARROW_FX.vip = function (c, x, y, dx, dy) { for (let i = 0; i < 9; i++) { c.fillStyle = FXC.vip[3 - Math.min(2, i >> 2)]; c.fillRect(Math.round(x - dx * i * 2 + (fxr(i + Math.floor(T * 9)) - 0.5) * i * 0.7), Math.round(y - dy * i * 2 + (fxr(i * 3 + Math.floor(T * 9)) - 0.5) * i * 0.7), i < 3 ? 2 : 1, 1); } fxStar(c, x, y, 3, '#ffe98a'); };
ARROW_FX.admin = function (c, x, y, dx, dy) { for (let i = 1; i < 8; i++) fxWisp(c, x - dx * i * 2.4, y - dy * i * 2.4 - 1, 2.5 - i * 0.2, SMOKE[i & 3], 0.66 - i * 0.06, i * 7 + Math.floor(T * 12)); };
PLATE_FX.vip = function (c, B, wind, face, s) {
  for (let i = 0; i < 16; i++) { const v = T * (0.42 + 0.2 * fxr(i)) + fxr(i + 70), F = Math.floor(v), a = v - F, j = F * 5 + i * 3, q = [2, 3, 7, 8, 5, 1, 9, 11][j & 7]; if (a > 0.9) continue; c.fillStyle = a < 0.5 ? '#fff0a0' : '#ffc02a'; c.fillRect(Math.round(B[q * 2] + (fxr(j) - 0.5) * 20 * s - face * wind * a * 8), Math.round(B[q * 2 + 1] - a * 20 * s), a < 0.4 ? 2 : 1, 1); }
  for (let i = 0; i < 4; i++) { const v = T * 0.75 + i * 0.27, F = Math.floor(v), a = (v - F) * 1.4, j = F * 3 + i, q = [0, 2, 8, 4, 1, 5, 3, 9][Math.floor(fxr(j) * 8)]; if (a < 1) fxStar(c, B[q * 2] + (fxr(j + 5) - 0.5) * 4, B[q * 2 + 1] + (fxr(j + 9) - 0.3) * 4, Math.sin(Math.PI * a) * 4 * s, '#ffe070'); }
};
PLATE_FX.admin = function (c, B, wind, face, s) {
  for (let i = 0; i < 26; i++) { const v = T * (0.4 + 0.25 * fxr(i + 30)) + fxr(i * 7), F = Math.floor(v), a = v - F, j = F * 11 + i, q = [1, 3, 11, 7, 11, 9, 3, 1][j & 7], k = (1 - a) * Math.min(1, a * 5); fxWisp(c, B[q * 2] - face * (4 + a * (9 + wind * 7)) * s + Math.sin(a * 5 + j) * 1.6, B[q * 2 + 1] - a * 13 * s, (1.3 + 2.3 * Math.sin(Math.PI * Math.min(1, a * 1.2))) * s, SMOKE[j & 3], 0.62 * k, j * 7); }
  const calm = Math.max(0, 1 - wind * 2.2); if (calm > 0.05) for (let i = 0; i < 9; i++) fxWisp(c, B[18] + (fxr(i * 3) - 0.6) * 26 * s, B[19] + 1 - fxr(i) * 3, (1.6 + fxr(i + 5) * 1.8) * s, SMOKE[i & 3], (0.3 + 0.16 * Math.sin(T * 1.7 + i)) * calm, i * 13);      // (around his feet only while he stands: otherwise his steps could not be seen)
  for (let i = 0; i < 9; i++) { const v = T * 0.3 + fxr(i + 11), F = Math.floor(v), a = v - F, j = F * 7 + i; if (a < 0.9) fxAsh(c, B[4] + (fxr(j * 5) - 0.5) * 34 * s, B[5] + (-14 + a * 46) * s, i); }
};
OVER_FX.vip = function (c, x, y, w, h, k, sd) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + fxr(sd + i), r = (1 - k) * (w + 16); c.fillStyle = FXC.vip[1 + (i % 3)]; c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - h * 0.55 + Math.sin(a) * r * 0.9), 2, 2); } fxStar(c, x, y - h * 0.55, 9 * k, '#ffe070'); };
OVER_FX.admin = function (c, x, y, w, h, k, sd) { const n = clamp(Math.round(w * h / 60), 12, 40); for (let i = 0; i < n; i++) { const a = fxr(sd + i) * 6.28, r = (0.3 + (1 - k) * 0.9) * (w * 0.6 + 8) * fxr(sd + i * 3); fxWisp(c, x + Math.cos(a) * r, y - h * (0.2 + 0.7 * fxr(sd + i * 7)) - (1 - k) * 9, 2.2 + 2.6 * fxr(sd + i * 5), SMOKE[i & 3], 0.8 * k, sd + i * 7); } };
function clubHit(id, x, y) {   // the moment it strikes
  const vip = id === 'vip', C = vip ? ['#fffbe0', '#ffe25a', '#f2a81c'] : ['#c9d1d8', '#33383e', '#14171a'], sd = (Math.random() * 900) | 0; lightW(x, y, 46, FXL[id], vip ? 0.8 : 0.3); burst(x, y, vip ? 12 : 8, C[0], 0.15); ringFx(x, y, 4, 26, C[1], 0.3);
  for (let i = 0; i < 16; i++) part({ kind: 'ember', x, y, vx: rand(-130, 130), vy: rand(-150, 20), life: rand(0.3, 0.7), size: Math.random() < 0.5 ? 2 : 1, color: pick(C), grav: vip ? 150 : 90 });
  fxKeep(vip ? 0.34 : 0.5, (c, u) => { if (vip) { fxLit(id, x, y, 44, 0.8 * (1 - u)); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2, r = easeOut(Math.min(1, u * 2)) * (i & 1 ? 15 : 25); c.fillStyle = i & 1 ? FXC.vip[1] : FXC.vip[3]; fxLine(c, x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, x + Math.cos(a) * r, y + Math.sin(a) * r); } fxStar(c, x, y, 10 * (1 - u), '#ffe98a'); } else OVER_FX.admin(c, x, y + 14, 22, 28, 1 - u, sd); });
}
