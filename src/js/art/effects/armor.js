/* art/effects/armor.js: effects that live on the special armor and capes */

/* =====================================================================
   WHAT LIVES ON THE SPECIAL ARMOURS AND CAPES. plateX: solid parts, drawn
   with the armour itself (art/people/body.js calls them, in the knight's own
   coordinates); plateLife: what moves over it, around the points in BODY
   ===================================================================== */
const zig = (pts, a, b) => { for (let i = 2; i < pts.length; i += 2) line(pts[i - 2] + 1, pts[i - 1], pts[i] + 1, pts[i + 1], a); for (let i = 2; i < pts.length; i += 2) line(pts[i - 2], pts[i - 1], pts[i], pts[i + 1], b); };
const stormCol = () => (Math.sin(T * 9) + Math.sin(T * 23) > 0.9 ? '#ffffff' : '#d9c4ff');
/* a light that wanders over the white and golden plates from top to bottom: v = where a plate is (0 helmet .. 1 feet) */
const shineAt = (v) => { const p = (T * 0.42) % 1.6 - v * 0.55; return p > 0 && p < 0.34 ? p / 0.34 : -1; };
function plateHelm(K, hx, hy) {
  if (CLUB_PLATE[K.plate]) { CLUB_PLATE[K.plate].helm(hx, hy); return; }   // the members' armours: art/effects/club.js
  const p = K.plate;
  if (p === 'storm') zig([hx - 1, hy - 12, hx - 3, hy - 9, hx - 1, hy - 7, hx - 3, hy - 3], '#7a58dc', stormCol());
  else if (p === 'ice') {   // a crown of small crystals, frost on the edges, an icicle at the chin
    poly([hx + 0.4, hy - 11.5, hx + 2.6, hy - 11.5, hx + 2, hy - 16], '#d8f4ff'); line(hx + 1, hy - 12, hx + 2, hy - 15, '#ffffff'); poly([hx + 2.6, hy - 11, hx + 5, hy - 10, hx + 6.6, hy - 14], '#8fd2f6'); dot(hx + 6, hy - 13, '#ffffff'); poly([hx - 1.6, hy - 11.5, hx + 0.2, hy - 11.5, hx - 1.6, hy - 14.5], '#a8dcf8');
    dot(hx - 4, hy - 4, '#ffffff'); dot(hx - 3, hy - 3, '#ffffff'); dot(hx, hy - 3, '#ffffff'); dot(hx + 3, hy - 2, '#d8f4ff'); dot(hx + 3, hy - 1, '#a8dcf8');
  } else if (p === 'holy') { const s = shineAt(0); if (s >= 0) { const x = hx - 6 + s * 12; for (let i = 0; i < 9; i++) { const a = Math.round(x + (8 - i) * 0.45) - 2; if (a >= hx - 4 && a <= hx + 4 && i !== 3) rect(a, hy - 11 + i, 2, 1, '#fffbe6'); } } rect(hx - 4, hy - 3, 9, 1, '#e8c25a'); dot(hx - 3, hy - 12, '#ffe9a0'); }
}
function plateArm(K, sx, sy, e) {
  if (CLUB_PLATE[K.plate]) { CLUB_PLATE[K.plate].arm(sx, sy, e); return; }
  const p = K.plate;
  if (p === 'storm') { zig([sx - 2, sy - 2, sx, sy, sx - 1, sy + 2], '#7a58dc', stormCol()); line((sx + e[0]) / 2, (sy + e[1]) / 2, e[0], e[1], '#b48cff'); }
  else if (p === 'ice') { poly([sx - 2.4, sy - 1.6, sx - 0.4, sy - 2, sx - 3.4, sy - 6], '#d8f4ff'); line(sx - 2, sy - 2, sx - 3, sy - 5, '#ffffff'); poly([sx - 0.4, sy - 2, sx + 1.6, sy - 2, sx + 1.2, sy - 5.4], '#8fd2f6'); dot(sx + 1, sy - 5, '#ffffff'); dot(sx - 2, sy + 2, '#d8f4ff'); dot(sx - 2, sy + 3, '#ffffff'); dot(e[0], e[1] + 1, '#ffffff'); }   // crystals on the shoulder, icicles below it
  else if (p === 'holy') { const s = shineAt(0.35); if (s >= 0) { const x = Math.round(sx - 3 + s * 6); line(x + 1, sy - 2, x, sy + 1, '#ffffff'); } line(sx - 2, sy + 1, sx + 2, sy + 1, '#e8c25a'); }
}
function plateLeg(K, hx, hy, k) {
  if (CLUB_PLATE[K.plate]) { CLUB_PLATE[K.plate].leg(k); return; }
  const p = K.plate;
  if (p === 'storm') zig([k[0], k[1] - 1, k[0] - 1, k[1] + 2, k[0] + 1, k[1] + 3, k[2], k[3] - 2], '#7a58dc', stormCol());
  else if (p === 'ice') { dot(k[0] - 0.5, k[1], '#ffffff'); dot(k[0] + 1, k[1] + 1, '#ffffff'); line((hx + k[0]) / 2, (hy + k[1]) / 2, (hx + k[0]) / 2, (hy + k[1]) / 2 + 1, '#ffffff'); }
  else if (p === 'holy') { const s = shineAt(0.8); if (s >= 0) { const u = s * 1.1; dot(lerp(k[0], k[2], Math.min(1, u)), lerp(k[1], k[3], Math.min(1, u)), '#ffffff'); } }
}
function plateSign(K, ln, shY) {   // the sign on the chest: a bolt or a snow crystal instead of the cross
  if (CLUB_PLATE[K.plate]) { CLUB_PLATE[K.plate].sign(ln, shY); return true; }
  if (K.plate === 'storm') { line(2 + ln, shY + 4, ln, shY + 6, '#e9dcff'); line(ln, shY + 6, 2 + ln, shY + 6, '#e9dcff'); line(2 + ln, shY + 6, ln, shY + 9, '#b48cff'); return true; }
  if (K.plate === 'ice') { rect(1 + ln, shY + 4, 1, 5, '#d8f4ff'); rect(ln - 1, shY + 6, 5, 1, '#d8f4ff'); dot(ln, shY + 5, '#8fd2f6'); dot(ln + 2, shY + 5, '#8fd2f6'); dot(ln, shY + 7, '#8fd2f6'); dot(ln + 2, shY + 7, '#8fd2f6'); return true; }
  return false;
}
function plateFront(K, h, sh, hip, back) { if (CLUB_PLATE[K.plate]) { CLUB_PLATE[K.plate].front(h, sh, hip, back); return; }   // the same signs on a knight seen from the front or from behind (art/arena/people.js)
  const p = K.plate;
  if (p === 'storm') { zig([-2, h - 12, -3, h - 9, -1, h - 7, -3, h - 3], '#7a58dc', stormCol()); zig([-8, sh + 1, -7, sh + 3, -9, hip - 6], '#7a58dc', '#d9c4ff'); zig([7, sh + 1, 8, sh + 4, 8, hip - 6], '#7a58dc', '#b48cff'); for (const x of [-4, 4]) zig([x, hip + 9, x - 1, hip + 12, x + 1, hip + 14, x, -3], '#7a58dc', '#d9c4ff'); }
  else if (p === 'ice') {
    for (const [x, r, l] of [[-2, 3, -1.4], [0.5, 4.6, 0], [3, 3, 1.4]]) { poly([x - 1, h - 11.4, x + 1.2, h - 11.4, x + l, h - 12 - r], '#d8f4ff'); dot(x + l * 0.6, h - 11 - r, '#ffffff'); }
    for (const s of [-1, 1]) { poly([s * 6, sh, s * 8.6, sh, s * 9.6, sh - 5], '#d8f4ff'); line(s * 7.6, sh - 1, s * 9, sh - 4, '#ffffff'); dot(s * 8, sh + 4, '#ffffff'); dot(s * 8, sh + 5, '#d8f4ff'); dot(s * 4, hip + 11, '#ffffff'); } rect(-4, h - 3, 9, 1, '#e8f8ff');
  } else if (p === 'holy') { rect(-4, h - 3, 9, 1, '#e8c25a'); for (const s of [-1, 1]) line(s * 6, sh + 3, s * 9, sh + 3, '#e8c25a'); }
  if (!back && (p === 'storm' || p === 'ice')) { rect(-2, sh + 3, 5, 8, K.coat[0]); plateSign(K, -1, sh); }
}
const PLATE_FX = {
  dragon(c, B, wind, face, s) {   // little flames on helmet, shoulders, elbow, knees and heels; they lean back when he runs
    const f = Math.floor(T * 14), back = -face * (0.8 + wind * 3.4);
    for (const [i, L, w, dx, dy] of [[3, 8.5, 3.8, -2.6, 1], [1, 8, 3.6, -1.2, 0], [0, 5, 2.8, -2, 1], [2, 6.4, 3.4, -1, 0], [6, 5, 3, -1.6, 0], [4, 4.8, 2.8, 0, 0.5], [7, 5.6, 3, -2, 2], [8, 4.8, 2.8, 0, 0.5], [9, 5, 3, -3, 1], [11, 5, 3, -3, 1]]) {
      if (s < 0.8 && i % 2) continue; const k = Math.min(1.12, 0.3 + fxn(T * 1.9 + i * 9.7) * 1.2) * (0.7 + 0.55 * fxn(f * 0.8 + i * 5.3)); fxTongue(B[i * 2] + dx * face * s, B[i * 2 + 1] + dy * s, L * k * s, w * s * (0.75 + 0.25 * k), (back + (fxn(f * 0.6 + i * 3) - 0.5) * 2.6) * s);
    }
    fxFlames(c, 3);
    for (let i = 0; i < 4; i++) { const v = T * 0.7 + i * 0.27, F = Math.floor(v), a = v - F, j = F * 5 + i, q = [1, 2, 3, 8][j & 3]; if (a > 0.85) continue; c.fillStyle = a < 0.4 ? FXC.fire[2] : FXC.fire[1]; c.fillRect(Math.round(B[q * 2] + back * a * 5 * s + Math.sin(a * 6 + j) * 2.4), Math.round(B[q * 2 + 1] - (4 + a * 15) * s), 1, 1); }
  },
  storm(c, B, wind, face, s) {   // now one, now two bolts run over him from joint to joint, and small ones leap off
    const f = Math.floor(T * 16), v = T * 2.4, P = [[0, 5], [1, 7], [3, 11], [7, 9], [2, 8], [3, 6], [1, 6], [2, 9], [0, 4], [7, 11]];
    for (let q = 0; q < 2; q++) { const n = Math.floor(v + q * 0.45), age = v + q * 0.45 - n, j = n * 7 + q * 31, [a, b] = P[Math.floor(fxr(j) * P.length)]; if (age > 0.7 || (q && fxr(j + 50) < 0.35)) continue; fxBolt(c, B[a * 2] - face * 2, B[a * 2 + 1] - 1, B[b * 2] - face, B[b * 2 + 1], 4.4 * s, f * 11 + q * 90); }
    if (fxr(f + 77) < 0.42) { const i = [0, 2, 3, 5, 8, 1, 11][f % 7], a = fxr(f * 3) * 6.28, r = (5 + 5 * fxr(f)) * s; fxBolt(c, B[i * 2], B[i * 2 + 1], B[i * 2] + Math.cos(a) * r, B[i * 2 + 1] + Math.sin(a) * r - 2, 1.8 * s, f * 5 + 7, 3); }
  },
  shade(c, B, wind, face, s) {   // smoke comes from shoulders, helmet and heels and stays behind when he runs
    const C = FXC.shade, n = 17; for (let l = 0; l < 2; l++) for (let i = 0; i < n; i++) {
      const v = T * (0.55 + 0.25 * fxr(i + 30)) + fxr(i * 7), F = Math.floor(v), a = v - F, j = F * 11 + i, q = [1, 3, 2, 1, 3, 7, 4, 11, 0, 3, 9, 7, 2, 6, 3, 1, 8][i], k = (1 - a) * Math.min(1, a * 5), r = (1.2 + 1.9 * Math.sin(Math.PI * Math.min(1, a * 1.2 + 0.1))) * s;
      const x = B[q * 2] - face * (1 + a * (3 + wind * 9)) * s + Math.sin(a * 5 + j) * 1.4, y = B[q * 2 + 1] - a * (10 - wind * 3) * s; if (!l) fxWisp(c, x, y, r + 0.4, C[(j & 3) ? 1 : 0], 0.62 * k, j * 7); else fxWisp(c, x - 0.4, y - 0.7, r * 0.66, C[2], 0.72 * k, j * 11);
    }
  },
  ice(c, B, wind, face, s) {   // cold breath sinks from the shoulders, flakes drift around him
    for (let i = 0; i < 6; i++) { const v = T * 0.4 + i / 6, F = Math.floor(v), a = v - F, q = [2, 3, 1, 7, 5, 8][i]; fxWisp(c, B[q * 2] - face * a * (2 + wind * 7) * s + Math.sin(a * 5 + i) * 1.5, B[q * 2 + 1] + 1 + a * 9 * s, (1.2 + a * 1.4) * s, FX_MIST, 0.48 * (1 - a) * Math.min(1, a * 5), F * 13 + i * 7); }
    const x = (B[4] + B[6]) / 2, y0 = B[1] - 5 * s, H1 = Math.max(12, B[19] - y0); for (let i = 0; i < 8; i++) { const v = T * (0.26 + 0.12 * fxr(i)) + fxr(i + 40), F = Math.floor(v), a = v - F, j = F * 3 + i * 7; fxFlake(c, x + (fxr(j) - 0.5) * 30 * s - face * wind * a * 12 + Math.sin(a * 7 + j) * 3, y0 + a * H1, j % 2 === 0 && a > 0.1 && a < 0.8); }
    const g = Math.sin(T * 2.3) > 0.8 ? (Math.sin(T * 2.3) - 0.8) * 10 : 0; if (g) fxGlint(c, B[0] + face * 2, B[1] - 3 * s, g, FXC.ice[2]);
  },
  holy(c, B, wind, face, s) {   // golden motes rise, and stars flash on the metal, now here, now there
    for (let i = 0; i < 8; i++) { const v = T * (0.42 + 0.2 * fxr(i)) + fxr(i + 70), F = Math.floor(v), a = v - F, j = F * 5 + i * 3, q = [2, 3, 7, 8, 5, 1, 9][j % 7]; if (a > 0.9) continue; c.fillStyle = a < 0.55 ? '#fff0b0' : '#e8b84a'; c.fillRect(Math.round(B[q * 2] + (fxr(j) - 0.5) * 13 * s - face * wind * a * 8), Math.round(B[q * 2 + 1] - a * 17 * s), 1, 1); }
    for (let i = 0; i < 3; i++) { const v = T * 0.75 + i * 0.36, F = Math.floor(v), a = (v - F) * 2.1, j = F * 3 + i, q = [0, 2, 8, 4, 1, 5, 3, 9][Math.floor(fxr(j) * 8)]; if (a < 1) { const r = Math.sin(Math.PI * a) * 3.7 * Math.max(0.7, s), x = B[q * 2] + (fxr(j + 5) - 0.5) * 3, y = B[q * 2 + 1] + (fxr(j + 9) - 0.3) * 4; fxGlint(c, x, y, r, '#ffdf8a'); if (r > 2.4) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); c.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); } } }
  }
};
/* called when the whole knight is drawn: wind 0..1.6 how fast he moves, s his size */
function plateLife(c, K, wind, face, s, flash) {
  const f = PLATE_FX[K.plate]; if (!f || flash) return; late(c, f, BODY.slice(), Math.min(1.6, wind), face, s || 1);
  if (c === WB.ec) lightW(BODY[4], BODY[5] + 8, 26, K.plate === 'holy' ? '#ffd880' : FXL[K.plate === 'dragon' ? 'fire' : K.plate], K.plate === 'ice' ? 0.1 : 0.14);
}
/* the special capes: glowing hem, twinkling stars, a wandering shine. L, R: the two edges of the cloth from the neck to the hem [x, y, ...] */
function capeLife(id, L, R) {
  if (id === 'vip' || id === 'admin') { clubCape(id, L, R); return; }
  if (id !== 'flame' && id !== 'night' && id !== 'gold') return;
  const on = (A, v) => { const n = A.length / 2 - 1, i = Math.min(n - 1, Math.floor(v * n)), f = v * n - i; return [lerp(A[i * 2], A[i * 2 + 2], f), lerp(A[i * 2 + 1], A[i * 2 + 3], f)]; }, at = (u, v) => { const a = on(L, v), b = on(R, v); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; };
  if (id === 'night') { for (let i = 0; i < 13; i++) { const [x, y] = at(0.12 + 0.76 * fxr(i * 3 + 2), 0.12 + 0.84 * (i + 0.5) / 13), w = Math.sin(T * (1.3 + fxr(i) * 2.6) + i * 2.1); dot(x, y, w > 0.45 ? '#ffffff' : w > -0.45 ? (i % 4 ? '#9db8ff' : '#ffe9b0') : '#5068b8'); if (w > 0.9 && i % 3 === 0) { dot(x - 1, y, '#5f7fd8'); dot(x + 1, y, '#5f7fd8'); dot(x, y - 1, '#5f7fd8'); } } }
  else if (id === 'gold') { const v = ((T * 0.36) % 1.5) - 0.2; for (let i = 0; i < 5; i++) { const q = v + i * 0.018, a = at(0.04, clamp(q, 0, 1)), b = at(0.96, clamp(q + 0.16, 0, 1)); if (q > 0 && q < 0.86) line(a[0], a[1], b[0], b[1], i === 2 ? '#ffffff' : '#fff0b0'); } }
  else { const f = Math.floor(T * 12); for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, h = fxn(f * 0.7 + i * 3.7); for (let q = 0; q < 1 + h * 4; q++) { const [x, y] = at(u, 0.99 - q * 0.055); dot(x, y, q < h * 2 ? '#ffe08a' : '#ffa83c'); } } }   // embers glow in the hem and lick up into the cloth
}
