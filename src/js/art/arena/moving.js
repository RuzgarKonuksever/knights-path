/* art/arena/moving.js: flags, flames, smoke, awnings, light (part of ArenaArt) */

  /* ---------- everything that moves: painted as short loops, so that a frame only copies pictures ---------- */
  const loop = (n, w, h, x, y, paint) => Array.from({ length: n }, (_, i) => { const cv = mkCanvas(w, h); spr(cv.getContext('2d'), x, y, 1); paint((i / n) * R2, i); return cv; });
  const Lv = {};
  function buildLive() {
    Lv.banner = loop(10, 30, 62, 15, 4, (p) => {  // a long red banner with a gold cross; the lower end swings
      rect(-13, -2, 26, 2, WOOD[1]); rect(-13, -2, 26, 1, WOOD[3]); dot(-14, -2, '#d4b05a'); dot(13, -2, '#d4b05a');
      for (let x = -10; x < 10; x++) { const w = Math.sin(p + x * 0.24), n = 46 + Math.round(w * 1.2) - Math.abs(Math.abs(x + 0.5) - 5) * 0.9 | 0, l = w * 0.3 + (x < -6 ? 0.2 : x > 6 ? -0.25 : 0), edge = x < -8 || x > 7; for (let y = 0; y < n; y++) { const g = Math.min(1, y / 30), k = l * g; const gold = edge || (y > 9 && y < 33 && Math.abs(x + 0.5) < 1.6) || (y > 15 && y < 19 && Math.abs(x + 0.5) < 6) || y > n - 3; dot(x + Math.round(Math.sin(p - y * 0.09) * g * 1.4), y, gold ? (k > 0.12 ? '#dcb966' : k < -0.14 ? '#9a7434' : '#bf974a') : k > 0.12 ? '#a84a3c' : k < -0.14 ? '#642420' : '#86352d'); } }
    });
    Lv.flag = loop(8, 34, 18, 2, 5, (p) => { for (let x = 0; x < 28; x++) { const o = Math.round(Math.sin(p - x * 0.34) * 2 * (x / 28)), w = Math.cos(p - x * 0.34), h = Math.max(1, Math.round((1 - x / 29) * 9)); rect(x, o - 1 + ((9 - h) >> 1), 1, h, w > 0.35 ? '#b3513f' : w < -0.4 ? '#6a2722' : '#8d382f'); if (h > 4) rect(x, o - 1 + ((9 - h) >> 1) + (h >> 1), 1, 1, '#d4b05a'); } });
    for (const t of things) if (t.val) t.live = loop(12, t.val.w + 4, 14, 2, 1, (p) => { const V = t.val, sw = V.w / V.n; for (let i = 0; i < V.n; i++) { const a = Math.round(i * sw), z = Math.round((i + 1) * sw), h = 7 + Math.round(Math.sin(p - i * 0.75) * 1.5 + Math.sin(p * 2 + i) * 0.5), C = i % 2 ? V.cols : CREAM; rect(a, 0, z - a, h, C[2]); rect(a, 0, z - a, 1, C[1]); rect(a + 1, h, z - a - 2, 1, C[1]); rect(a + 3, h + 1, z - a - 6, 1, C[1]); rect(z - 1, 0, 1, h, C[0]); } });
    Lv.plate = loop(24, 34, 29, 7, 7, (p, i) => {  // the light in the metal: a gleam runs across it, then a spark at one corner and at the other
      rect(0, 0, 20, 15, '#6e4a14'); rect(0, 0, 20, 1, '#b98232'); rect(0, 0, 1, 15, '#a06e28'); poly([6, 3, 14, 3, 14, 8, 10, 13, 6, 8], '#8c6d2c');
      for (let j = 0; j < 15; j++) for (let q = 0; q < 5; q++) { const x = Math.round(i * 3.4 - 3 - j * 0.6) + q; if (x >= 0 && x < 20) dot(x, j, q === 2 ? '#fff4cc' : q % 2 ? '#dcae58' : '#a07632'); }
      for (const [at, x, y] of [[9, 18, 1], [16, 1, 13]]) { const n = [1, 2, 4, 3, 2, 1][i - at]; if (n) { rect(x - n, y, n * 2 + 1, 1, '#ffd978'); rect(x, y - n, 1, n * 2 + 1, '#ffd978'); rect(x - (n >> 1), y, (n >> 1) * 2 + 1, 1, '#ffffff'); rect(x, y - (n >> 1), 1, (n >> 1) * 2 + 1, '#ffffff'); } }
    });
    Lv.gilt = loop(1, 20, 15, 0, 0, () => { rect(0, 0, 20, 15, '#ffc848'); rect(0, 0, 20, 1, '#fff4c6'); rect(0, 0, 1, 15, '#ffe9a2'); rect(0, 14, 20, 1, '#e39c2e'); rect(19, 1, 1, 14, '#eeac38'); poly([6, 3, 14, 3, 14, 8, 10, 13, 6, 8], '#fffae6'); rect(10, 3, 1, 9, '#ffd566'); rect(6, 6, 8, 1, '#ffd566'); })[0];   // the same plate, freshly polished
    Lv.puff = [2, 3, 4, 5, 6, 7].map((q) => { const cv = mkCanvas(16, 16); spr(cv.getContext('2d'), 8, 8, 1); disc(0, 0, q, '#d8cbb8'); disc(-0.6, -0.8, q * 0.6, '#efe4d0'); return cv; });
    /* birds: flying (seen from above and from the side at once), and a pigeon on the ground */
    Lv.bird = loop(4, 17, 13, 8, 6, (p, i) => { const u = [-4, -1, 3, 0][i]; poly([-1, 0, -7, u, -5, u + 2, 0, 2], '#5a565e'); poly([1, 0, 7, u, 5, u + 2, 0, 2], '#3f3b45'); rect(-1, -1, 2, 5, '#6d6870'); dot(-1, -2, '#77727a'); });
    Lv.dove = loop(3, 13, 12, 6, 10, (p, i) => { oval(0, -4, 4, 2.6, '#7b7780'); poly([-3, -4, -7, -3, -3, -2], '#514d58'); oval(-0.5, -4.4, 2.6, 1.5, '#96929a'); if (i === 1) { rect(3, -3, 2, 2, '#5d6a66'); dot(5, -1, '#c9a24e'); } else { rect(2, -7, 2, 3, '#5d6a66'); dot(4, -6, '#c9a24e'); dot(3, -7, '#1b1614'); } rect(-1, -1, 1, 1, '#a8544a'); rect(1 + (i === 2 ? 1 : 0), -1, 1, 1, '#a8544a'); });
    const glow = (R, col) => { const cv = mkCanvas(R * 2, R * 2), c = cv.getContext('2d'), g = c.createRadialGradient(R, R, 0, R, R, R); g.addColorStop(0, rgba(col, 0.75)); g.addColorStop(0.3, rgba(col, 0.32)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(0, 0, R * 2, R * 2); return cv; };
    Lv.glow = glow(64, '#ffa84e'); Lv.gold = glow(48, '#ffd25c'); Lv.blade = {}; for (const w of SWORDS) if (w.glow) Lv.blade[w.id] = glow(24, w.glow);
    Lv.cast = mkCanvas(74, 20); spr(Lv.cast.getContext('2d'), 12, 9, 1); poly([0, -4, 14, -4, 40, -1, 50, 1, 50, 7, 38, 7, 12, 4, 0, 4], '#26162f'); oval(0, 0, 9, 4.4, '#26162f'); oval(52, 4, 6, 3.6, '#26162f');
  }
  /* the castle wall's flags, banners and torches; ox, oy: from the world to the buffer */
  function drawWall(b, ox, oy) {
    const n = T * 1.05;
    for (const f of flags) { const a = Lv.flag; b.drawImage(a[Math.floor(n * 9 + f.x) % a.length], f.x + ox - 2, f.y + oy - 5); }
    for (const f of banners) { const a = Lv.banner; b.drawImage(a[Math.floor(n * 5 + f.x * 0.07) % a.length], f.x + ox - 15, f.y + oy - 4); }
    for (const t of torches) flame(b, t.x + ox, t.y + oy);
  }
  function flame(b, x, y) {
    spr(b, x, y, 1); const f = Math.floor(T * 11 + x * 0.37), h = 5 + ((hash(f) * 3) | 0), sw = hash(f + 1) < 0.33 ? -1 : hash(f + 1) > 0.66 ? 1 : 0;
    rect(-2, -h + 2, 5, h, '#c4602a'); rect(-1, -h, 3, h + 1, '#e88c38'); dot(sw, -h - 1, '#e88c38'); dot(sw, -h - 2, '#c4602a'); rect(0, -h + 2, 1, h - 2, '#ffd07a'); rect(0, -2, 1, 2, '#fff0c0');
    for (let i = 0; i < 2; i++) { const a = (T * 0.8 + i * 0.5 + x * 0.013) % 1; if (a < 0.75) dot(Math.round(Math.sin(a * 9 + i) * 3), -7 - Math.round(a * 20), a < 0.4 ? '#ffb45a' : '#a85a30'); }
  }
  /* light that really falls on people and stones: a glow around every flame and a flat pool on the ground below */
  function drawLight(b, ox, oy, vw, vh) {
    b.globalCompositeOperation = 'lighter';
    const put = (x, y, r, k, flat) => { const X = x + ox, Y = y + oy; if (X < -r || X > vw + r || Y < -r || Y > vh + r) return; b.globalAlpha = k * (0.86 + 0.14 * Math.sin(T * 7 + x) * Math.sin(T * 3.1 + y)); b.drawImage(Lv.glow, X - r, Y - r * (flat || 1), r * 2, r * 2 * (flat || 1)); };
    for (const t of torches) { put(t.x, t.y - 4, 46, 0.62); put(t.x, FOOT + 10, 60, 0.26, FLAT); }
    for (const t of things) if (t.lamp) { const k = t.lamp[3] || 1; put(t.lamp[0], t.lamp[1], 30 * k, 0.66 * k); put(t.lamp[0], t.lamp[2], 62 * k, 0.34 * k, FLAT); }
    for (const t of things) if (t.shine) { const X = t.shine[0] + ox, Y = t.shine[1] + oy; b.globalAlpha = (0.15 + 0.09 * Math.sin(T * 1.5)) * t.a; b.drawImage(Lv.gold, X - 46, Y - 42, 92, 84); }   // a quiet warm shine on the gift board
    if (plate > 0.004) {                          // the statue's plate: the metal first, then its light; the wide light only comes when it really shines
      const k = plate, s = Math.max(0, (k - 0.3) / 0.7), X = SX + ox, Y = SY - 21 + oy, w = 0.9 + 0.1 * Math.sin(T * 2.6), lit = (pic, y, R, f, a) => { b.globalAlpha = Math.min(1, a * w); b.drawImage(pic, X - R, y - R * f, R * 2, R * 2 * f); };
      lit(Lv.gold, Y, 22 + k * 20, 1, Math.min(0.32, k * 1.2) + k * 0.3);
      if (s) { lit(Lv.glow, Y + 6, 88, 1, s * 0.62); lit(Lv.glow, Y + 46, 124, 0.5, s * 0.8); b.globalCompositeOperation = 'source-over'; b.globalAlpha = s; b.drawImage(Lv.gilt, X - 11, Y - 8); b.globalCompositeOperation = 'lighter'; }
      b.globalAlpha = Math.min(1, k * 2.6) * (1 - s * 0.6); b.drawImage(Lv.plate[Math.floor(T * 9) % 24], X - 18, Y - 15);
    }
    b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
  }
  function drawSmokes(b, ox, oy) {
    for (const s of smokes) for (let i = 0; i < 7; i++) { const a = (T * 0.13 + i / 7) % 1; b.globalAlpha = (1 - a) * Math.min(1, a * 6) * 0.42; b.drawImage(Lv.puff[Math.min(5, (a * 6.5) | 0)], Math.round(s.x + ox - 8 + a * 26 + Math.sin(a * 7 + i) * 3), Math.round(s.y + oy - 8 - a * 46)); }
    b.globalAlpha = 1;
  }
