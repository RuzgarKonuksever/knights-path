/* art/colosseum/basics.js: Stands begins here, the stone arena of the 1v1: painting in memory, the round wall, stone */

/* =====================================================================
   STANDS — the arena's own place for a fight one against one: a round
   stone arena at sunset (theme id 'stands'). It is painted once, pixel by
   pixel in memory, into the same kind of layers as the lands of
   art/lands/: the evening sky, the castle in the haze, the upper ring
   with its arches (a part of it fell down long ago), the front rows with
   the wall and the gate, the sand. Flags and flames are short loops.
   The seats are empty. Only who really watches a fight sits there:
   small knights in their own armor, cape and sword (drawSitters).
   ===================================================================== */
const Stands = (() => {
  const P = 1200, CUT = 1060;                     // a layer is this wide (enough for the widest monitors); what is painted right of CUT stands left of the start
  const EYE = 259, R = 320, BACK = 200, FOC = BACK + R;   // the round wall: the height of our eye, its radius, and how far we stand behind its middle
  const FA = 0.6, AX = 392, FB = 0.46, BX = 360;  // front rows / upper ring: how fast they scroll, and where their middle is
  const SUNX = 172, SUNY = 141;                   // the sun (in the buffer: it does not scroll)

  /* ---------- painting in memory ---------- */
  const pack = (hex) => { const q = rgbOf(hex); return ((255 << 24) | (q[2] << 16) | (q[1] << 8) | q[0]) >>> 0; };
  const fine = (cols, n) => { const o = []; for (let i = 0; i < n; i++) { const t = i / (n - 1) * (cols.length - 1), k = Math.min(cols.length - 2, t | 0); o.push(pack(mix(cols[k], cols[k + 1], t - k))); } return o; };   // a ramp with n tones
  const h2 = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const n2 = (x, y, s, per) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), i0 = per ? ((i % per) + per) % per : i, i1 = per ? (i0 + 1) % per : i + 1, p = h2(i0, j, s), q = h2(i0, j + 1, s); return lerp(p + (h2(i1, j, s) - p) * a, q + (h2(i1, j + 1, s) - q) * a, b); };   // smooth noise, repeats after per cells
  const step01 = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  class Board {
    constructor(w, y0, y1) { this.w = w; this.y0 = y0; this.h = y1 - y0; this.d = new Uint32Array(w * this.h); }
    set(x, y, k) { y -= this.y0; if (x >= 0 && x < this.w && y >= 0 && y < this.h) this.d[y * this.w + x] = k; }
    cv() { const cv = mkCanvas(this.w, this.h); cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h), 0, 0); return cv; }
    layer(f, props, drift) { return { cv: this.cv(), y0: this.y0, P, f, drift: drift || 0, props: props || null }; }
  }

  /* ---------- the round wall: a column of a layer -> the place on a circle around the arena, and how much larger things look there than in the middle ---------- */
  const colX = (i) => (i >= CUT ? i - P : i), wrap = (x) => ((Math.round(x) % P) + P) % P;
  const turn = (dx, r) => Math.atan2(dx, FOC) + Math.asin(clamp(dx * BACK / (r * Math.hypot(FOC, dx)), -1, 1));   // the angle at which we see a circle of radius r, dx beside the middle
  function ring(xc, r) {
    const u = new Float32Array(P), s = new Float32Array(P), k = r * FOC / (BACK + r);
    for (let i = 0; i < P; i++) { const a = turn(colX(i) + 0.5 - xc, r); u[i] = a * k; s[i] = (BACK + r) / (BACK + r * Math.cos(a)); }
    return { u, s, k, y: (y, i) => Math.round(EYE - (EYE - y) * s[i]),                                              // u: how far along the wall; y: a height, as it is in the middle -> where it is in this column
      x: (uu) => xc + FOC * r * Math.sin(uu / k) / (BACK + r * Math.cos(uu / k)) };                                  // the other way round: where the thing at uu stands
  }

  /* ---------- stone: seventeen tones in the evening shade, seventeen in the last sun, and seven steps between them ---------- */
  const DIM = ['#261c2f', '#3a2a3f', '#4f3a4c', '#644d59', '#796063', '#8e726e', '#a6887c', '#c1a08a', '#dcbb9d'];
  const GOLD = ['#46283a', '#72403f', '#9c5f48', '#c48152', '#e1a261', '#f2c17a', '#fbd994', '#ffebb6', '#fff7d8'];
  const stones = (hz) => Array.from({ length: 9 }, (_, q) => { const at = (C, i) => (i & 1 ? mix(C[i >> 1], C[(i >> 1) + 1], 0.5) : C[i >> 1]); return Array.from({ length: 17 }, (_, i) => pack(mix(mix(at(DIM, i), at(GOLD, i), q / 8), '#d58f7c', hz))); });
  const ST = stones(0), STB = stones(0.13);       // (what is further away stands in a little haze)
  const tone = (S, sun, i, x, y) => S[sun <= 0 ? 0 : Math.min(8, Math.floor(sun * 8 + bay(x + 2, y + 1)))][clamp(Math.round(i * 2), 0, 16)];   // i: 0 dark .. 8 light, in half steps
  /* a course of stones along the wall: for every column how much lighter or darker it is there. Some stones are darker (as many as p, by a) or lighter (as many as up), and there is a joint between two (by j) */
  function course(A, row, w, sd, p, a, j, up) {
    const o = new Float32Array(P), sh = h2(row, 7, sd); let last = -1e9;
    for (let i = 0; i < P; i++) { const q = A.u[i] / w + sh, k = Math.floor(q), id = q - k < h2(k, row, sd) * 0.42 ? k - 1 : k, v = h2(id, row, sd + 1); o[i] = (v < p ? -a : up && v > 1 - up ? a : 0) - (id !== last && i ? j : 0); last = id; }
    return o;
  }
