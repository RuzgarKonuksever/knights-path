/* story/painting.js: Film begins here, the two films of the story: painting in memory, skies, trees, rocks, grass */


/* =====================================================================
   STORY — two little films without a word. The pictures are painted in
   memory (fast), half as fine as the screen units, in many layers; the
   actors are the game's own figures on a body that can sit, eat and
   stroke a cat. Everything is a function of the film's time, so any
   second can be drawn on its own (and nothing depends on the frame rate).
     start:  dawn at the cave, the long road, rain and hunger, Kitty with
             her piece of meat, a night by the fire, off into the woods
     ending: the storm over the Shadow Castle clears, the way home into
             the sunrise, two friends on the hill above his cave
   ===================================================================== */
const Story = { t: 0, done: true, replay: false };
const Film = (() => {
  const FH = 180, MG = 4, BAR = 10;   // film height in film pixels (1 = 2 screen units), spare pixels at the edges, the black bars
  let W = 0, CX = 0;                  // width of the film and its middle: everything is placed from the middle (X = 0)

  /* ---------- painting in memory: Px stands in for a canvas context, so the scene kit (pine, cottage, tower ...) paints into it as well ---------- */
  const INK = {};
  const pack = (v) => { let k = INK[v]; if (k === undefined) { const q = rgbOf(v); k = INK[v] = ((255 << 24) | (q[2] << 16) | (q[1] << 8) | q[0]) >>> 0; } return k; };
  const packs = (a) => a.map(pack);
  class Px {
    constructor(w, h) { this.w = Math.ceil(w); this.h = Math.ceil(h); this.d = new Uint32Array(this.w * this.h); this.k = 0; }
    set fillStyle(v) { this.k = pack(v); }
    fillRect(x, y, w, h) {
      const x0 = Math.max(0, Math.round(x)), x1 = Math.min(this.w, Math.round(x + w)), y1 = Math.min(this.h, Math.round(y + h));
      if (x1 > x0) for (let j = Math.max(0, Math.round(y)); j < y1; j++) this.d.fill(this.k, j * this.w + x0, j * this.w + x1);
    }
    set(x, y, k) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = k; }
    cv(x, y) { const cv = mkCanvas(this.w, this.h); cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h), 0, 0); return { cv, x, y }; }   // a finished layer: its left edge from the middle, its top
  }
  const h2 = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const n2 = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = h2(i, j, s), q = h2(i, j + 1, s); return lerp(p + (h2(i + 1, j, s) - p) * a, q + (h2(i + 1, j + 1, s) - q) * a, b); };
  const fbm = (x, y, s) => n2(x, y, s) * 0.55 + n2(x * 2.1, y * 2.1, s + 7) * 0.3 + n2(x * 4.3, y * 4.3, s + 13) * 0.15;
  const tone = (n, v, x, y) => clamp(Math.floor(v * n + bay(x, y) - 0.5), 0, n - 1);   // dithered index into n colours
  /* a line through points [[x, y], ...], smooth between them */
  const curve = (p, x) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x < p[i][0]) { const u = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return lerp(p[i - 1][1], p[i][1], u * u * (3 - 2 * u)); } return p[p.length - 1][1]; };

  /* the sky: dithered bands, warmer towards the sun (sx, sy); the in-between tones keep the dither fine */
  function* skyArt(w, h, y0, y1, cols, warm, sx, sy, sr, sk) {
    const p = new Px(w, h), n = (cols.length - 1) * 2, L = warm ? 5 : 1, C = [];
    for (let i = 0; i <= n; i++) for (let g = 0; g < L; g++) { const j = i >> 1, m = (a) => (i & 1 ? mix(a[j], a[j + 1], 0.5) : a[j]); C.push(pack(warm ? mix(m(cols), m(warm), g / 4) : m(cols))); }
    for (let y = 0; y < h; y++) {
      const t = clamp((y - y0) / (y1 - y0), 0, 1) * n, i = Math.min(n - 1, t | 0), f = t - i;
      for (let x = 0; x < p.w; x++) {
        const u = i + (bay(x, y) < f ? 1 : 0), g = warm ? clamp(sk * (1 - Math.hypot((x - sx) / sr, (y - sy) / (sr * 0.62))), 0, 1) * 4 : 0;
        p.d[y * p.w + x] = C[u * L + Math.min(4, Math.floor(g + bay(x + 1, y + 2)))];
      }
      if ((y & 15) === 15) yield;
    }
    return p;
  }
  /* a soft heap of blobs [x, y, rx, ry, ...] lit from (lx, ly): clouds, tree crowns, bushes. C: colours from shade to light, o: { flat: squash below, grain: leaves, rag: ragged edge, seed } */
  function heap(p, B, C, lx, ly, o) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const n = C.length, fl = o.flat || 1, gr = o.grain || 0, rag = o.rag || 0.16;
    for (let k = 0; k < B.length; k += 4) { x0 = Math.min(x0, B[k] - B[k + 2]); x1 = Math.max(x1, B[k] + B[k + 2]); y0 = Math.min(y0, B[k + 1] - B[k + 3]); y1 = Math.max(y1, B[k + 1] + B[k + 3]); }
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(p.h, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(p.w, x1); x++) {
      let best = 0, nx = 0, ny = 0;
      for (let k = 0; k < B.length; k += 4) { const dx = (x - B[k]) / B[k + 2], dy = (y - B[k + 1]) / (y > B[k + 1] ? B[k + 3] * fl : B[k + 3]), v = 1 - dx * dx - dy * dy; if (v > best) { best = v; nx = dx; ny = dy; } }
      if (best <= 0.02 || (best < rag && (gr ? h2(x, y, o.seed) : bay(x, y)) > best / rag)) continue;
      const l = 0.5 + (nx * lx + ny * ly) * 0.62 + (gr ? (h2(x >> 1, y, o.seed + 1) - 0.5) * gr + (n2(x / 3, y / 2.4, o.seed) - 0.5) * gr : (n2(x / 5, y / 3, o.seed) - 0.5) * 0.25);
      p.d[y * p.w + x] = C[tone(n, l, x, y)];
    }
  }
  /* banks of clouds. o: n, y0, y1, len, th (thickness), flat, seed, tones, lx, ly */
  function* cloudArt(w, h, o) {
    const p = new Px(w, h), r = rng(o.seed), C = packs(o.tones);
    for (let i = 0; i < o.n; i++) { const cx = (i + r() * 0.9) / o.n * w, cy = lerp(o.y0, o.y1, r()), len = o.len * (0.6 + r() * 0.8); bankArt(p, cx, cy, len, o.th * (0.7 + r() * 0.6), r, C, o); yield; }
    return p;
  }
  function bankArt(p, cx, cy, len, th, r, C, o) { // a single bank: a row of puffs that gets thinner towards its ends (never wider than 1.4 len to each side, 1.3 th up, 1 th down)
    const B = [], m = 7 + ((r() * 5) | 0);
    for (let k = 0; k < m; k++) { const u = k / (m - 1) * 2 - 1, q = Math.sqrt(1 - u * u * 0.82); B.push(cx + u * len + (r() - 0.5) * len * 0.2, cy + (r() - 0.6) * th * 0.5, len * (0.24 + r() * 0.16) * (0.5 + q * 0.5), th * (0.45 + r() * 0.55) * q); }
    heap(p, B, C, o.lx, o.ly, { flat: o.flat, seed: o.seed });
  }
  /* a leafy tree: trunk, limbs, a crown of blobs. C: leaves from shade to light, (lx, ly) where the light comes from */
  function leafy(p, x, by, h, C, bark, lx, seed) {
    const r = rng(seed), R = h * 0.36, cy = by - h * 0.64, B = [], t = Math.max(2, h * 0.055); spr(p, 0, 0, 1);
    poly([x - t * 1.7, by + 1, x - t * 0.6, by - h * 0.12, x - t * 0.5, by - h * 0.6, x + t * 0.5, by - h * 0.6, x + t * 0.7, by - h * 0.12, x + t * 1.8, by + 1], bark[0]); rect(lx > 0 ? x + t * 0.1 : x - t * 0.6, by - h * 0.56, Math.max(1, t * 0.45), h * 0.5, bark[1]);
    line(x, by - h * 0.36, x - R * 0.7, by - h * 0.56, bark[0], t * 0.7); line(x, by - h * 0.32, x + R * 0.75, by - h * 0.54, bark[0], t * 0.7);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + r(), d = R * (0.5 + r() * 0.22), s = R * (0.36 + r() * 0.2); B.push(x + Math.cos(a) * d * 1.12, cy + Math.sin(a) * d * 0.78, s * 1.12, s); }
    B.push(x, cy, R * 0.66, R * 0.6); heap(p, B, C, lx * 1.05, -0.75, { grain: 0.62, rag: 0.3, seed, flat: 0.9 });
  }
  /* a bare tree bent by the wind towards dir */
  function bare(x, by, h, col, light, seed, dir) {
    const r = rng(seed), arm = (x0, y0, a, len, t, d) => { let px = x0, py = y0, aa = a; for (let i = 0; i < 4; i++) { aa += (r() - 0.42) * 0.34 * dir; const nx = px + Math.cos(aa) * len / 4, ny = py + Math.sin(aa) * len / 4, tt = Math.max(1, Math.round(t * (1 - i * 0.16))); line(px, py, nx, ny, col, tt); if (tt > 1) line(px + tt / 2 - 0.5, py, nx + tt / 2 - 0.5, ny, light); px = nx; py = ny; if (d > 0 && i > 0) arm(px, py, aa + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5), len * (0.5 + r() * 0.2), t * 0.55, d - 1); } };
    poly([x - h * 0.1, by, x - h * 0.045, by - h * 0.1, x - h * 0.03, by - h * 0.34, x + h * 0.045, by - h * 0.34, x + h * 0.05, by - h * 0.1, x + h * 0.11, by], col); line(x + h * 0.035, by - 2, x + h * 0.03, by - h * 0.34, light);
    arm(x + h * 0.005, by - h * 0.32, -1.57 + 0.25 * dir, h * 0.62, h * 0.07, 3); arm(x, by - h * 0.3, -1.57 - 0.7 * dir, h * 0.4, h * 0.05, 2); arm(x + 1, by - h * 0.26, -1.57 + 0.95 * dir, h * 0.46, h * 0.045, 2);
  }
  /* a mountain range: faces lit from the side dir (1 = the light comes from the right). pal: shade, mid, light, rim, haze, snow, snowD */
  function* rangeArt(w, h, o) {
    const p = new Px(w, h), P = o.P || 420, m = ridgeFn(o.seed, P), q = {}; for (const k in o.pal) q[k] = pack(o.pal[k]);
    const at = (x) => m((((x + (o.off || 0)) % P) + P) % P), top = [];
    for (let x = -30; x < p.w + 30; x++) top.push(o.base - at(x) * o.amp);
    for (let x = 0; x < p.w; x++) {
      const y0 = Math.round(top[x + 30]);
      for (let y = Math.max(0, y0); y < h; y++) {
        const d = y - y0, wx = clamp(Math.round(x + 30 + (n2(x / 9, y / 7, o.seed) - 0.5) * Math.min(o.warp || 26, d * 1.1) - o.dir * d * 0.22), 1, top.length - 2), s = (top[wx + 1] - top[wx - 1]) * o.dir;
        let c = s > 0.12 ? (bay(x, y) < 1.1 - d / (o.amp * 0.9) ? q.light : q.mid) : s < -0.35 ? q.shade : (bay(x, y) < 0.5 ? q.mid : q.shade);
        if (d < 1) c = s > 0 ? q.rim : q.light;
        if (q.snow && d < (at(x) - 0.6) * o.amp * 0.7 + n2(x / 2.7, y / 9, o.seed + 3) * 11 - 2) c = s > 0 ? q.snow : q.snowD;
        if (o.haze && bay(x + 1, y) < (y - (o.base - o.haze)) / o.haze) c = q.haze;
        p.d[y * p.w + x] = c;
      }
      if ((x & 63) === 63) yield;
    }
    return p;
  }
  /* rock wherever inside(x, y) says so: big forms broken into small chiselled faces. cols: dark to light, l(x, y) extra light, bend(x, y) moves the stones a little */
  function* rockArt(p, x0, y0, x1, y1, inside, o) {
    const C = packs(o.cols), n = C.length, grid = (sx, sy, s) => { const gw = Math.ceil((x1 - x0) / sx) + 5, J = new Float32Array(gw * (Math.ceil((y1 - y0) / sy) + 5) * 3), r = rng(s); for (let i = 0; i < J.length; i++) J[i] = r(); return { sx, sy, gw, J, e: 0, x: 0, y: 0, id: 0 }; };
    const near = (g, x, y) => {   // the nearest stone of a jittered grid: how far to its edge (e), where inside it (x, y), its number
      const u = (x - x0) / g.sx + 1.5, v = (y - y0) / g.sy + 1.5, gx = u | 0, gy = v | 0; let b1 = 9, b2 = 9;
      for (let R = 1; R < 3; R++) for (let j = Math.max(0, gy - R); j <= gy + R; j++) for (let i = Math.max(0, gx - R); i <= gx + R; i++) {
        if (R > 1 && (b2 < 1.17 || (Math.abs(i - gx) < 2 && Math.abs(j - gy) < 2))) continue;   // the second ring only where it can matter: without it a face could end in a straight line
        const k = (j * g.gw + i) * 3, dx = u - i - 0.1 - g.J[k] * 0.8, dy = v - j - 0.1 - g.J[k + 1] * 0.8, d = Math.abs(dx + dy * 0.35) + Math.abs(dy - dx * 0.2);
        if (d < b1) { b2 = b1; b1 = d; g.x = dx; g.y = dy; g.id = g.J[k + 2]; } else if (d < b2) b2 = d;
      }
      g.e = b2 - b1; return g;
    };
    const A = grid(o.sx * 3.1, o.sy * 2.7, o.seed), B = grid(o.sx, o.sy, o.seed + 1);
    for (let y = Math.max(0, y0); y < Math.min(p.h, y1); y++) {
      for (let x = Math.max(0, x0); x < Math.min(p.w, x1); x++) {
        if (!inside(x, y)) continue;
        const wx = x + (n2(x / 9, y / 9, o.seed) - 0.5) * 9, wy = y + (n2(x / 9, y / 9, o.seed + 2) - 0.5) * 9 + (o.bend ? o.bend(x, y) : 0), a = near(A, wx, wy), b = near(B, wx, wy), f = a.x * o.lx + a.y * o.ly;
        let l = 0.45 + f * 0.62 + (b.id - 0.5) * 0.42 + (b.x * o.lx + b.y * o.ly) * 0.22 + (o.l ? o.l(x, y) : 0);
        if (a.e < 0.07) l -= 0.34; else if (a.e < 0.17 && f > 0.1) l += 0.12;
        if (b.e < 0.09 && b.id < 0.55) l -= 0.17;
        p.d[y * p.w + x] = C[tone(n, l, x, y)];
      }
      if ((y & 7) === 7) yield;
    }
  }
  /* blades of grass standing on the line yf(x) */
  function grassArt(p, x0, x1, yf, o) {
    const C = packs(o.cols), n = C.length;
    for (let x = Math.max(0, x0); x < Math.min(p.w, x1); x++) {
      const y = Math.round(yf(x)), v = n2(x / 7, 1, o.seed), h = Math.round(o.h * (0.25 + h2(x, 3, o.seed) * 0.75) * (0.35 + v * 1.1)), b = h2(x, 5, o.seed) - 0.5;
      for (let k = 0; k < h; k++) p.set(x + Math.round(b * k * k * 0.09), y - k, C[clamp(Math.floor((k / o.h) * n * 0.8 + h2(x, 9, o.seed) * 1.4), 0, n - 1)]);
    }
  }
  /* a stretch of meadow seen from the side: patches of light and shade, short upright strokes of grass that grow towards the camera. l(x, y) extra light */
  function* meadowArt(p, y0f, y1, o) {
    const C = packs(o.cols), n = C.length, r = rng(o.seed), top = []; let yMin = 1e9;
    for (let x = 0; x < p.w; x++) { top.push(Math.round(y0f(x))); yMin = Math.min(yMin, top[x]); }
    const lum = (x, y) => fbm(x / 34, y / 7, o.seed) * 1.7 - 0.38 + (o.l ? o.l(x, y) : 0);
    for (let y = Math.max(0, yMin); y < Math.min(p.h, y1); y++) { for (let x = 0; x < p.w; x++) if (y >= top[x]) p.d[y * p.w + x] = C[tone(n, lum(x, y), x, y)]; if ((y & 15) === 15) yield; }
    for (let y = Math.max(0, yMin); y < y1 + 6; y += 1) {
      const k = clamp((y - yMin) / (y1 - yMin), 0, 1), m = p.w * (0.16 - k * 0.07);
      for (let i = 0; i < m; i++) { const x = (r() * p.w) | 0, h = 1 + Math.round(r() * (1.4 + k * 3.4)), c = C[clamp(Math.round(lum(x, y) * n + (r() < 0.62 ? 0.7 : -1.2)), 0, n - 1)], b = r() - 0.5; if (y - h >= top[x]) for (let j = 0; j < h; j++) p.set(x + Math.round(b * j * 0.8), y - j, c); }
      if ((y & 7) === 7) yield;
    }
  }
  /* a wooded slope: rows of little pines from far to near, each with a lit side. pal: shade, body, light; hf(x) its upper edge, grow: how much taller the near ones are */
  function* woods(p, w, hf, h, o) {
    const r = rng(o.seed), q = o.pal, T_ = []; spr(p, 0, 0, 1);
    for (let x = 0; x < w; x++) rect(x, hf(x) - 1, 1, h, q[0]);
    for (let y = 0; y < h; y += 2.4 + y * 0.04) for (let x = -4 + r() * 6; x < w + 6; x += (o.h + y * o.grow) * (0.42 + r() * 0.5)) T_.push([x, y + r() * 2]);
    for (let i = 0; i < T_.length; i++) {
      const [x, d] = T_[i], by = hf(x) + d + 2, th = (o.h + d * o.grow) * (0.75 + r() * 0.55), tn = r(); if (o.skip && o.skip(x, by)) continue;
      const body = mix(q[1], tn < 0.4 ? q[0] : q[2], tn < 0.4 ? 0.45 : tn * 0.22), hw = th * 0.3;
      for (let k = 0; k < th; k++) { const u = k / th, tier = (k % Math.max(2, th / 3 | 0)) / Math.max(2, th / 3 | 0), ww = hw * (0.25 + u * 0.75) * (0.62 + tier * 0.5), xa = Math.round(x - ww), xb = Math.max(xa + 1, Math.round(x + ww)); rect(xa, by - th + k, xb - xa, 1, body); if (tier < 0.6 && k) dot(xb - 1, by - th + k, q[2]); if (xb - xa > 2) dot(xa, by - th + k, q[0]); }
      if ((i & 127) === 127) yield;
    }
  }
  /* the same painting in another light: [saturation, [r, g, b] times, [r, g, b] plus] (every colour is worked out once) */
  function grade(p, g) {
    const q = new Px(p.w, p.h), M = new Map(), d = p.d; let last = 0, lv = 0;
    for (let i = 0; i < d.length; i++) {
      const c = d[i]; if (!c) continue;
      if (c !== last) { last = c; lv = M.get(c); if (lv === undefined) { const v = [c & 255, (c >> 8) & 255, (c >> 16) & 255], l = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11, f = (j) => clamp(Math.round((l + (v[j] - l) * g[0]) * g[1][j] + g[2][j]), 0, 255); lv = ((255 << 24) | (f(2) << 16) | (f(1) << 8) | f(0)) >>> 0; M.set(c, lv); } }
      q.d[i] = lv;
    }
    return q;
  }
  const blend = (c, k, a) => { const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255; return ((255 << 24) | (Math.round(b + (((k >> 16) & 255) - b) * a) << 16) | (Math.round(g + (((k >> 8) & 255) - g) * a) << 8) | Math.round(r + ((k & 255) - r) * a)) >>> 0; };
  function edge(p, dx, dy, col, a) { const k = pack(col), d = p.d, w = p.w, o = d.slice(); for (let y = 1; y < p.h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!o[i] || !o[i - dy * w - dx]) continue; if (!o[i + dy * w + dx]) d[i] = blend(o[i], k, a); else if (!o[i + 2 * dy * w + 2 * dx] && y > 2 && y < p.h - 3) d[i] = blend(o[i], k, a * 0.4); } return p; }   // light on the edges towards the sun
  function hazed(p, y0, y1, col, a) { const k = pack(col), n = 4; for (let y = Math.max(0, y0); y < p.h; y++) { const v = clamp((y - y0) / (y1 - y0), 0, 1) * a * n; for (let x = 0; x < p.w; x++) { const i = y * p.w + x; if (p.d[i]) p.d[i] = blend(p.d[i], k, Math.min(n, Math.floor(v + bay(x, y))) / n); } } return p; }   // haze rising from below
  function* pathArt(p, a, b, cols, seed, ruts) { // trodden earth between the lines a(x) and b(x), with cart ruts and pebbles
    const C = packs(cols), n = C.length, r = rng(seed);
    for (let x = 0; x < p.w; x++) { const y0 = Math.round(a(x) + (n2(x / 5, 3, seed) - 0.5) * 3), y1 = Math.round(b(x) + (n2(x / 6, 7, seed) - 0.5) * 3), h = Math.max(1, y1 - y0), rw = (n2(x / 17, 11, seed) - 0.5) * 0.1; for (let y = y0; y < y1; y++) { const u = (y - y0) / h + rw; p.set(x, y, C[tone(n, 0.3 + fbm(x / 19, y / 3.4, seed) * 0.62 + (h2(x, y, seed) - 0.5) * 0.16 + (ruts ? (Math.abs(u - 0.32) < 0.07 || Math.abs(u - 0.74) < 0.07 ? -0.36 : Math.abs(u - 0.23) < 0.03 || Math.abs(u - 0.65) < 0.03 ? 0.2 : 0) : 0) - (u < 0.1 ? 0.2 : 0), x, y)]); } if ((x & 127) === 127) yield; }
    spr(p, 0, 0, 1);
    for (let i = 0; i < p.w / 7; i++) { const x = r() * p.w, u = r(), ya = a(Math.min(p.w - 1, x | 0)), yb = b(Math.min(p.w - 1, x | 0)), y = lerp(ya, yb, 0.15 + u * 0.75), s = 0.6 + r() * 1.1; if (yb - ya < -2.5) continue; oval(x, y + 0.6, s * 1.4, s, cols[0]); oval(x, y, s * 1.4, s * 0.8, cols[n - 1]); }
  }
  /* mist: a dithered band that can drift (repeats every P) */
  const mist = (P, y0, y1, col, a, seed) => { const L = layFog({ P, y0, y1, col, a, f: 0, seed }); L.cv.getContext('2d').clearRect(0, 0, P, 1); return { cv: L.cv, x: 0, y: y0, P }; };   // (its first row would show as a dotted line)
