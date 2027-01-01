/* art/colosseum/sky.js: the evening sky, the sun, clouds and the castle in the haze (part of Stands) */

  /* ---------- the sky: dusk above, the last gold around the sun; and long clouds lit from below ---------- */
  function dusk(w, y0, y1, sun) {
    const b = new Board(w, y0, y1), n = 24, C = [], cool = ['#262650', '#383160', '#523f70', '#744f7b', '#9c5f7c', '#c27276', '#de8b6e', '#eea96f', '#f8c981'], warm = ['#3a3060', '#5a4070', '#84527c', '#b0667a', '#d87f70', '#f09c68', '#fab970', '#ffd686', '#ffeeb0'];
    for (let i = 0; i <= n; i++) for (let g = 0; g < 5; g++) { const j = Math.min(7, Math.floor(i / 3)), f = i / 3 - j; C.push(pack(mix(mix(cool[j], cool[j + 1], f), mix(warm[j], warm[j + 1], f), g / 4))); }
    for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
      const t = clamp((y - 58) / 118, 0, 1) * n, i = Math.min(n - 1, t | 0), d = sun ? Math.hypot(x - sun, (y - SUNY) * 1.5) : 999, g = clamp(1.15 - d / 230, 0, 1);   // near the sun the sky is not only warmer, it is as bright as further down
      b.d[(y - y0) * w + x] = C[Math.min(n, i + Math.floor(t - i + g * g * 5 + bay(x, y))) * 5 + Math.min(4, Math.floor(g * 4 + bay(x + 1, y + 2)))];
    }
    return b;
  }
  const sky = () => dusk(128, SKY_Y0, 216).cv();
  function sun() {                                // (a layer that stands still) the sun, the thin young moon that follows it, and the first stars
    const x0 = SUNX - WB.M, w = 660, b = new Board(w, 52, 216), near = dusk(x0 + 268, 52, 216, x0), S = fine(['#ffd98c', '#ffe9ac', '#fff6d2', '#fffbe6'], 6), r = rng(58);
    for (let y = 0; y < 164; y++) b.d.set(near.d.subarray(y * near.w, (y + 1) * near.w), y * w);
    for (let y = -17; y <= 17; y++) for (let x = -17; x <= 17; x++) { const d = Math.hypot(x + 0.5, y + 0.5); if (d < 16.4) b.set(x0 + x, SUNY + y, S[clamp(Math.floor((16.4 - d) * 0.8 + bay(x & 3, y & 3)), 0, 5)]); }
    const star = ['#6d6a92', '#8f86a8', '#c9bccb', '#f2e6e0'].map(pack); for (let k = 0; k < 46; k++) { const x = 236 + Math.floor(r() * 420), y = 54 + Math.floor(Math.pow(r(), 1.5) * 44), q = r() * (1 - (y - 54) / 60) * step01(230, 330, x); if (q > 0.12) b.set(x, y, star[q > 0.72 ? 3 : q > 0.45 ? 2 : q > 0.25 ? 1 : 0]); }
    const M = ['#a98aa0', '#e2cdbf', '#fff3da'].map(pack); for (let y = -8; y < 8; y++) for (let x = -8; x < 8; x++) { const d = Math.hypot(x + 0.5, y + 0.5), e = Math.hypot(x + 0.5 - 2.6, y + 0.5 + 2); if (d < 6.6 && e > 5.9) b.set(330 + x, 84 + y, M[e > 7.2 ? 2 : e > 6.4 ? 1 : 0]); }
    return b.layer(0);
  }
  function clouds() {
    const b = new Board(P, 56, 150), r = rng(19), hi = fine(['#43386a', '#5e4678', '#86547f', '#b4677b', '#dd8670', '#f6ac70'], 9), lo = fine(['#8d5878', '#b86a78', '#de866d', '#f6aa6c', '#ffcf86', '#ffecb8'], 9);
    const bank = (cx, cy, len, th, C) => {        // a row of soft balls that gets thinner towards its ends
      const m = 7 + ((r() * 5) | 0), lx = clamp((SUNX + 60 - cx) / 260, -1, 1) * 0.24, B = [];
      for (let k = 0; k < m; k++) { const v = k / (m - 1) * 2 - 1, q = Math.sqrt(1 - v * v * 0.84); B.push([cx + v * len + (r() - 0.5) * len * 0.2, cy + (r() - 0.6) * th * 0.6, len * (0.22 + r() * 0.16) * (0.5 + q * 0.5), th * (0.45 + r() * 0.55) * q]); }
      for (let y = Math.floor(cy - th * 1.5); y < cy + th * 1.2; y++) for (let x = Math.floor(cx - len * 1.5); x < cx + len * 1.5; x++) {
        let best = 0, nx = 0, ny = 0; for (const q of B) { const dx = (x + 0.5 - q[0]) / q[2]; if (dx > 1 || dx < -1) continue; const dy = (y + 0.5 - q[1]) / (y > q[1] ? q[3] * 0.55 : q[3]), v = 1 - dx * dx - dy * dy; if (v > best) { best = v; nx = dx; ny = dy; } }
        if (best <= 0.03 || (best < 0.17 && bay(x, y) > best / 0.17)) continue;
        b.set(wrap(x), y, C[clamp(Math.floor((0.46 + nx * lx + ny * 0.42 + (n2(x / 5, y / 2.4, 5) - 0.5) * 0.3) * 9 + bay(x, y) - 0.5), 0, 8)]);
      }
    };
    for (const [x, y, l, h] of [[60, 78, 70, 9], [330, 70, 96, 11], [560, 84, 62, 8], [800, 74, 104, 12], [1040, 86, 74, 8]]) bank(x, y, l, h, hi);
    for (const [x, y, l, h] of [[20, 116, 44, 4], [250, 104, 58, 5], [420, 112, 78, 6], [640, 103, 52, 4], [735, 118, 66, 5], [930, 106, 60, 5], [1110, 113, 64, 5]]) bank(x, y, l, h, lo);
    return b.layer(0.03, null, 1.1);
  }
  /* the sun is so bright that its light spills over the arches in front of it, in broad soft rays (they scroll, the sun does not; only what is darker than the light is changed) */
  function haze() {
    const X = 240, W_ = 580, y0 = 100, b = new Board(W_, y0, 228);
    for (let y = y0; y < 228; y++) for (let x = 0; x < W_; x++) {
      const dx = x + 0.5 - X, dy = y + 0.5 - SUNY, d = Math.hypot(dx, dy); if (d > 330 || (dy < 4 && d > 175)) continue; let k = d < 175 ? 0.54 * Math.pow(1 - d / 175, 1.7) * step01(y0, 126, y) : 0;
      if (dy > 4) { const a = Math.atan2(dy, dx); k += step01(0.42, 0.68, n2(a * 5.2 + 3, 1, 91) * 0.65 + n2(a * 13, 2, 92) * 0.35) * Math.min(1, (dy - 4) / 20) * 0.2 * (1 - d / 330); }
      if (k > 0.012) b.d[(y - y0) * W_ + x] = ((Math.round(Math.floor(k * 40 + bay(x, y) * 0.9) * 6.375) << 24) | (100 << 16) | (Math.round(178 - d * 0.12) << 8) | 255) >>> 0;
    }
    const cv = b.cv(); return { cv: mkCanvas(1, 1), y0, P, f: 0, drift: 0, props: [{ x: 20, y: y0, draw: (c, x, y) => { c.globalCompositeOperation = 'lighten'; c.drawImage(cv, SUNX - X, y); c.globalCompositeOperation = 'source-over'; } }] };
  }

  /* ---------- the town's castle behind the arena, in the haze: a wooded hill, the two round towers of the square, the keep, the wall ---------- */
  function castle() {
    const b = new Board(P, 84, 200), C = fine(['#5f4a72', '#7d5c7a', '#a0727d', '#c98d7d', '#ecb086', '#fbd09a'], 9), RF = fine(['#47416c', '#5f517a', '#7f6482', '#ab7e82', '#dba284'], 8), HL = fine(['#7a5676', '#94657a', '#b0767c', '#cf8c7c'], 6);
    const put = (x, y, S, l) => b.set(wrap(x), y, S[clamp(Math.floor(l * (S.length - 1) + bay(x & 3, y & 3)), 0, S.length - 1)]), brick = (x, y) => (h2(Math.floor((x + ((y >> 2) & 1) * 3) / 6), y >> 2, 3) - 0.5) * 0.1;
    const wall = (x0, x1, top, l) => { for (let x = x0; x < x1; x++) for (let y = top - (((x - x0) % 5) < 3 ? 3 : 0); y < 200; y++) put(x, y, C, l - (y === top + 2 ? 0.14 : 0) + brick(x, y) + (y > top + 26 ? 0.06 : 0)); };
    const tower = (x, w, top, roof, win) => {
      for (let dx = -w; dx < w; dx++) { const n = (dx + 0.5) / w, l = 0.5 - n * 0.42 - n * n * 0.1; for (let y = top; y < 200; y++) put(x + dx, y, C, l + (y < top + 2 ? 0.16 : y < top + 4 ? -0.16 : 0) + brick(x + dx, y)); }
      for (let y = top - roof; y < top + 1; y++) { const hw = (y - top + roof) / roof * (w + 2.5) + 0.3; for (let X = Math.round(x - hw); X < x + hw; X++) put(X, y, RF, 0.52 - (X + 0.5 - x) / (w + 2.5) * 0.5 - (y > top - 2 ? 0.2 : 0) + ((y - top) % 4 === 0 ? -0.08 : 0)); }
      for (let k = 0; k < 6; k++) b.set(x, top - roof - 1 - k, C[1]);
      for (const q of win || []) { b.set(x + q[0], top + q[1], pack('#ffe6a0')); b.set(x + q[0], top + q[1] + 1, pack('#ffc868')); }
    };
    for (let x = -40; x < 760; x++) { const y0 = Math.round(176 - 17 * Math.exp(-Math.pow((x - 396) / 120, 2)) - 5 * Math.sin(x * 0.021 + 1) - 3 * Math.sin(x * 0.057) - 2.4 * n2(x / 5, 1, 12)); for (let y = y0; y < 200; y++) put(x, y, HL, 0.34 + (y - y0) / 34 + (n2(x / 3, y / 2.4, 13) - 0.5) * 0.5 + (y === y0 ? 0.24 : 0)); }
    wall(300, 486, 158, 0.42); tower(326, 6, 150, 15); tower(470, 7, 146, 17, [[1, 10]]); tower(488, 5, 154, 12); wall(368, 424, 134, 0.5); tower(396, 10, 124, 24, [[-3, 8], [2, 16]]); tower(366, 8, 138, 20, [[1, 9]]); tower(428, 9, 132, 22, [[-2, 9], [3, 18]]);
    const bird = (k) => (c, x, y) => {            // swallows round the towers
      const a = T * (0.22 + k * 0.013) + k * 1.3, X = Math.round(x + Math.cos(a) * (46 + k * 6)), Y = Math.round(y - 6 + Math.sin(a * 2 + k) * 9 + k * 2), up = Math.sin(T * 9 + k * 2) > -0.2 && Math.sin(T * 0.9 + k) < 0.6 ? 1 : 0;
      c.fillStyle = '#4b3658'; c.fillRect(X, Y, 1, 1); for (const s of [-1, 1]) { c.fillRect(X + s, Y - up, 1, 1); c.fillRect(X + s * 2, Y - (up || -1), 1, 1); }
    };
    return b.layer(0.08, [0, 1, 2, 3, 4, 5].map((k) => ({ x: 322 + k * 9, y: 104, draw: bird(k) })));
  }
