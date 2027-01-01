/* art/pixel/kit.js: the pixel kit: rectangles, polygons, lines, ovals in whole pixels, joints, colours */

/* =====================================================================
   PIXEL KIT — the world is painted into a small buffer where 1 world
   unit = 1 pixel, then scaled up with nearest-neighbour. Sprites are
   built only from whole pixels: integer rects, Bresenham lines and
   scanline polygons. Mirroring, scale and rotation are applied to the
   points before rasterizing, so even a falling knight stays crisp.
   ===================================================================== */
const SP = { c: null, x: 0, y: 0, f: 1, s: 1, rot: 0, cs: 1, sn: 0, px: 0, py: 0, fl: null };
const NOOPT = {};
/* start a sprite: origin (usually the feet), facing, options {s, rot, px, py, flash} */
function spr(ctx, x, y, face, o) {
  o = o || NOOPT;
  SP.c = ctx; SP.x = Math.round(x); SP.y = Math.round(y); SP.f = face < 0 ? -1 : 1; SP.s = o.s || 1;
  SP.rot = o.rot || 0; SP.cs = Math.cos(SP.rot); SP.sn = Math.sin(SP.rot);
  SP.px = (o.px || 0) * SP.s; SP.py = (o.py || 0) * SP.s;
  SP.fl = o.flash ? (typeof o.flash === 'string' ? o.flash : '#fbf6ec') : null;
}
let PX_ = 0, PY_ = 0;
function tp(x, y) {                       // local point -> buffer point (PX_, PY_)
  x *= SP.s; y *= SP.s;
  if (SP.rot) { const dx = x - SP.px, dy = y - SP.py; x = SP.px + dx * SP.cs - dy * SP.sn; y = SP.py + dx * SP.sn + dy * SP.cs; }
  PX_ = SP.x + SP.f * x; PY_ = SP.y + y;
}
function ink(col) { SP.c.fillStyle = SP.fl || col; }
function rect(x, y, w, h, col) {
  if (!col || w <= 0 || h <= 0) return;
  ink(col);
  if (SP.rot) { quadL(x, y, x + w, y, x + w, y + h, x, y + h); return; }
  const s = SP.s, x0 = Math.round(x * s), y0 = Math.round(y * s);
  let x1 = Math.round((x + w) * s), y1 = Math.round((y + h) * s);
  if (x1 <= x0) x1 = x0 + 1;
  if (y1 <= y0) y1 = y0 + 1;
  SP.c.fillRect(SP.f > 0 ? SP.x + x0 : SP.x - x1, SP.y + y0, x1 - x0, y1 - y0);
}
function dot(x, y, col) { rect(x, y, 1, 1, col); }
const PP_ = new Float64Array(200), XS_ = new Float64Array(100);
function quadL(a, b, c2, d, e, f, g, h) {
  tp(a, b); PP_[0] = PX_; PP_[1] = PY_; tp(c2, d); PP_[2] = PX_; PP_[3] = PY_;
  tp(e, f); PP_[4] = PX_; PP_[5] = PY_; tp(g, h); PP_[6] = PX_; PP_[7] = PY_;
  fillAbs(PP_, 4);
}
/* filled polygon from a flat list [x0,y0, x1,y1, ...] in local coords */
function poly(pts, col) {
  if (!col) return;
  ink(col); const n = Math.min(100, pts.length >> 1);
  for (let i = 0; i < n; i++) { tp(pts[i * 2], pts[i * 2 + 1]); PP_[i * 2] = PX_; PP_[i * 2 + 1] = PY_; }
  fillAbs(PP_, n);
}
function fillAbs(p, n) {
  let y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < n; i++) { const y = p[i * 2 + 1]; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const c = SP.c, ya = Math.round(y0), yb = Math.round(y1);
  for (let y = ya; y < yb; y++) {
    const yc = y + 0.5; let k = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const yi = p[i * 2 + 1], yj = p[j * 2 + 1];
      if ((yi <= yc) !== (yj <= yc)) XS_[k++] = p[i * 2] + ((yc - yi) / (yj - yi)) * (p[j * 2] - p[i * 2]);
    }
    for (let a = 1; a < k; a++) { const v = XS_[a]; let b = a - 1; while (b >= 0 && XS_[b] > v) { XS_[b + 1] = XS_[b]; b--; } XS_[b + 1] = v; }
    for (let a = 0; a + 1 < k; a += 2) { const xa = Math.round(XS_[a]), xb = Math.round(XS_[a + 1]); if (xb > xa) c.fillRect(xa, y, xb - xa, 1); }
  }
}
/* Bresenham line between pixel coords, brush t pixels wide */
function line(x0, y0, x1, y1, col, t) {
  if (!col) return;
  ink(col);
  tp(x0 + 0.5, y0 + 0.5); const ax = Math.floor(PX_), ay = Math.floor(PY_);
  tp(x1 + 0.5, y1 + 0.5);
  bres(ax, ay, Math.floor(PX_), Math.floor(PY_), Math.max(1, Math.round((t || 1) * SP.s)));
}
function bres(x0, y0, x1, y1, t) {
  const c = SP.c, o = (t - 1) >> 1, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let i = 0; i < 800; i++) {
    c.fillRect(x0 - o, y0 - o, t, t);
    if (x0 === x1 && y0 === y1) return;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
/* two-tone line (blades, staffs): light core plus a darker neighbour row/column */
function line2(x0, y0, x1, y1, colA, colB) {
  tp(x0 + 0.5, y0 + 0.5); const ax = Math.floor(PX_), ay = Math.floor(PY_);
  tp(x1 + 0.5, y1 + 0.5); const bx = Math.floor(PX_), by = Math.floor(PY_);
  const flat = Math.abs(bx - ax) >= Math.abs(by - ay), ox = flat ? 0 : 1, oy = flat ? 1 : 0;
  if (colB) { ink(colB); bres(ax + ox, ay + oy, bx + ox, by + oy, 1); }
  if (colA) { ink(colA); bres(ax, ay, bx, by, 1); }
}
function oval(cx, cy, rx, ry, col) {
  if (!col) return;
  ink(col); tp(cx, cy);
  const X = PX_, Y = PY_, RX = rx * SP.s, RY = ry * SP.s, c = SP.c;
  for (let y = Math.round(Y - RY); y < Math.round(Y + RY); y++) {
    const v = (y + 0.5 - Y) / RY; if (v <= -1 || v >= 1) continue;
    const hw = RX * Math.sqrt(1 - v * v), xa = Math.round(X - hw), xb = Math.round(X + hw);
    if (xb > xa) c.fillRect(xa, y, xb - xa, 1);
  }
}
function disc(cx, cy, r, col) { oval(cx, cy, r, r, col); }
/* midpoint circle outline in absolute buffer coords (clang rings) */
function ringAbs(c, cx, cy, r) {
  let x = Math.round(r), y = 0, err = 1 - x;
  while (x >= y) {
    c.fillRect(cx + x, cy + y, 1, 1); c.fillRect(cx + y, cy + x, 1, 1); c.fillRect(cx - y, cy + x, 1, 1); c.fillRect(cx - x, cy + y, 1, 1);
    c.fillRect(cx - x, cy - y, 1, 1); c.fillRect(cx - y, cy - x, 1, 1); c.fillRect(cx + y, cy - x, 1, 1); c.fillRect(cx + x, cy - y, 1, 1);
    y++;
    if (err < 0) err += 2 * y + 1; else { x--; err += 2 * (y - x) + 1; }
  }
}
/* two-bone IK: hip/shoulder (hx,hy) to foot/hand (fx,fy). dir 1 = knee forward, -1 = elbow down */
function ik(hx, hy, fx, fy, l1, l2, dir) {
  let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy); const mx = l1 + l2 - 0.01;
  if (d > mx) { fx = hx + (dx / d) * mx; fy = hy + (dy / d) * mx; dx = fx - hx; dy = fy - hy; d = mx; }
  if (d < 0.01) return [hx, hy + l1, fx, fy];
  const a = Math.atan2(dy, dx), ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), k = a - dir * Math.acos(ca);
  return [hx + Math.cos(k) * l1, hy + Math.sin(k) * l1, fx, fy];
}

/* ---------- colour helpers ---------- */
const RGB_ = {};
function rgbOf(hex) {
  let v = RGB_[hex];
  if (!v) { const n = parseInt(hex.slice(1), 16); v = RGB_[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  return v;
}
function mix(a, b, t) {
  const A = rgbOf(a), B = rgbOf(b);
  return '#' + (16777216 + (Math.round(A[0] + (B[0] - A[0]) * t) << 16) + (Math.round(A[1] + (B[1] - A[1]) * t) << 8) + Math.round(A[2] + (B[2] - A[2]) * t)).toString(16).slice(1);
}
function rgba(c, a) { const v = typeof c === 'string' ? rgbOf(c) : c; return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + (+a).toFixed(3) + ')'; }
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
function mkCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; }
/* smooth value noise that repeats every P pixels (for tileable layers) */
function pnoise(seed, P, cell) {
  const n = Math.max(1, Math.round(P / cell)), v = [], r = rng(seed);
  for (let i = 0; i < n; i++) v.push(r());
  return (x) => { const u = ((((x / P) * n) % n) + n) % n, i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f); return v[i] + (v[(i + 1) % n] - v[i]) * s; };
}
