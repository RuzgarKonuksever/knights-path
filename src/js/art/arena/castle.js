/* art/arena/castle.js: the castle wall, its towers and the gate (part of ArenaArt) */

  /* ---------- the castle along the top: hazy inner keep, wall-walk seen from above, wall, two round towers and the gate ---------- */
  function courses(x0, y0, x1, y1, hh, l0, r) {   // stone courses with light on their upper edges
    rect(x0, y0, x1 - x0, y1 - y0, STONE[1]);
    for (let y = y0, row = 0; y < y1; y += hh, row++) for (let x = x0 - (row % 2 ? hh : 2) - ((r() * 5) | 0); x < x1;) {
      const w = hh + 3 + ((r() * hh) | 0), a = Math.max(x0, x + 1), b = Math.min(x1, x + w), h = Math.min(hh, y1 - y) - 1, l = l0 + (r() - 0.5) * 0.34;
      if (b > a && h > 0) { const i = clamp(Math.round(l * 5), 1, 4); rect(a, y, b - a, h, STONE[i]); rect(a, y, b - a, 1, STONE[i + 1]); if (r() < 0.16) dot(a + r() * (b - a), y + 2 + r() * (h - 2), STONE[i - 1]); }
      x += w;
    }
  }
  function drum(x, R, top, base) {                // a round tower; top / base: the middle of its rim and of its foot
    for (let dx = -R; dx < R; dx++) {
      const n = (dx + 0.5) / R, a = Math.asin(n), drop = Math.cos(a) * R * 0.44, u = a * R + 300, lit = 0.2 + 0.72 * Math.max(0, Math.cos(a + 0.75));
      for (let y = Math.round(top + drop); y < base + drop; y++) {
        const v = y - drop + 800, row = Math.floor(v / 8), q = u + (row % 2) * 6.5, i = Math.floor(q / 13), gap = v - row * 8 < 1 || q - i * 13 < 1;
        dot(x + dx, y, tone(STONE, gap ? lit * 0.62 : lit + (hash(row * 37 + i) - 0.5) * 0.17 + (v - row * 8 < 2 ? 0.07 : 0) - (y > base + drop - 9 ? 0.09 : 0), x + dx, y));
      }
    }
  }
  function cone(x, apex, eave, RX, cols, rows) {  // a pointed slate roof, looked at from above
    const RY = RX * 0.44, E = eave - apex;
    for (let y = apex; y < eave + RY + 1; y++) for (let dx = -RX; dx < RX; dx++) {
      const X = dx + 0.5, Y = y + 0.5 - apex, A = (X * X) / (RX * RX) + (Y * Y) / (RY * RY), B = (Y * E) / (RY * RY), D = B * B - A * ((E * E) / (RY * RY) - 1); if (D < 0) continue;
      const g = (B + Math.sqrt(D)) / A; if (g < 1 || !(g > 0)) continue;
      const a = Math.atan2((X * g) / RX, (Y * g - E) / RY), f = (1 / g) * rows, row = Math.floor(f), k = 6 + row * 2, q = (a / R2) * k * 2 + (row % 2) * 0.5 + 40, i = Math.floor(q);
      dot(x + dx, y, tone(cols, 0.12 + 0.8 * Math.max(0, Math.cos(a + 0.85)) + (hash(row * 71 + i) - 0.5) * 0.2 - (f - row > 0.76 ? 0.2 : 0) - (q - i < 0.1 ? 0.12 : 0), x + dx, y));
    }
  }
  function merlons(x0, x1, y, r) {                // the battlement at the front edge of the wall-walk
    for (let x = x0; x < x1; x += 19) { const w = Math.min(12, x1 - x); rect(x, y - 6, w, 6, STONE[5]); rect(x, y - 6, 2, 6, '#dccba4'); rect(x, y, w, 9, STONE[3]); rect(x, y, w, 1, STONE[4]); rect(x + w - 2, y, 2, 9, STONE[2]); if (r() < 0.5) rect(x + 2, y + 4, 4, 1, STONE[2]); rect(x + w, y - 5, 6, 8, 'rgba(40,25,46,0.28)'); }
  }
  function ivy(x, y, w, h, r) {                   // stems that climb the wall, thick below and thin at the tips
    for (let s = 0; s < w / 4.5; s++) {
      let px = x + (r() + r() - 1) * w * 0.55, a = 0; const top = h * (0.25 + r() * 0.75) * (1 - Math.abs(px - x) / w);
      for (let k = 0; k < top; k += 1.6) {
        a = a * 0.86 + (r() - 0.5) * 1.1; px += a; const q = 1 - k / top, n = 1 + ((r() * 4 * q) | 0); dot(px, y - k, '#3a3322');
        for (let i = 0; i < n; i++) { const lx = px + (r() - 0.5) * (4 + 9 * q), ly = y - k + (r() - 0.5) * 5, t = r() - (lx - px) * 0.03; rect(lx, ly, 2, 2, t < 0.3 ? '#333c22' : t < 0.62 ? '#48552d' : t < 0.88 ? '#626d39' : '#86854a'); if (t > 0.5) dot(lx, ly, t > 0.85 ? '#a39c58' : '#7a7d45'); }
      }
    }
  }
  function paintCastle(c, r) {
    /* behind the wall: tree tops, the halls and the keep, faded by the evening haze */
    rect(0, 0, AW, 60, '#5b5a42');
    for (let i = 0; i < 95; i++) { const x = r() * AW, y = 8 + r() * 46, R = 8 + r() * 11; disc(x, y + 3, R, '#434a30'); disc(x - 1, y, R * 0.86, '#57603a'); disc(x - R * 0.3, y - R * 0.35, R * 0.45, '#717645'); }
    for (const hx of [150, 652]) {                // two great halls with hipped slate roofs
      const w = 198, y1 = 50, y0 = 6, m = 40;
      for (let y = y0; y < y1; y++) { const t = (y1 - y) / (y1 - y0), a = Math.round(hx + t * m), b = Math.round(hx + w - t * m), row = Math.floor((y - y0) / 5), v = (y - y0) % 5; for (let x = Math.round(hx + t * m * 0.4 - 6); x < hx + w - t * m * 0.4 + 6; x++) { const face = x < a ? 0.82 : x > b ? 0.22 : 0.56, q = x + (row % 2) * 4, i = Math.floor(q / 8); let k = Math.round(face * 4 + (hash(row * 91 + i) - 0.5) * 1.3); if (v === 4) k -= 1; if (v === 0 && q - i * 8 > 1) k += 0; if (q - i * 8 === 0) k -= 1; dot(x, y, SLATE[clamp(k, 0, 4)]); } line(a, y, a, y, SLATE[4]); }
      rect(hx + m - 5, y0 - 2, w - m * 2 + 10, 3, SLATE[4]); for (const dx of [58, 99, 140]) { rect(hx + dx - 6, 26, 12, 12, STONE[3]); rect(hx + dx - 3, 29, 6, 9, '#d99f4c'); rect(hx + dx, 29, 1, 9, '#5a4330'); poly([hx + dx - 9, 27, hx + dx, 17, hx + dx + 9, 27], SLATE[1]); line(hx + dx - 9, 26, hx + dx, 17, SLATE[4]); }
    }
    courses(352, 0, 648, 62, 7, 0.6, r);
    for (const wx of [376, 408, 440, 560, 592, 624]) { rect(wx - 6, 12, 12, 24, STONE[4]); rect(wx - 4, 16, 8, 19, '#3a2a1e'); rect(wx - 3, 14, 6, 2, '#3a2a1e'); rect(wx - 3, 17, 6, 17, '#d99f4c'); rect(wx - 3, 17, 3, 9, '#f0c878'); rect(wx, 15, 1, 20, '#5a4330'); rect(wx - 4, 25, 8, 1, '#5a4330'); }
    rect(0, 0, AW, 58, 'rgba(226,178,124,0.26)');
    /* the wall-walk from above, with both battlements */
    rect(0, 50, AW, 34, STONE[3]);
    for (let x = 5; x < AW; x += 19) { rect(x, 48, 12, 4, STONE[4]); rect(x, 52, 12, 5, STONE[2]); }
    for (let y = 57; y < 82; y += 6) for (let x = -((r() * 12) | 0); x < AW;) { const w = 12 + ((r() * 10) | 0); rect(x + 1, y, w - 1, 5, STONE[3 + (r() < 0.45 ? 1 : 0)]); rect(x + 1, y + 5, w - 1, 1, STONE[2]); x += w; }
    rect(0, 57, AW, 3, 'rgba(40,25,46,0.24)');
    /* the wall */
    courses(0, 84, AW, 176, 8, 0.58, r);
    rect(0, 90, AW, 3, STONE[4]); rect(0, 93, AW, 2, 'rgba(40,25,46,0.34)');
    courses(0, 176, AW, FOOT + 2, 8, 0.5, r); rect(0, 174, AW, 2, STONE[5]); rect(0, FOOT + 1, AW, 2, '#3f342b');
    merlons(-6, AW, 76, r);
    for (let x = 0; x < AW; x++) for (let k = 0; k < 26; k++) if (bay(x, FOOT - k) < (26 - k) / 46) dot(x, FOOT - k, 'rgba(40,25,46,0.34)');
    for (const x of [212, 316, 684, 788]) { rect(x - 3, 118, 7, 26, STONE[4]); rect(x - 2, 119, 5, 24, STONE[2]); rect(x, 121, 2, 20, '#1b1614'); rect(x - 1, 129, 4, 2, '#1b1614'); }   // arrow slits
    ivy(150, 190, 74, 92, r); ivy(860, 190, 92, 104, r); ivy(404, 192, 26, 58, r); ivy(700, 190, 36, 40, r);
    /* the gate: an arch between the towers, the road running out under it, the portcullis pulled up */
    courses(462, 66, 538, 196, 8, 0.56, r); rect(462, 63, 76, 3, STONE[5]); for (let x = 464; x < 536; x += 15) { rect(x, 54, 10, 5, STONE[5]); rect(x, 59, 10, 8, STONE[3]); rect(x, 59, 10, 1, STONE[4]); }
    for (let k = 0; k < 17; k++) { const a = Math.PI + (k / 16) * Math.PI, x0 = SX + Math.cos(a) * 27, y0 = 134 + Math.sin(a) * 27, x1 = SX + Math.cos(a) * 35, y1 = 134 + Math.sin(a) * 35; line(x0, y0, x1, y1, k % 2 ? STONE[4] : STONE[5], 5); }
    for (let y = 134; y < 196; y += 9) for (const s of [-1, 1]) { rect(SX + (s < 0 ? -36 : 28), y, 8, 8, y % 2 ? STONE[4] : STONE[5]); }
    for (let y = 106; y < 200; y++) { const hw = y < 134 ? Math.sqrt(Math.max(0, 28 * 28 - (134 - y) * (134 - y))) : 28; rect(SX - hw, y, hw * 2, 1, '#231b17'); }
    poly([472, 200, 528, 200, 512, 170, 488, 170], '#6a583f'); poly([482, 200, 518, 200, 508, 170, 492, 170], '#8a7350');
    for (let y = 172; y < 200; y += 4) rect(488 - (y - 170) * 0.5, y, 24 + (y - 170), 1, 'rgba(40,28,24,0.35)');
    for (let y = 134; y < 171; y++) { const hw = y < 146 ? Math.sqrt(Math.max(0, 144 - (146 - y) * (146 - y))) : 12; rect(SX - hw, y, hw * 2, 1, y < 152 ? '#f0cd8c' : y < 160 ? '#b9a45f' : '#c9a76c'); }   // the bright way out
    poly([472, 134, 488, 146, 488, 170, 472, 200], '#3a2f27'); poly([528, 134, 512, 146, 512, 170, 528, 200], '#2b231e');
    for (let y = 104; y < 128; y++) { const hw = Math.sqrt(Math.max(0, 28 * 28 - (134 - y) * (134 - y))); for (let x = -24; x <= 24; x += 8) if (Math.abs(x) < hw - 1) rect(SX + x - 1, y, 2, 1, y > 124 ? IRON[2] : IRON[1]); if (y % 8 === 0) rect(SX - hw + 1, y, hw * 2 - 2, 2, IRON[1]); }
    for (let x = -24; x <= 24; x += 8) { rect(SX + x - 1, 128, 2, 2, IRON[2]); dot(SX + x, 130, '#8a7f78'); }
    poly([490, 76, 510, 76, 510, 88, 500, 99, 490, 88], '#241812'); poly([492, 78, 508, 78, 508, 87, 500, 96, 492, 87], '#8a3b33'); poly([500, 78, 508, 78, 508, 87, 500, 96], '#6c2b26'); rect(499, 78, 2, 17, '#d4b05a'); rect(492, 83, 16, 2, '#d4b05a');
    for (const x of [434, 566]) {
      poly([x + 30, 186, x + 52, 194, x + 46, 204, x + 8, 206], SHADE);
      drum(x, 33, 74, 182); for (let k = 0; k < 40; k++) { const a = r() * 3.14; dot(x + Math.cos(a) * 33, 183 + Math.sin(a) * 14.5, r() < 0.5 ? '#5a5a33' : '#7c7b45'); }
      for (let dx = -33; dx < 33; dx++) { const d = Math.sqrt(1 - Math.pow((dx + 0.5) / 33, 2)) * 14.5; rect(x + dx, 78 + d, 1, 7, 'rgba(34,20,36,0.42)'); }
      rect(x - 2, 104 + 13, 5, 17, STONE[4]); rect(x - 1, 105 + 13, 3, 15, '#201915'); rect(x, 105 + 15, 1, 11, '#d99f4c');
      cone(x, 14, 74, 40, SLATE, 9); rect(x, 2, 1, 14, WOOD[1]); disc(x + 0.5, 14, 1.8, '#d4b05a');
      flags.push({ x: x + 1, y: 3 });
    }
    for (const x of [262, 366, 634, 738]) banners.push({ x, y: 97 });
    for (const [x, y] of [[434, 158], [566, 158], [314 - 104 + 30, 150], [690 + 74, 150]]) torches.push({ x, y });
    for (const t of torches) { rect(t.x - 1, t.y + 2, 3, 2, IRON[0]); rect(t.x, t.y + 4, 1, 5, IRON[0]); }
  }
