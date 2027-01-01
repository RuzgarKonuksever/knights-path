/* art/lands/layers.js: the layers of a land: sky, stars, clouds, mountains, hills, pines, fog */

/* ---------- layer factory ---------- */
function layer(P, y0, y1) { const cv = mkCanvas(P, y1 - y0), c = cv.getContext('2d'); spr(c, 0, -y0, 1); return { cv, c, y0, P, f: 0, drift: 0, props: null }; }
function done(L, o) { L.f = o.f || 0; L.drift = o.drift || 0; delete L.c; return L; }

function genSky(th) {
  const h = 300 - SKY_Y0, W = 64, cv = mkCanvas(W, h), c = cv.getContext('2d'), img = c.createImageData(W, h), d = img.data;
  const cols = th.sky.map(rgbOf), n = cols.length - 1;
  for (let y = 0; y < h; y++) {
    const t = clamp((SKY_Y0 + y - th.skyTop) / (th.skyBot - th.skyTop), 0, 1) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i;
    for (let x = 0; x < W; x++) { const col = cols[bay(x, y) < f ? i + 1 : i], k = (y * W + x) * 4; d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255; }
  }
  c.putImageData(img, 0, 0);
  return cv;
}
function genStars(th) {
  const W = 320, h = 210, cv = mkCanvas(W, h), r = rng(77);
  spr(cv.getContext('2d'), 0, 0, 1);
  for (let i = 0; i < th.stars; i++) {
    const x = (r() * W) | 0, y = (Math.pow(r(), 1.7) * h) | 0, b = r();
    dot(x, y, b > 0.86 ? '#e8e6dc' : b > 0.5 ? '#a4abb8' : '#6c7586');
    if (b > 0.95) { dot(x - 1, y, '#525a6a'); dot(x + 1, y, '#525a6a'); dot(x, y - 1, '#525a6a'); dot(x, y + 1, '#525a6a'); }
  }
  return cv;
}
function genClouds(th) {
  const o = th.clouds, P = 960, L = layer(P, o.y0, o.y1), r = rng(41);
  for (let i = 0; i < o.n; i++) {
    const cx = 60 + r() * (P - 120), cy = o.y0 + 12 + r() * (o.y1 - o.y0 - 30), w = (o.long ? 90 : 50) + r() * 70, bl = [];
    for (let k = 0; k < 7; k++) { const u = k / 6 - 0.5; bl.push([cx + u * w + (r() - 0.5) * 8, cy + (r() - 0.5) * 3, (4 + r() * 6) * (1 - Math.abs(u) * 0.9)]); }
    const sx = o.long ? 2.6 : 1.7, sy = o.long ? 0.45 : 0.62;
    for (const b of bl) oval(b[0], b[1] - 1, b[2] * sx, b[2] * sy, o.edge);
    for (const b of bl) oval(b[0], b[1] + 1.5, b[2] * sx, b[2] * sy, o.shade);
    for (const b of bl) oval(b[0] + 1, b[1], b[2] * sx * 0.92, b[2] * sy * 0.85, o.col);
  }
  return done(L, { f: 0.03, drift: 1.5 });
}

/* ---------- mountains, hills, pines, fog ---------- */
function ridgeFn(seed, P) {
  const r = rng(seed), ks = [2 + ((r() * 2) | 0), 5 + ((r() * 3) | 0), 11 + ((r() * 6) | 0)], ph = [r(), r(), r()], nz = pnoise(seed + 9, P, 4);
  const tri = (u) => { u -= Math.floor(u); return 1 - 2 * Math.abs(u - 0.5); };
  return (x) => clamp(Math.pow(tri((x / P) * ks[0] + ph[0]), 1.3) * 0.62 + tri((x / P) * ks[1] + ph[1]) * 0.26 + tri((x / P) * ks[2] + ph[2]) * 0.08 + nz(x) * 0.06, 0, 1);
}
function layMountains(o) {
  const P = o.P, top = Math.floor(o.base - o.amp - 4), bot = o.bottom || o.base + 12, L = layer(P, top, bot), m = ridgeFn(o.seed, P), q = o.pal, sn = pnoise(o.seed + 5, P, 5);
  for (let x = 0; x < P; x++) {
    const v = m(x), y = Math.round(o.base - v * o.amp), lit = m((x + 1) % P) > m((x + P - 1) % P);
    rect(x, y, 1, bot - y, q.body);
    if (lit) { const d = Math.max(3, Math.round((bot - y) * 0.45)); for (let k = 0; k < d; k++) if (k < d - 6 || bay(x, y + k) < (d - k) / 6) dot(x, y + k, q.light); }
    dot(x, y, lit ? q.rim : q.light);
    if (q.snow && v > 0.5) { const sd = Math.round((v - 0.5) * o.amp * 0.5 + sn(x) * 5); for (let k = 0; k < sd; k++) if (k < sd - 2 || bay(x, y + k) < 0.5) dot(x, y + k, lit ? q.snow : q.snowD); }
    if (q.haze) { const hz = Math.min(bot - y, 26); for (let k = 0; k < hz; k++) { const yy = bot - 1 - k; if (bay(x, yy) < (1 - k / hz) * 0.85) dot(x, yy, q.haze); } }
  }
  if (o.castle) castleSil(o.castle.x, o.castle.y, o.castle.k, o.castle.pal, rng(o.seed + 1));
  return done(L, o);
}
function layHills(o) {
  const P = o.P, top = o.base - o.amp - 10, bot = o.bottom, L = layer(P, top, bot), r = rng(o.seed), q = o.pal;
  const ks = [1, 3, 7], ph = [r(), r(), r()], am = [0.55, 0.3, 0.15];
  const hf = (x) => { let v = 0; for (let i = 0; i < 3; i++) v += am[i] * (0.5 + 0.5 * Math.sin(2 * Math.PI * ((x / P) * ks[i] + ph[i]))); return v; };
  for (let x = 0; x < P; x++) {
    const y = Math.round(o.base - hf(x) * o.amp), lit = hf(x + 1) > hf(x - 1);
    rect(x, y, 1, bot - y, q.body); dot(x, y, lit ? q.rim : q.light);
    if (lit) for (let k = 1; k < 6; k++) if (bay(x, y + k) < (6 - k) / 6) dot(x, y + k, q.light);
    for (let k = 0; k < 12; k++) { const yy = bot - 1 - k; if (yy > y && bay(x, yy) < (1 - k / 12) * 0.8) dot(x, yy, q.haze); }
  }
  for (let i = 0; i < o.trees; i++) {
    const x = r() * P, s = 1 + r() * 2.2, y = o.base - hf(x) * o.amp + 1;
    for (const off of [-P, 0, P]) { disc(x + off, y - s, s, q.tree); dot(x + off - 1, y - s * 1.6, q.treeL); }
  }
  if (o.spire) {
    const x = o.spire.x, y = Math.round(o.base - hf(x) * o.amp) + 2;
    rect(x - 4, y - 10, 9, 10, q.tree); poly([x - 4, y - 10, x + 5, y - 10, x + 0.5, y - 14], q.tree);
    rect(x + 6, y - 22, 5, 22, q.tree); poly([x + 5, y - 22, x + 12, y - 22, x + 8.5, y - 32], q.tree); dot(x + 8, y - 17, '#c99a5a');
  }
  return done(L, o);
}
function pine(x, by, h, pal, r, detail) {
  const w = h * (0.28 + r() * 0.07), tiers = Math.max(3, Math.round(h / (detail ? 9 : 10))), top = by - h, fb = by - Math.max(2, Math.round(h * 0.1)), span = fb - top;
  const big = h > 70, nz = big ? 1.6 : detail ? 1.2 : 0.7, jL = [], jR = [];
  for (let i = 0; i <= tiers; i++) { jL.push(0.72 + r() * 0.5); jR.push(0.72 + r() * 0.5); }
  if (detail) rect(x - (big ? 2 : 1), fb - 4, big ? 4 : 2, by - fb + 4, pal.trunk || pal[0]);
  for (let y = Math.floor(top); y < fb; y++) {
    const u = (y - top) / span, ti = Math.min(tiers - 1, Math.floor(u * tiers)), tu = (u * tiers) % 1, env = w * Math.pow(u, 0.9), base = env * (0.42 + 0.58 * Math.pow(tu, 0.85));
    let hl = base * jL[ti] + (r() - 0.5) * nz, hr = base * jR[ti] + (r() - 0.5) * nz;
    if (y === Math.floor(top)) hl = hr = 0.5;
    const xa = Math.round(x - hl), xb = Math.max(xa + 1, Math.round(x + hr)), sw = xb - xa;
    rect(xa, y, sw, 1, pal[1]);
    if (!detail) { if (tu < 0.6) dot(xa, y, pal[2]); continue; }
    const lw = Math.round(sw * (tu < 0.65 ? 0.4 : 0.14)); if (lw > 0) rect(xa, y, lw, 1, pal[2]);
    const dw = Math.round(sw * 0.3); if (dw > 0) rect(xb - dw, y, dw, 1, pal[0]);
    if (tu > 0.82 && sw > 2) rect(xa + 1, y, sw - 2, 1, pal[0]);
    for (let k = 0; k < (big ? 4 : 1); k++) if (sw > 4 && r() < 0.6) { const px = xa + 1 + Math.floor(r() * (sw - 2)); dot(px, y, px < x - hl * 0.3 ? pal[2] : pal[0]); }
    if (big && tu > 0.78) { if (r() < 0.55) dot(xa - 1, y + 1, pal[1]); if (r() < 0.55) dot(xb, y + 1, pal[0]); if (r() < 0.3) dot(xa + (r() * sw) | 0, y + 1, pal[0]); }
    if (big && tu < 0.2 && sw > 6 && r() < 0.5) dot(xa + 1 + ((r() * sw * 0.4) | 0), y, pal.hi || pal[2]);
  }
}
function roundTree(x, by, h, pal, trunk, r) {
  rect(x - 1, by - h * 0.5, 2, h * 0.5, trunk);
  const cy = by - h * 0.62, R = h * 0.34;
  disc(x + 1, cy + 1, R, pal[0]); disc(x - 1, cy - 1, R * 0.82, pal[1]); disc(x - R * 0.35, cy - R * 0.4, R * 0.42, pal[2]);
  for (let i = 0; i < R * 4; i++) { const a = r() * 6.28, d = R * (0.6 + r() * 0.45); dot(x + Math.cos(a) * d, cy + Math.sin(a) * d, pal[r() < 0.55 ? 0 : 2]); }
}
function layPines(o) {
  const P = o.P, y0 = Math.floor(o.base - o.hMax - 3), y1 = o.bottom || o.base + 10, L = layer(P, y0, y1), r = rng(o.seed), pal = o.pal;
  pal.trunk = o.trunk;
  rect(0, o.base - 3, P, y1 - o.base + 3, pal[0]);
  const trees = [];
  for (let x = r() * o.gap; x < P; x += o.gap * (0.5 + r() * 0.9)) trees.push([x, o.base + Math.round(r() * 4), o.hMin + r() * (o.hMax - o.hMin), (r() * 1e6) | 0, o.autumn && r() < 0.16]);
  trees.sort((a, b) => a[1] - b[1]);
  for (const t of trees) for (const off of [-P, 0, P]) {
    if (t[0] + off < -o.hMax || t[0] + off > P + o.hMax) continue;
    if (t[4]) roundTree(t[0] + off, t[1], t[2] * 0.62, o.autumn, o.trunk, rng(t[3])); else pine(t[0] + off, t[1], t[2], pal, rng(t[3]), o.detail);
  }
  if (o.fire) {   // a few of the trees burn (flickering flame props)
    const props = []; for (const t of trees) if (props.length < (o.fireMax || 5) && t[0] > 10 && t[0] < P - 10 && rng(t[3] + 7)() < o.fire) props.push({ type: 'fire', x: Math.round(t[0]), y: Math.round(t[1] - t[2] * 0.72), s: o.detail ? 1 : 0.55 });
    L.props = props;
  }
  return done(L, o);
}
function layFog(o) {
  const h = o.y1 - o.y0, P = o.P, cv = mkCanvas(P, h), c = cv.getContext('2d'), img = c.createImageData(P, h), d = img.data, col = rgbOf(o.col), nz = pnoise(o.seed, P, 64), nz2 = pnoise(o.seed + 3, P, 16);
  for (let y = 0; y < h; y++) {
    const prof = Math.pow(Math.sin((Math.PI * (y + 0.5)) / h), 1.1);
    for (let x = 0; x < P; x++) {
      const a = o.a * prof * (0.45 + 0.55 * nz(x + y * 4)) * (0.8 + 0.2 * nz2(x - y * 2)), lv = a * 4, b = Math.floor(lv), L = Math.min(4, b + (bay(x, y) < lv - b ? 1 : 0));
      if (L <= 0) continue;
      const k = (y * P + x) * 4; d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = Math.round((L / 4) * 230);
    }
  }
  c.putImageData(img, 0, 0);
  return { cv, y0: o.y0, P, f: o.f, drift: o.drift || 0, props: null };
}
