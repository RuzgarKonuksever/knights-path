/* art/effects/struck.js: effects on whoever is struck, and the moment of the hit */

/* ---------- over a struck figure (a wolf, a knight, a big boss: the picture grows with it) ---------- */
const OVER_FX = {
  fire(c, x, y, w, h, k, sd) {
    const f = Math.floor(T * 14), s = clamp(Math.sqrt(w * h) / 29, 0.75, 2.1), n = clamp(Math.round((w + 8) * (h + 6) / (62 * s * s)), 7, 30), e = Math.min(1, k * 5) * Math.min(1, 0.4 + (1 - k) * 12);
    for (let i = 0; i < n; i++) {   // every tongue flares up somewhere on him, climbs a little and dies
      const v = T * (1.3 + 0.7 * fxr(i + sd)) + fxr(i * 7 + sd), F = Math.floor(v), a = v - F, j = F * 13 + i * 5 + sd, q = Math.sin(Math.PI * Math.min(1, a * 1.15)), side = fxr(j) * 2 - 1, up = fxr(j + 50);
      fxTongue(x + side * (w * 0.5 + 2) * (1 - up * 0.25), y - up * h * 0.86 - a * h * 0.08, (6 + 6 * fxr(j + 9) + (up > 0.7 ? 3 : 0)) * s * q * e, (3 + 1.6 * fxr(j + 21)) * s * (0.5 + 0.5 * q), (fxr(j + 3) - 0.5) * 5 * s + (fxn(f * 0.6 + i) - 0.5) * 3);
    }
    fxFlames(c, s > 1.3 ? 4 : 3);
  },
  storm(c, x, y, w, h, k, sd) {
    const f = Math.floor(T * 17), W = w / 2 + 3, H2 = h / 2 + 3, cy = y - h / 2, n = h > 70 || w > 60 ? 4 : 2, q = f * 37 + sd, at = (a, r) => [x + Math.cos(a) * W * r, Math.min(y, cy + Math.sin(a) * H2 * r)];
    for (let i = 0; i < n; i++) { const a = fxr(q + i * 5) * 6.28, p = at(a, 1), r = at(a + 2.2 + fxr(q + i * 9 + 1) * 1.9, 1); if (i < n - 1 || fxr(q + 8) < 0.7) fxBolt(c, p[0], p[1], r[0], r[1], 3.5 + Math.min(5, h / 16), q + i * 60); }   // right across him
    for (let i = 0; i < n + 1; i++) { const a = fxr(q + i * 7 + 3) * 6.28, p = at(a, 0.95), r = at(a + 0.5 * (fxr(q + i) < 0.5 ? 1 : -1), 1.25 + 0.25 * fxr(q + i + 6)); fxBolt(c, p[0], p[1], r[0], r[1], 2, q + 300 + i * 30, 3); }   // and off his edges
  },
  shade(c, x, y, w, h, k, sd) {   // a cloud of smoke that hides him at once, then climbs, thins out and tears
    const u = 1 - k, air = y < GROUND - 3, W = w * 0.5 + 8 + u * 9, H1 = h + 9 + u * 16, C = FXC.shade, g = c.globalAlpha, q = h > 60 ? 2 : 1, X = Math.round(x), Y = Math.round(y); c.globalAlpha = g * 0.9 * Math.min(1, k * 3);
    for (let b = 0; b < H1; b += q) {
      const v = b / H1, half = W * (1 - v * v * 0.6), sway = Math.sin(b * 0.11 - u * 7) * (1 + u * 4) * v; let was = -1, from = 0;
      for (let a = -Math.ceil(W) - 4; ; a += q) {
        const m = 1 - ((a - sway) / half) ** 2, end = a > W + 4, d = m <= 0 || end ? -1 : Math.min(1, m * 1.7) - 0.3 - v * 0.2 - Math.max(0, v - 0.68) * 2.2 - (air ? Math.max(0, 0.22 - v) * 3 : 0) - u * 1.35 + (fx2(a * 0.17 + sd, b * 0.09 - u * 4.5) - 0.5) * 1.5 + (fx2(a * 0.42 + 90, b * 0.24 - u * 8) - 0.5) * 0.6, tone = d > 0.42 ? 0 : d > 0.16 ? 1 : d > 0 ? 2 : -1;
        if (tone !== was) { if (was >= 0) { c.fillStyle = C[was]; c.fillRect(X + from, Y - b - q, a - from, q); } was = tone; from = a; }
        if (end) break;
      }
    }
    c.globalAlpha = g;
  },
  ice(c, x, y, w, h, k, sd) {   // a block of ice shoots up around him, cracks and trembles at the end
    const up = Math.min(1, 0.45 + (1 - k) * 9), W = w * (w > h ? 0.6 : 0.5) + 6, H1 = (h + 9) * up, air = y < GROUND - 3, C = FXC.ice, g = c.globalAlpha, v = (fxr(sd) - 0.5) * 0.12, al = (a) => { c.globalAlpha = g * a; };
    spr(c, x + (k < 0.2 ? (Math.floor(T * 30) & 1 ? 1 : 0) : 0), y, 1);
    const R = [-W, 0, -W + 1, -H1 * 0.55, -W * 0.7, -H1 * (0.88 + v), -W * 0.2, -H1, W * 0.36, -H1 * 0.97, W * 0.82, -H1 * (0.8 - v), W, -H1 * 0.38, W - 1, 0];
    al(0.3); poly(R, C[1]);
    al(0.36); poly([W * 0.36, -H1 * 0.97, W * 0.82, -H1 * (0.8 - v), W, -H1 * 0.38, W - 1, 0, W * 0.44, 0, W * 0.28, -H1 * 0.5], C[0]);
    al(0.32); poly([-W, 0, -W + 1, -H1 * 0.55, -W * 0.7, -H1 * (0.88 + v), -W * 0.42, -H1 * 0.6, -W * 0.55, 0], C[2]);
    al(0.95); for (let i = 2; i < R.length; i += 2) line(R[i - 2], R[i - 1], R[i], R[i + 1], C[i < 10 ? 3 : 2]);
    al(0.6); line(W * 0.36, -H1 * 0.97, W * 0.28, -H1 * 0.5, C[3]); line(W * 0.28, -H1 * 0.5, W * 0.44, 0, C[2]); line(-W * 0.7, -H1 * (0.88 + v), -W * 0.42, -H1 * 0.6, C[3]); line(-W * 0.42, -H1 * 0.6, -W * 0.55, 0, C[2]);
    al(0.85); for (const [a, b, l] of [[-0.5, 0.82, 0.24], [-0.3, 0.9, 0.12], [0.62, 0.7, 0.16]]) line(W * a, -H1 * b, W * a - H1 * l * 0.45, -H1 * (b - l), C[3], h > 60 ? 2 : 1);   // light on the smooth sides
    al(1); if (air) for (let i = -2; i < 3; i++) poly([W * i * 0.36 - 2, -1, W * i * 0.36 + 2, -1, W * i * 0.36, 3 + 4 * fxr(sd + i + 9)], C[i & 1 ? 1 : 2]);   // caught in the air: icicles below
    else { for (let i = 0; i < 5; i++) oval(-W + (i + 0.5) * W * 0.4, 0, W * 0.3, 1.6 + 1.6 * fxr(sd + i), C[1]); for (let i = 0; i < 5; i++) oval(-W + (i + 0.5) * W * 0.4, -0.8, W * 0.27, 1.2 + 1.2 * fxr(sd + i), C[3]); }   // frost on the ground
    if (k < 0.5) { const m = Math.min(1, (0.5 - k) / 0.4); for (let i = 0; i < 4; i++) { let px = W * 0.05, py = -H1 * 0.55; const a = i * 1.57 + 0.5 + v * 5, st = Math.round(6 * m); for (let q = 1; q <= st; q++) { const nx = clamp(px + Math.cos(a) * W * 0.17 + (fxr(sd + q * 5 + i * 11) - 0.5) * 5, -W * 0.86, W * 0.82), ny = clamp(py + Math.sin(a) * H1 * 0.09 + (fxr(sd + q * 7 + i * 3) - 0.5) * 5, -H1 * 0.92, -2); line(px + 1, py, nx + 1, ny, C[0]); line(px, py, nx, ny, C[3]); px = nx; py = ny; } } }
    c.globalAlpha = g; const tw = Math.sin(T * 3 + sd); if (tw > 0.75) fxGlint(c, x + W * 0.55, y - H1 * 0.78, (tw - 0.7) * 10, C[2]);
  }
};
function fxOver(c, e, id, k) {
  const f = OVER_FX[id]; if (!f || !(k > 0)) return; const sd = e.fxSeed || (e.fxSeed = 1 + ((Math.random() * 900) | 0)), w = Math.max(10, e.w || 20), h = Math.max(10, e.h || 44);
  if (id === 'ice') f(c, e.x, e.y, w, h, k, sd); else late(c, f, e.x, e.y, w, h, k, sd);
  if (c === WB.ec) lightW(e.x, e.y - h / 2, Math.max(w, h) * 0.75 + 12, FXL[id], (id === 'fire' ? 0.34 + fxn(T * 11) * 0.16 : id === 'storm' ? 0.22 + (fxr(Math.floor(T * 17)) < 0.4 ? 0.3 : 0) : 0.14) * Math.min(1, k * 4));
}

/* ---------- moments: pictures of a fight that live for a short time and need nobody to move them ---------- */
const FXK = [];
function fxKeep(life, paint) { if (G) FXK.push({ g: G, t: T, life, paint }); }
/* its light: it has to be lit in every frame, also so that it can be seen in the dark lands */
const fxLit = (id, x, y, r, a) => lightW(x, y, r, FXL[id], a);
function fxKept(c) { for (let i = FXK.length - 1; i >= 0; i--) { const q = FXK[i], s = T - q.t; if (q.g !== G || s >= q.life || s < 0) FXK.splice(i, 1); else q.paint(c, s / q.life, s); } }
function fxHit(id, x, y) {
  if (!G || !FXC[id]) return; if (id === 'vip' || id === 'admin') { clubHit(id, x, y); return; } const C = FXC[id], sd = (Math.random() * 900) | 0; lightW(x, y, 46, FXL[id], 0.8);
  if (id === 'fire') {
    burst(x, y, 10, C[2], 0.16); ringFx(x, y, 4, 22, C[1], 0.26); for (let i = 0; i < 16; i++) part({ kind: 'ember', x, y, vx: rand(-120, 120), vy: rand(-150, 10), life: rand(0.3, 0.7), size: Math.random() < 0.5 ? 2 : 1, color: pick(['#ffd050', '#ff9a3c', '#ee7a26', '#fff0c4']), grav: 160 });
    fxKeep(0.34, (c, u) => { fxLit(id, x, y, 40, 0.75 * (1 - u)); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + fxr(sd + i), r = 3 + u * 15; fxTongue(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8 + 3, 13 * (1 - u) * (0.7 + 0.5 * fxr(sd + i * 3)), 5.5 * (1 - u * 0.6), Math.cos(a) * 5); } fxFlames(c, 4); });
  } else if (id === 'storm') {
    burst(x, y, 12, '#ffffff', 0.14); ringFx(x, y, 3, 26, C[1], 0.24); sparks(x, y, 10, C[1]); sparks(x, y, 6, '#ffffff');
    fxKeep(0.2, (c, u) => { for (let q = 0; q < 4; q++) fxLit(id, x + (fxr(sd) - 0.5) * 15 * q, y - q * 38, 38, 0.8 * (1 - u * 0.6)); const f = Math.floor(u * 3.5) * 41 + sd; fxBolt(c, x + (fxr(sd) - 0.5) * 60, y - 150, x, y, 11, f); if (u < 0.6) fxBolt(c, x + (fxr(f + 2) - 0.5) * 30, y - 70, x + (fxr(f + 3) - 0.5) * 50, y - 12, 7, f + 100); });   // out of the sky
  } else if (id === 'ice') {
    burst(x, y, 11, '#ffffff', 0.16); ringFx(x, y, 4, 24, C[1], 0.28); for (let i = 0; i < 12; i++) part({ kind: 'ember', x, y, vx: rand(-90, 90), vy: rand(-110, 20), life: rand(0.35, 0.8), size: Math.random() < 0.3 ? 2 : 1, color: pick([C[3], C[2], C[1]]), grav: 170 });
    fxKeep(0.26, (c, u) => { fxLit(id, x, y, 40, 0.7 * (1 - u)); spr(c, x, y, 1); const g = c.globalAlpha; c.globalAlpha = g * Math.min(1, (1 - u) * 2.2); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2, r = (i & 1 ? 12 : 19) * easeOut(Math.min(1, u * 2.4)), n = 1.8; poly([Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + 1.57) * n, Math.sin(a + 1.57) * n, Math.cos(a - 1.57) * n, Math.sin(a - 1.57) * n], C[i & 1 ? 2 : 1]); line(0, 0, Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, C[3]); } c.globalAlpha = g; });
  } else {
    ringFx(x, y, 4, 24, C[3], 0.3); for (let i = 0; i < 12; i++) part({ kind: 'ember', x, y, vx: rand(-100, 100), vy: rand(-110, 30), life: rand(0.3, 0.6), size: Math.random() < 0.4 ? 2 : 1, color: pick([C[3], C[2], C[1]]) });
    fxKeep(0.42, (c, u) => { fxLit(id, x, y, 36, 0.6 * (1 - u)); OVER_FX.shade(c, x, y + 12, 14, 18, 1 - u, sd); });
  }
}
function fxBreak(x, y, w, h) {
  if (!G) return; const C = FXC.ice, W = w + 10, H1 = h + 8, n = clamp(Math.round(W * H1 / 90), 10, 28), big = clamp(h / 40, 0.8, 1.9), cy = y - h / 2, floor = Math.max(y, GROUND), S = [];
  for (let i = 0; i < n; i++) { const px = rand(-0.5, 0.5) * W, py = -rand(0, 1) * H1, a = Math.atan2(y + py - cy, px || 1), v = rand(30, 120); S.push([x + px, y + py, Math.cos(a) * v + rand(-25, 25), Math.sin(a) * v * 0.7 - rand(40, 130), rand(1.7, 3.6) * big, rand(0, 6), rand(-10, 10), i % 3]); }
  fxKeep(0.85, (c, u, t) => {   // splinters: they fly, turn, and come to rest on the ground
    if (u < 0.6) fxLit('ice', x, cy, 34 * big + 18, 0.55 * (1 - u / 0.6));
    const g = c.globalAlpha; c.globalAlpha = g * Math.min(1, (1 - u) * 3);
    for (const s of S) { let X = s[0] + s[2] * t, Y = s[1] + s[3] * t + 330 * t * t, r = s[5] + s[6] * t; if (Y > floor - 1) { Y = floor - 1; r = 1.4 + (s[7] - 1) * 0.3; X = s[0] + s[2] * Math.min(t, 0.45); } const q = s[4]; spr(c, X, Y, 1, { rot: r }); poly([0, -q * 1.4, q * 0.8, 0, 0, q, -q * 0.7, 0], C[s[7] ? 1 : 2]); line(0, -q, 0, q * 0.5, C[3]); }
    c.globalAlpha = g;
  });
  burst(x, cy, 13 * big, '#ffffff', 0.16); ringFx(x, cy, 6, 20 + 14 * big, C[2], 0.28); lightW(x, cy, 34 * big + 14, FXL.ice, 0.7);
  for (let i = 0; i < 12 + big * 6; i++) part({ kind: 'ember', x: x + rand(-0.4, 0.4) * W, y: y - rand(0, H1), vx: rand(-80, 80), vy: rand(-90, 10), life: rand(0.35, 0.9), size: Math.random() < 0.25 ? 2 : 1, color: pick([C[3], C[2], C[1]]), grav: 150 });
  puff(x, cy, 4, '#dff2fa');
}
