/* art/effects/weapons.js: effects on a sword, a bow and a flying arrow */

/* ---------- on a blade or the limb of a bow ---------- */
const BLADE_FX = {
  fire(c, x0, y0, x1, y1, hot) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, st = Math.abs(dy) / L, n = Math.max(3, Math.round(L / 2.4)), f = Math.floor(T * 15), F = Math.floor(T * 1.7), go = T * 1.7 - F, small = L < 17 ? 0.8 : 1, H = (6.2 + hot * 5) * small, W = (2.8 + hot * 1.3) * small;
    for (let i = 0; i < n; i++) {   // the tongues wander towards the tip; on an upright blade they lick out to both sides
      const u = (i + go) / n, id = i - F, s = id & 1 ? 1 : -1, e = Math.min(1, u * 5) * (0.5 + 0.5 * u) * Math.min(1, (1 - u) * 5 + 0.45), k = 0.45 + 0.8 * fxn(f * 0.83 + id * 11.7);
      fxTongue(x0 + dx * u + s * st * 0.9, y0 + dy * u + 0.4, H * e * k * (1 - st * 0.25), W * (0.7 + 0.3 * k), s * st * (1.6 + hot) + (fxn(f * 0.5 + id * 5.1) - 0.5) * 2.4);
    }
    fxTongue(x1, y1 + 1, (H + 1) * (0.55 + 0.6 * fxn(f * 0.9 + 3)), W, (fxn(f * 0.45 + 40) - 0.5) * 3);
    fxFlames(c, 3);
    c.fillStyle = FXC.fire[3]; fxLine(c, x0 + dx * 0.04, y0 + dy * 0.04, x0 + dx * (0.8 + hot * 0.2), y0 + dy * (0.8 + hot * 0.2));   // the glowing steel
    if (hot > 0.05) { const g = c.globalAlpha; c.globalAlpha = g * hot; fxLine(c, x0 + dx * 0.1, y0 + dy * 0.1 - 1, x1, y1 - 1); c.globalAlpha = g; }
  },
  storm(c, x0, y0, x1, y1, hot) {
    const f = Math.floor(T * 17), dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, sd = f * 31 + (Math.round(x0 + y0) & 7) * 3, u1 = 0.7 + 0.45 * fxr(sd + 3), small = L < 17 ? 0.7 : 1;
    if (hot > 0.05) { c.fillStyle = FXC.storm[3]; fxLine(c, x0, y0, x1, y1); }   // the blade itself goes white
    fxBolt(c, x0, y0, x1, y1, (1.8 + hot * 2) * small, sd);
    if (hot > 0.3 || fxr(f + 5) > 0.35) fxBolt(c, x0 + dx * 0.15, y0 + dy * 0.15, x0 + dx * u1, y0 + dy * u1, (2.8 + hot * 3) * small, sd + 200);
    for (let k = 0; k < 1 + hot * 2; k++) if (fxr(sd + k * 17 + 9) < 0.45 + hot * 0.5) {   // a small arc leaps off
      const u = 0.25 + fxr(sd + k * 5 + 1) * 0.75, s = fxr(sd + k * 3 + 2) < 0.5 ? -1 : 1, r = 4 + fxr(sd + k + 4) * 4 + hot * 5, x = x0 + dx * u, y = y0 + dy * u, a = (fxr(sd + k * 7 + 6) - 0.2) * r;
      fxBolt(c, x, y, x + nx * s * r + dx / L * a, y + ny * s * r + dy / L * a, 1.6, sd + 400 + k * 40, 3);
    }
  },
  shade(c, x0, y0, x1, y1, hot) {
    const dx = x1 - x0, dy = y1 - y0, bk = x1 >= x0 ? -1 : 1, n = Math.round(Math.hypot(dx, dy) * (0.62 + hot * 0.4)), C = FXC.shade;
    for (let l = 0; l < 2; l++) for (let i = 0; i < n; i++) {   // first the dark body of the smoke, then its violet light
      const v = T * (0.7 + 0.25 * fxr(i + 60)) + fxr(i * 3), F = Math.floor(v), a = v - F, j = F * 7 + i, u = 0.05 + 0.95 * (i + fxr(j * 5 + 1)) / n, r = (1 + 1.7 * Math.sin(Math.PI * Math.min(1, a * 1.25 + 0.12))) * (1 + hot * 0.4), k = (1 - a) * Math.min(1, a * 6);
      const x = x0 + dx * u + bk * a * (4 + hot * 3) + Math.sin(a * 5 + j) * 1.3, y = y0 + dy * u - a * (8 + hot * 5) + 0.5;
      if (!l) fxWisp(c, x, y, r + 0.4, C[(j & 3) ? 1 : 0], 0.64 * k, j * 7); else if (j % 3) fxWisp(c, x - bk * 0.4, y - 0.8, r * 0.64, C[2], 0.62 * k, j * 11);
    }
    const g = c.globalAlpha; c.globalAlpha = g * (0.65 + 0.35 * Math.sin(T * 5)); c.fillStyle = C[3]; fxLine(c, x0 + dx * 0.05, y0 + dy * 0.05, x1, y1); c.globalAlpha = g;
  },
  ice(c, x0, y0, x1, y1, hot) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, n = Math.max(3, Math.round(L / 3.4)), C = FXC.ice;
    for (let i = 0; i < n; i++) {   // cold mist sinks from it
      const v = T * 0.42 + i / n, F = Math.floor(v), a = v - F, j = F * 11 + i * 3, u = 0.1 + 0.9 * fxr(j);
      fxWisp(c, x0 + dx * u + Math.sin(a * 4 + j) * 1.6, y0 + dy * u + 1 + a * (8 + hot * 3), 1.3 + a * 1.3 + hot * 0.6, FX_MIST, (0.42 + hot * 0.1) * (1 - a) * Math.min(1, a * 5), j * 7);
    }
    for (let i = 0; i < 3 + hot * 3; i++) {   // and small flakes with it
      const v = T * 0.5 + fxr(i + 300), F = Math.floor(v), a = v - F, j = F * 5 + i * 9, u = 0.15 + 0.85 * fxr(j + 7); if (a < 0.85) fxFlake(c, x0 + dx * u + Math.sin(a * 6 + j) * 3, y0 + dy * u + 2 + a * 15, j % 3 === 0 && a < 0.6);
    }
    const s = (T * 0.55) % 1.9; if (s < 1) { c.fillStyle = C[3]; fxLine(c, x0 + dx * s, y0 + dy * s, x0 + dx * Math.max(0, s - 0.12), y0 + dy * Math.max(0, s - 0.12)); }   // light runs along the clear ice
  }
};
function fxBlade(c, id, x0, y0, x1, y1, hot) {
  const f = BLADE_FX[id]; if (!f) return; hot = clamp(hot || 0, -0.5, 1);
  if (id === 'ice' && hot > 0.05) iceThorns(c, x0, y0, x1, y1, hot);
  late(c, f, x0, y0, x1, y1, hot);
}
/* the ice is ready: long crystals shoot out of the blade. They are solid, so they get the dark outline */
function iceThorns(c, x0, y0, x1, y1, hot) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; spr(c, 0, 0, 1);
  for (let i = 0, m = L < 17 ? 3 : 6; i < m; i++) { const u = 0.12 + i * 0.9 / m, s = i & 1 ? 1 : -1, r = (4 + 3.4 * fxr(i * 5 + 2)) * hot * Math.min(1, L / 18) * (1.1 - u * 0.5), x = x0 + dx * u, y = y0 + dy * u, X = x - uy * s * r + ux * r * 0.8, Y = y + ux * s * r + uy * r * 0.8; const t = L > 27 ? 2.4 : 1.5; poly([x - ux * t, y - uy * t, x + ux * t, y + uy * t, X, Y], FXC.ice[1]); if (L > 27) line(x, y, lerp(x, X, 0.6), lerp(y, Y, 0.6), FXC.ice[1], 2); line(x - ux * (t - 1.4), y - uy * (t - 1.4), X, Y, FXC.ice[3]); }
}

/* the effect of the weapon that was drawn last (HELD in art/people/weapons.js). h: the fighter in a running fight, then loose bits fly off, and a fast blade leaves some behind */
function fxHeld(c, W, hot, h) {
  if (!W || !W.fx || !HELD.n) return; const p = HELD.p, id = W.fx; hot = hot || 0;
  for (let i = 0; i < HELD.n; i++) { const k = i * 4; fxBlade(c, id, p[k], p[k + 1], p[k + 2], p[k + 3], hot); if (h) fxBits(id, p[k], p[k + 1], p[k + 2], p[k + 3], hot); else if (hot >= 0) fxStill(c, id, p[k], p[k + 1], p[k + 2], p[k + 3]); }
  if (HELD.arrow && hot > 0.05) fxArrow(c, id, ...HELD.arrow, true);
  if (!h || HELD.n > 1 || !G) return; const x = p[2], y = p[3], q = h.tipAt, d = q && T - q[2] < 0.05 ? Math.hypot(x - q[0], y - q[1]) : 0;
  if (d < 80) for (let n = Math.min(4, Math.floor(d / 7)); n > 0; n--) fxBit(id, lerp(q[0], x, n / 5), lerp(q[1], y, n / 5), 1); h.tipAt = [x, y, T];
}
/* where nothing flies about (menu, armory): the loose bits are part of the picture */
function fxStill(c, id, x0, y0, x1, y1) {
  if (c === WB.ec) lightW((x0 + x1) / 2, (y0 + y1) / 2, 22, FXL[id], id === 'ice' ? 0.24 : 0.34);
  if (id === 'fire') late(c, (c) => { for (let i = 0; i < 4; i++) { const v = T * 0.8 + i * 0.27, F = Math.floor(v), a = v - F, u = 0.25 + 0.75 * fxr(F * 7 + i); c.fillStyle = a < 0.4 ? FXC.fire[2] : FXC.fire[1]; if (a < 0.9) c.fillRect(Math.round(x0 + (x1 - x0) * u + Math.sin(a * 6 + i * 2) * 3), Math.round(y0 + (y1 - y0) * u - 3 - a * 15), 1, 1); } });
}
/* one loose bit, and the bits and the light of a whole blade */
function fxBit(id, x, y, hot) {
  if (id === 'fire') part({ kind: 'ember', x, y, vx: rand(-11, 11), vy: rand(-44, -14), life: rand(0.3, 0.75), size: hot > 0.5 && Math.random() < 0.3 ? 2 : 1, color: pick(['#ffd050', '#ff9a3c', '#ee7a26', '#c23a1a']), grav: -20 });
  else if (id === 'storm') part({ kind: 'spark', x, y, vx: rand(-110, 110), vy: rand(-120, 50), life: rand(0.1, 0.2), color: pick(['#ffffff', '#d6bcff', '#a884ff']), grav: 300 });
  else if (id === 'ice') part({ kind: 'ember', x, y, vx: rand(-9, 9), vy: rand(2, 14), life: rand(0.5, 1), size: 1, color: pick(['#ffffff', '#d8f4ff', '#a4dcf8']), grav: 14 });
  else if (Math.random() < 0.4) part({ kind: 'puff', x, y, vx: rand(-8, 8), vy: rand(-26, -8), life: rand(0.3, 0.55), size: rand(1, 1.8), grow: 5, color: pick(['#2a1a40', '#3a2360']), drag: 2 }); else part({ kind: 'ember', x, y, vx: rand(-8, 8), vy: rand(-24, -8), life: rand(0.3, 0.6), size: 1, color: pick(['#b07cf4', '#6a3fae', '#3a2360']) });
}
const FX_RATE = { fire: [0.24, 0.55], storm: [0.07, 0.4], shade: [0.12, 0.4], ice: [0.1, 0.35] };
function fxBits(id, x0, y0, x1, y1, hot) {
  if (!G || !FX_RATE[id]) return; hot = hot || 0; const R = FX_RATE[id], L = Math.hypot(x1 - x0, y1 - y0) / 23, f = Math.floor(T * 17), fl = id === 'fire' ? fxn(T * 11) * 0.14 : id === 'storm' ? (fxr(f) < 0.3 ? 0.24 : 0) : 0.05;
  lightW((x0 + x1) / 2, (y0 + y1) / 2, 20 + hot * 13 * Math.min(1, L), FXL[id], ((id === 'ice' ? 0.22 : 0.3) + fl + hot * 0.2) * Math.min(1, L * L * 1.3));   // (a bow has two limbs, each gives a little)
  if (Math.random() < (R[0] + hot * R[1]) * Math.min(1, L)) { const u = rand(0.2, 1); fxBit(id, lerp(x0, x1, u), lerp(y0, y1, u), hot); }
}

/* ---------- a flying arrow ---------- */
const ARROW_FX = {
  fire(c, x, y, dx, dy) {   // a comet: the flame is blown back from the head along the shaft
    const f = Math.floor(T * 18), C = FXC.fire;
    for (let l = 0; l < 4; l++) for (let i = 0; i < 9 - l * 2; i++) { const u = i / 8, r = (3.1 - l * 0.75) * (1 - u * 0.72) * (0.8 + 0.4 * fxr(f * 3 + i)); fxPuff(c, x - dx * (1 + i * 1.9) + (fxr(f + i * 5) - 0.5) * u * 3.4, y - dy * (1 + i * 1.9) - u * 2.6 + (fxr(f + i * 9 + 4) - 0.5) * u * 3.4, r, C[l], 1); }
  },
  storm(c, x, y, dx, dy) { const sd = Math.floor(T * 20) * 23; fxBolt(c, x + dx * 3, y + dy * 3, x - dx * 17, y - dy * 17, 3.4, sd); fxBolt(c, x, y, x - dx * 11, y - dy * 11, 5, sd + 90); },
  shade(c, x, y, dx, dy) { for (let i = 0; i < 9; i++) { const u = i / 8; fxPuff(c, x - dx * i * 2.2 + Math.sin(T * 9 + i) * u * 2, y - dy * i * 2.2 + Math.cos(T * 8 + i * 2) * u * 2, 2.8 - u * 1.4, FXC.shade[i % 3 ? 1 : 2], 0.62 * (1 - u * 0.8)); } },
  ice(c, x, y, dx, dy) {
    for (let i = 0; i < 6; i++) { const u = i / 6; fxPuff(c, x - dx * (5 + i * 3.2), y - dy * (5 + i * 3.2) + u * 2, 1.4 + u * 1.2, FX_MIST, 0.5 * (1 - u)); }
    for (let i = 0; i < 4; i++) { const a = (T * 2.2 + i * 0.25) % 1; fxFlake(c, x - dx * (6 + a * 20), y - dy * (6 + a * 20) + Math.sin(a * 7 + i * 2) * 3 + a * 3, a < 0.4 && i % 2 === 0); }
  }
};
function fxArrow(c, id, x, y, a, nocked) {
  const f = ARROW_FX[id], dx = Math.cos(a), dy = Math.sin(a); if (!f) return; late(c, f, x, y, dx, dy); if (c === WB.ec) lightW(x - dx * 3, y - dy * 3, nocked ? 14 : 24, FXL[id], nocked ? 0.22 : 0.5);
  if (id === 'ice') { spr(c, x, y, 1); poly([dx * 4, dy * 4, -dy * 2.6 - dx, dx * 2.6 - dy, -dx * 5, -dy * 5, dy * 2.6 - dx, -dx * 2.6 - dy], FXC.ice[1]); line(dx * 3, dy * 3, -dx * 4, -dy * 4, FXC.ice[3]); line(-dx - dy * 2, -dy + dx * 2, -dx * 3 - dy * 4, -dy * 3 + dx * 4, FXC.ice[2]); line(-dx + dy * 2, -dy - dx * 2, -dx * 3 + dy * 4, -dy * 3 - dx * 4, FXC.ice[2]); }   // its head is a crystal
}
