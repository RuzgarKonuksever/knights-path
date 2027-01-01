/* art/effects/basics.js: the pictures of the special effects: colours, fire, lightning, smoke */

/* =====================================================================
   SPECIAL EFFECTS, the pictures — fire, lightning ('storm'), shadow
   ('shade') and ice: on swords, bows, arrows, on whoever is struck, and
   what lives on the special armours and capes. All in whole pixels, in
   the coordinates of the buffer that is being painted, moved by T.
     fxIcon(id)                           16x16 picture of an effect
     fxBlade(c, id, x0, y0, x1, y1, hot)  the living effect on a blade (guard -> tip) or a bow limb (grip -> tip); hot 0..1: ready to strike
     fxBits(id, x0, y0, x1, y1, hot)      loose embers, sparks, wisps, flakes and light (only in a running fight)
     fxArrow(c, id, x, y, a)              on a flying arrow: its tip and its angle
     fxOver(c, e, id, k)                  over a struck figure e (x, y = feet, w, h); k 1 -> 0 = time left
     fxHit(id, x, y), fxBreak(x, y, w, h) the moment it strikes; the ice around a figure bursts (y = its feet)
   Fire, lightning and smoke have no dark line around them: late() in art/pixel/buffers.js lets them wait until the outline is made.
   ===================================================================== */
const FXC = {   // colours from the outside to the heart
  fire: ['#b8321a', '#ee7a26', '#ffc844', '#fff6cc'],
  storm: ['#6a44d8', '#b48cff', '#e9dcff', '#ffffff'],
  shade: ['#150d20', '#3a2360', '#6a3fae', '#b07cf4'],
  ice: ['#3f86c4', '#8fd2f6', '#d8f4ff', '#ffffff']
}, FX_MIST = '#84ccf6', FXL = { fire: '#ff9a3c', storm: '#a884ff', shade: '#8a4cd8', ice: '#4f9fe0' };   // the light they throw
/* chance that repeats: the same number always gives the same value, so a picture flickers without a memory */
const FXR = (() => { const r = rng(4242), a = new Float32Array(1024); for (let i = 0; i < 1024; i++) a[i] = r(); return a; })();
const fxr = (n) => FXR[n & 1023];
const fxn = (x) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return fxr(i) * (1 - s) + fxr(i + 1) * s; };   // the same, but flowing

const fx2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, s = f * f * (3 - 2 * f), a = i + j * 57, r = g * g * (3 - 2 * g); return (fxr(a) * (1 - s) + fxr(a + 1) * s) * (1 - r) + (fxr(a + 57) * (1 - s) + fxr(a + 58) * s) * r; };   // and in two directions, for clouds

/* ---------- fire: tongues of flame are collected first, then painted from the red skin to the white heart, so that they melt into one flame ---------- */
const FXT = new Float64Array(5 * 128); let FXTN = 0;
function fxTongue(x, y, len, w, lean) { if (FXTN > 127 || len < 0.6) return; const i = FXTN++ * 5; FXT[i] = x; FXT[i + 1] = y; FXT[i + 2] = len; FXT[i + 3] = w; FXT[i + 4] = lean; }
const FXT_L = [1, 0.74, 0.46, 0.2], FXT_W = [1, 0.7, 0.4, 0.22];
function fxFlames(c, n) {
  for (let l = 0; l < n; l++) {
    c.fillStyle = FXC.fire[l];
    for (let i = 0; i < FXTN * 5; i += 5) {
      const L = FXT[i + 2] * FXT_L[l], w = FXT[i + 3] * FXT_W[l], m = Math.round(L), y = Math.round(FXT[i + 1]); if (m < 1 || w < 0.5) continue;
      for (let r = 0; r < m; r++) { const v = r / m, q = Math.max(1, Math.round(w * Math.sqrt(1 - v * v) * (r || m < 3 ? 1 : 0.75))), z = v * FXT_L[l]; c.fillRect(Math.round(FXT[i] + FXT[i + 4] * z * z - q / 2), y - r, q, 1); }
    }
  }
  FXTN = 0;
}

/* ---------- lightning: a jagged line, another one for every seed, with a violet skin so that it can be seen in front of snow as well ---------- */
function fxLine(c, x0, y0, x1, y1) { const s = SP.c; SP.c = c; bres(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), 1); SP.c = s; }
const FXP = new Float64Array(48);
function fxBolt(c, x0, y0, x1, y1, amp, sd, n) {
  const C = FXC.storm, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; n = Math.min(22, n || Math.max(2, Math.round(L / 4)));
  for (let i = 0; i <= n; i++) { const mid = i && i < n, u = i / n + (mid ? (fxr(sd + i * 13) - 0.5) * 0.6 / n : 0), o = mid ? (fxr(sd + i * 7) - 0.5) * 2 * amp : 0; FXP[i * 2] = Math.round(x0 + dx * u + nx * o); FXP[i * 2 + 1] = Math.round(y0 + dy * u + ny * o); }
  const run = (a, b) => { for (let i = 2; i <= n * 2; i += 2) fxLine(c, FXP[i - 2] + a, FXP[i - 1] + b, FXP[i] + a, FXP[i + 1] + b); };
  c.fillStyle = C[0]; run(1, 0); run(0, 1); c.fillStyle = fxr(sd) < 0.3 ? C[2] : C[3]; run(0, 0);
}

/* ---------- smoke, mist: a soft disc ---------- */
function fxPuff(c, x, y, r, col, a) {
  if (a < 0.02 || r < 0.5) return; const g = c.globalAlpha; c.globalAlpha = g * Math.min(1, a); c.fillStyle = col;
  for (let q = Math.round(y - r); q < Math.round(y + r); q++) { const v = (q + 0.5 - y) / r; if (v <= -1 || v >= 1) continue; const w = r * Math.sqrt(1 - v * v), xa = Math.round(x - w), xb = Math.round(x + w); if (xb > xa) c.fillRect(xa, q, xb - xa, 1); }
  c.globalAlpha = g;
}
/* the same with a torn edge and a little taller, like smoke that rises; sd keeps its shape */
function fxWisp(c, x, y, r, col, a, sd) {
  if (a < 0.02 || r < 0.5) return; const g = c.globalAlpha, h = r * 1.3, n = Math.round(h * 2), y0 = Math.round(y - h); c.globalAlpha = g * Math.min(1, a); c.fillStyle = col;
  for (let q = 0; q < n; q++) { const v = (q + 0.5) / n * 2 - 1, w = r * Math.sqrt(1 - v * v), k = fxr(sd + q * 3), xa = Math.round(x - w + (k - 0.5) * r * 0.8), xb = Math.round(x + w + (fxr(sd + q * 5 + 1) - 0.5) * r * 0.8); if (xb > xa) c.fillRect(xa, y0 + q, xb - xa, 1); }
  c.globalAlpha = g;
}
function fxFlake(c, x, y, big) { x = Math.round(x); y = Math.round(y); if (big) { c.fillStyle = FXC.ice[1]; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); } c.fillStyle = FXC.ice[3]; c.fillRect(x, y, 1, 1); }
function fxGlint(c, x, y, r, col) { x = Math.round(x); y = Math.round(y); r = Math.round(r); c.fillStyle = col; c.fillRect(x - r, y, r * 2 + 1, 1); c.fillRect(x, y - r, 1, r * 2 + 1); c.fillStyle = '#ffffff'; c.fillRect(x, y, 1, 1); }
