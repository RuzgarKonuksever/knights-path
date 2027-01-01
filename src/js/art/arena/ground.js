/* art/arena/ground.js: cobbles, worn paths, the round place in the middle, grass (part of ArenaArt) */

  /* ---------- the ground: cobbles, worn paths, a round plaza of set stones, grass at the edges ---------- */
  const WAYS = [[500, 170, 500, 352, 46], [500, 352, 500, 590, 42], [500, 352, 120, 330, 31], [120, 330, -20, 312, 29], [500, 352, 860, 334, 31], [860, 334, 912, 280, 26]];
  function wornAt(x, y) { let m = 0; for (const w of WAYS) m = Math.max(m, 1.25 - segDist(x, y, w[0], w[1], w[2], w[3]) / w[4]); return m; }
  const MEADOW = [];                              // round grass patches (under the trees): [x, y, r]
  function grassAt(x, y) {
    const gate = Math.abs(x - 500);
    let g = Math.max((40 - x) / 40, (x - 960) / 40, gate > 100 ? (208 - y) / 18 : -1, gate > 74 ? (y - 516) / 26 : -1);
    for (const m of MEADOW) g = Math.max(g, 1 - Math.hypot(x - m[0], (y - m[1]) / FLAT) / m[2]);
    return g;
  }
  function paintGround(c, r) {
    const nA = noise2(5, 46), nB = noise2(9, 15), three = (col) => [col, mix(col, '#f2d8a4', 0.24), mix(col, '#2c1e18', 0.26)];
    const COB = ['#665643', '#74624c', '#816d55', '#8d785d', '#998367'].map(three), WORN = ['#8d7859', '#998465', '#a58f6e', '#b09a78'].map(three), GR = ['#5a5a33', '#6b6c3c', '#7c7b45', '#8f8c50'];
    rect(0, FOOT - 20, AW, AH, '#514335');
    for (let y = FOOT - 12; y < AH;) {
      const far = clamp((y - FOOT) / (AH - FOOT), 0, 1), h = Math.round(4 + far * 2.6 + r() * 0.8);
      for (let x = -Math.floor(r() * 8); x < AW;) {
        const w = Math.round(h * (1.15 + r() * 0.85)), mx = x + w / 2, my = y + h / 2, n = nA(mx, my), wa = wornAt(mx, my) + (nB(mx, my) - 0.5) * 0.7;
        if (grassAt(mx, my) + (nB(mx, my) - 0.5) * 0.85 > 0.34) {
          for (let k = 0; k < w + 1; k += 2) { const gy = y + ((r() * h) | 0), i = clamp(Math.floor(n * 2 + r() * 2.4), 0, 3); rect(x + k, y, 2, h + 1, GR[clamp(i - 1, 0, 2)]); if (r() < 0.55) rect(x + k, gy - 2, 1, 3, GR[i]); }
          x += w + 1; continue;
        }
        const worn = wa > 0.42, set = worn ? WORN : COB, s = set[clamp(Math.floor((0.5 + (n - 0.5) * 0.9 + (r() - 0.5) * 0.62) * set.length), 0, set.length - 1)];
        if (worn) rect(x - 1, y - 1, w + 2, h + 2, wa > 0.7 ? '#86724f' : '#6e5d44');       // dust fills the gaps where everybody walks
        rect(x + 1, y, w - 2, h, s[0]); rect(x, y + 1, w, h - 2, s[0]); rect(x + 1, y, w - 2, 1, s[1]); if (!worn || r() < 0.4) rect(x + 1, y + h - 1, w - 2, 1, s[2]);
        x += w + 1;
      }
      y += h + 1;
    }
    /* the plaza around the statue: rings of set stones and a star of light ones */
    oval(SX, SY, 181, 181 * FLAT, '#54463a');
    for (let R = 50, i = 0; R < 178; i++) {
      const th = i % 5 === 4 ? 6 : 10 + (i % 2), R1 = R + th, n = Math.max(12, Math.round((R2 * (R + th / 2)) / (i % 5 === 4 ? 11 : 13))), off = r();
      for (let k = 0; k < n; k++) {
        const a0 = ((k + off) / n) * R2 + 0.7 / R, a1 = ((k + 1 + off) / n) * R2 - 0.7 / R, am = (a0 + a1) / 2, ray = Math.abs(((am + Math.PI / 8) % (Math.PI / 4)) - Math.PI / 8) * R < 7.5;
        const l = clamp(0.5 + (nA(SX + Math.cos(am) * R, SY + Math.sin(am) * R) - 0.5) * 0.7 + (r() - 0.5) * 0.6, 0, 0.99);
        const col = i % 5 === 4 ? ['#6b4a3a', '#7a5542', '#87604a'][Math.floor(l * 3)] : ray ? ['#ad9870', '#b9a57d', '#c4b189'][Math.floor(l * 3)] : ['#87735a', '#927e62', '#9d896c', '#a89476'][Math.floor(l * 4)];
        const P = (R_, a) => [SX + Math.cos(a) * R_, SY + Math.sin(a) * R_ * FLAT];
        poly([...P(R + 0.6, a0), ...P(R + 0.6, a1), ...P(R1 - 0.6, a1), ...P(R1 - 0.6, a0)], col);
        const up = Math.sin(am) < 0 ? R1 - 1.4 : R + 1.4, h0 = P(up, a0), h1 = P(up, a1); if (Math.abs(h1[0] - h0[0]) > 4) line(h0[0], h0[1], h1[0], h1[1], mix(col, '#f2d8a4', 0.2));
      }
      R = R1;
    }
    for (let k = 0; k < 2; k++) for (let a = 0; a < 700; a++) { const an = (a / 700) * R2; if (bay(a & 3, k * 2) < 0.8) dot(SX + Math.cos(an) * (180 + k), SY + Math.sin(an) * (180 + k) * FLAT, k ? '#6a5a46' : '#c0ab80'); }
    /* wheel ruts from the gate, wisps of dust, fallen leaves, straw, tufts between the stones */
    for (const rx of [-19, 19]) for (const [ya, yb] of [[FOOT, SY - 112], [SY + 108, AH]]) for (let y = ya; y < yb; y++) { const x = SX + rx + Math.sin(y * 0.05) * 1.6; if (nB(x * 3, y) > 0.3) { dot(x, y, 'rgba(70,52,36,0.42)'); dot(x + 1, y, 'rgba(70,52,36,0.24)'); dot(x - 1, y, 'rgba(232,206,150,0.22)'); } }
    for (let i = 0; i < 260; i++) { const x = r() * AW, y = FOOT + r() * (AH - FOOT); if (wornAt(x, y) > 0.55) rect(x, y, 2 + r() * 5, 1, 'rgba(214,186,132,0.30)'); }
    for (let i = 0; i < 430; i++) { const x = r() * AW, y = FOOT + 4 + r() * (AH - FOOT - 8), g = grassAt(x, y); if (g > -0.5 && r() < 0.6 + g) { const col = GR[(r() * 4) | 0]; dot(x, y, col); rect(x + 1, y - 2, 1, 3, col); dot(x + 2, y - 1, GR[0]); } }
    for (let i = 0; i < 150; i++) { const x = r() * AW, y = FOOT + 8 + r() * (AH - FOOT - 12), col = ['#a8713a', '#8a4f2c', '#b98f45', '#7f5a30'][(r() * 4) | 0], near = MEADOW.some((m) => Math.hypot(x - m[0], y - m[1]) < m[2] * 1.7); if (near || r() < 0.3) { dot(x, y, col); dot(x + 1, y + (r() < 0.5 ? 1 : 0), col); } }
  }
  function flowers(x, y, w, h, n, r) { for (let i = 0; i < n; i++) { const fx = x + r() * w, fy = y + r() * h; dot(fx, fy + 1, '#4d5530'); dot(fx, fy, ['#d8b04e', '#c4584a', '#e4dcc4', '#a879a6'][(r() * 4) | 0]); } }
