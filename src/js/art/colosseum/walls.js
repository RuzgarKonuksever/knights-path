/* art/colosseum/walls.js: the upper ring with its arches, the front rows, the gate and the sand (part of Stands) */

  /* ---------- the upper ring: small rows, and above them the arches with the evening behind. Right of the middle a piece of it is missing ---------- */
  function upper() {
    const b = new Board(P, 60, 214), W = ring(BX, R + 150), SP = 22, G0 = 92, G1 = 214, rows = [], Y = [177], CR = []; for (let k = 0; k < 14; k++) { rows.push(ring(BX, R + 142 - (k >> 1) * 9)); Y.push(Y[k] + (k & 1 ? 3 : 2)); CR.push(k & 1 ? course(rows[k], k, 30, 45, 0.25, 0.5, 0) : null); }
    const CW_ = [0, 1, 2, 3, 4, 5].map((q) => course(W, q, 9, 41, 0.4, 0.5, 0)), CF = course(W, 20, 14, 43, 0.4, 0.5, 0);
    const top = (u) => {                          // how high the wall still stands there (as if it were in the middle of the picture)
      if (u < G0 || u > G1) return 141; const k = Math.min(clamp((u - G0) / 26, 0, 1), clamp((G1 - u) / 22, 0, 1)), st = Math.floor(((u % SP) + SP) % SP / SP * 4);
      return 141 + Math.round(clamp(k * 1.08 + (k < 1 ? (h2(Math.floor(u / 5), 3, 8) - 0.5) * 0.28 : 0), 0, 1) * 6) * 5 - (k === 1 && (st === 0 || st === 3) ? Math.floor(h2(Math.floor((u + SP / 2) / SP), 5, 8) * 3.4) * 4 : 0);
    }, open = (q, v, r) => (v >= 11.5 ? Math.abs(q) < r : Math.hypot(q, 11.5 - v) < r);
    for (let i = 0; i < P; i++) {
      const dx = colX(i) + 0.5 - BX, u = W.u[i], a = u / W.k, yc = W.y(141, i), ye = W.y(146, i), ys = W.y(171, i), yf = W.y(177, i), yt = W.y(top(u), i), q = u - Math.round(u / SP) * SP;
      const sh = BACK * Math.sin(a) * 13 * FOC / Math.pow(BACK + (R + 150) * Math.cos(a), 2), hot = Math.exp(-Math.pow((dx + 95) / 150, 2));   // sh: how far the back edge of an opening lies beside the front one; hot: how close the sun is behind the wall
      for (let y = Math.max(60, yt); y < yf; y++) {
        let w = step01(20, 190, dx + (175 - y) * 1.3), l;
        if (y < ye) l = y === yt && yt > yc ? 6.5 : y === yc ? 7.5 : y === yc + 1 ? 6 : y === yc + 2 ? 4.5 : y === yc + 3 ? (((u / 2.2) & 1) ? 5 : 3) : 2.5;
        else if (y < ys) {
          const v = (y - ye) / (ys - ye) * 25, row = Math.floor(v / 4.2);
          if (open(q, v, 7.6)) { if (open(q - sh, v - 2.1, 7.6)) continue; if (v > 5) { l = sh < 0 ? 5.5 : 2; w = sh < 0 ? 0.25 + hot * 0.75 : w * 0.4; } else { l = 3.5; w = Math.max(w * 0.4, hot * 0.5); } }
          else if (v < 12.5 && open(q, v, 10)) l = Math.floor(Math.atan2(11.5 - v, q) / 0.45) & 1 ? 5 : 4.5;   // the ring of stones around the arch
          else l = 4 + CW_[row][i] - (Math.floor((v - 25 / (ys - ye)) / 4.2) !== row ? 0.5 : 0);
          if (y === yt) l = 6.5;
        } else l = y === ys ? 7.5 : y === ys + 1 ? 6 : 4 + CF[i] - (y === yf - 1 ? 1 : 0);
        b.set(i, y, tone(STB, w, l, i, y));
      }
      for (let k = 0; k < 14; k++) {
        const A = rows[k], ya = k ? rows[k - 1].y(Y[k], i) : yf, yb = A.y(Y[k + 1], i), st = Math.abs(((A.u[i] / A.k + 9.1) % 0.27) - 0.135) * A.k < 2.6;   // st: one of the narrow stairs
        for (let y = Math.max(60, ya); y < yb; y++) b.set(i, y, tone(STB, step01(60, 250, dx + (190 - y) * 1.6), st ? ((y - yf) & 1 ? 6.5 : 4.5) : k & 1 ? (y === ya ? 3 : 4) - (y === yb - 1 ? 0.5 : 0) + CR[k][i] : y === yb - 1 ? 7 : 5.5, i, y));
      }
    }
    /* the sun behind the arches draws a bright line around the stones */
    const o = b.d.slice(), at = (x, y) => o[(y - 60) * P + (x + P) % P];
    for (let i = 0; i < P; i++) { const dx = colX(i) + 0.5 - BX, hot = Math.exp(-Math.pow((dx + 95) / 180, 2)); if (hot < 0.27) continue; for (let y = 61, y1 = W.y(172, i); y < y1; y++) { if (!at(i, y)) continue; const e = hot * (!at(i - 1, y) ? 1.1 : !at(i, y - 1) ? 0.95 : !at(i + 1, y) ? (dx < -120 ? 1 : 0.55) : 0); if (e > 0.3) b.set(i, y, STB[e > 0.6 ? 8 : e > 0.45 ? 6 : 4][e > 0.8 ? 14 : e > 0.6 ? 12 : 11]); } }
    const F = [-236, -170, -104, -38, 28, 81, 236, 302].map((u) => { const i = wrap(W.x(u)), y = W.y(141, i); for (let k = 0; k < 24; k++) b.set(i, y - k, STB[u > 60 ? 6 : 2][k > 21 ? 15 : 7]); return { x: i, y: y - 23 }; });   // poles for the flags
    return b.layer(FB, F.map((f, k) => ({ x: f.x, y: f.y, draw: (c, x, y) => c.drawImage(L.flag[Math.floor(T * 8 + k * 3.7) % L.flag.length], x + 1, y - 2) })));
  }

  /* ---------- the front rows, the wall with the arches and the gate, and the sand at its foot ---------- */
  const T0 = 112 / R, seats = [];                 // the angle of the first stairs left and right of the middle; the seats that fill up: [x, y] (x in the front rows' own picture, y the floor in front of the seat)
  function lower() {
    const b = new Board(P, 140, 303), W = ring(AX, R), rk = [380, 380, 364, 364, 348, 348, 332, 332, 320].map((r) => ring(AX, r)), Y = [195, 207, 210, 217, 220, 227, 230, 237, 239];
    const CT = course(rk[0], 1, 26, 51, 0.35, 0.5, 0.5), CR = rk.map((A, k) => (k & 1 ? null : course(A, k, 44, 53, 0.3, 0.5, 0.5))), CW_ = [0, 1, 2, 3, 4].map((q) => course(W, q, 21, 61, 0.15, 0.5, 0.5, 0.3));
    const DOOR = fine(['#2a1b1d', '#422c27', '#5a3f31', '#71523d', '#8a684b'], 9), IRON = fine(['#241d24', '#3d343a', '#5a4e50', '#7d6e6a'], 4);
    for (let i = 0; i < P; i++) {
      const dx = colX(i) + 0.5 - AX, sunAt = (y) => step01(150, 300, dx + (225 - y) * 1.5), y1 = rk[1].y(207, i);
      for (let k = 0; k < 8; k++) {
        const A = rk[k], ya = A.y(Y[k], i), yb = rk[k + 1].y(Y[k + 1], i), a = Math.abs(A.u[i] / A.k), n = (a > 0.2 ? Math.abs(((a - T0 + 4.41) % 0.42) - 0.21) : 9) * A.k;   // n: how far to the middle of the next stairs
        for (let y = ya; y < yb; y++) {
          const v = y - ya; let l, w = sunAt(y);
          if (!k) {                                 // the wall above the rows, with a small door over each stairs
            l = v === 0 ? 7.5 : v === 1 ? 6 : v === 2 ? 3 : 4 + CT[i] - (y === yb - 1 ? 1 : 0);
            if (v > 1 && n < 6.5) { l = n < 4.5 && v > (n < 2.5 ? 3 : 4) ? (v > yb - ya - 4 ? 1 : 0.5) : 5.5; if (l < 2) w = 0; }
          } else if (n < 5) l = [7, 5.5, 4.5, 4, 3.5][(y - y1) % 5]; else if (n < 6) l = 3;
          else if (k & 1) l = y === yb - 1 ? (h2(i >> 1, k, 55) < 0.05 ? 5.5 : 7) : v ? 6 : 5;   // where one sits
          else l = v === 0 ? 3 : (v === 1 || y === yb - 1 ? 3.5 : 4) + CR[k][i];
          b.set(i, y, tone(ST, w, l, i, y));
        }
      }
      /* the wall: blind arches every 46, the gate in the middle */
      const u = W.u[i], yc = W.y(239, i), y0 = W.y(244, i), yp = W.y(283, i), ye = W.y(288, i), gate = Math.abs(u) < 30, hw = gate ? 18 : 13, spring = gate ? 24 : 21, q = gate ? u : u - Math.sign(u) * (58 + 46 * Math.max(0, Math.round((Math.abs(u) - 58) / 46))), far = Math.sin(u / W.k) * 6, px = 39 / (yp - y0);
      const inside = (v, r, o) => (v >= spring ? Math.abs(q - o) < r : Math.hypot(q - o, spring - v) < r);
      for (let y = yc; y < y0; y++) b.set(i, y, tone(ST, sunAt(y) * 0.5, y === yc ? 7.5 : y === yc + 1 ? 6 : y === yc + 2 ? (((u / 3) & 1) ? 5 : 3) : y === yc + 3 ? 3 : 2.5, i, y));
      for (let y = y0; y < ye; y++) {
        const v = (y - y0) * px, row = Math.min(4, Math.floor(v / 7.8)); let l;
        if (y >= yp && !(gate && Math.abs(q) < hw)) l = y === yp ? 6 : y === ye - 1 ? 3 : 4.5;
        else if (inside(v, hw, 0)) {
          if (gate) {                               // two doors of oak with iron bands
            if (!inside(v - 1.5, hw - 1.6, 0)) l = 1.5;
            else { const pl = Math.floor((q + 40) / 4.4), k = (i && Math.floor((W.u[i - 1] + 40) / 4.4) !== pl ? 2 : 4 + Math.floor(h2(pl, 3, 64) * 2.4)) - (inside(v - 5, hw - 2, 0) ? 0 : 1.4); b.set(i, y, Math.abs(q) < 0.7 ? DOOR[0] : Math.abs(v - 16.5) < 1.3 || Math.abs(v - 32) < 1.3 ? IRON[(Math.floor((q + 40) / 2.2) & 1) ? 2 : 1] : DOOR[clamp(Math.round(k), 0, 8)]); continue; }
          } else l = !inside(v - 1.4, hw - 0.4, 0) || (far > 0 ? q < -hw + far : q > hw + far) ? 2.5 : !inside(v - 5, hw - 1, -2) ? 3 : 3.5;   // the niche: its edge, the shadow in it, its back
        } else if ((v < spring + 1 || gate) && inside(v, hw + (gate ? 5 : 3.4), 0)) l = (Math.floor(v < spring ? Math.atan2(spring - v, q) / (gate ? 0.3 : 0.36) : (v - spring) / 5) & 1 ? 5 : 4.5) + (gate ? 0.5 : 0);
        else l = 4 + CW_[row][i] - (row && Math.floor((v - px) / 7.8) !== row ? 0.5 : 0) - (v < 2 ? 1 : v < 4 ? 0.5 : 0);
        b.set(i, y, tone(ST, 0, l, i, y));
      }
      for (let y = ye; y < 303; y++) { const v = y - ye; b.set(i, y, SAND[clamp(Math.floor(sandAt(i, y, P / 40) - (v < 1 ? 3 : v < 2 ? 2 : v < 4 ? 1 : 0) + bay(i, y)), 0, 12)]); }   // the sand: darker at the foot of the wall, and at the front exactly like the ground the fighters stand on
    }
    /* what grows on old stone: ivy that hangs over the cornice, dry grass at the foot of the wall. Not behind the seats and the gate */
    const r = rng(23), LEAF = [['#3a3634', '#474636', '#5b5a3c', '#757045', '#938752'], ['#4a4630', '#6e6a38', '#978a45', '#c0a653', '#e2c873']].map((q) => q.map(pack));
    for (const [u, w, len, lit] of [[-243, 20, 34, 0], [-128, 13, 15, 0], [152, 12, 19, 0], [236, 20, 36, 1], [334, 16, 26, 1]]) {
      const S = LEAF[lit], leaf = (x, y, l) => { const i = wrap(x), k = clamp(Math.floor(l), 0, 3); y = Math.round(y); b.set(i, y, S[k + 1]); b.set(i + 1, y, S[k]); b.set(i, y + 1, S[k]); if (k > 1) b.set(i + 1, y + 1, S[k - 1]); };
      for (let s = 0; s < w * 0.8; s++) { let x = W.x(u + (r() + r() - 1) * w); const y = W.y(240, wrap(x)), n = len * (0.3 + r() * 0.7) * (1 - Math.abs(W.u[wrap(x)] - u) / w * 0.6); for (let k = 0; k < n; k += 1.5) { x += (r() - 0.5) * 1.1; if (r() < 0.35) b.set(wrap(x), Math.round(y + k), S[0]); for (let q = 0; q < 2 - k / n * 1.2; q++) leaf(x + (r() - 0.5) * 3.4, y + k, 0.5 + r() * 2.3 - k / n * 0.8); } }
      for (let s = 0; s < w * 3; s++) { const v = (r() + r() - 1) * w, x = W.x(u + v); leaf(x, W.y(239, wrap(x)) - 1 + (r() - 0.7) * 5 * (1 - Math.abs(v) / w), 1.2 + r() * 2.6); }   // a cushion of leaves on top of the cornice
    }
    for (let k = 0; k < 34; k++) { const u = (r() - 0.5) * 840, x = W.x(u); if (Math.abs(u) < 30) continue; const y = W.y(288, wrap(x)), n = 3 + ((r() * 4) | 0); for (let q = 0; q < n; q++) { const a = (q / (n - 1) - 0.5) * 1.7, h = 2 + r() * 3.4; for (let z = 0; z < h; z++) b.set(wrap(x + a * z + (q - n / 2)), y - Math.floor(z), LEAF[u > 200 ? 1 : 0][clamp(Math.floor(z / h * 3.6 + r()), 0, 4)]); } }
    for (let k = 0; k < 46; k++) {                // cracks in the stone, moss on the edges of the rows
      const u = (r() < 0.5 ? -1 : 1) * (128 + r() * 330), sunny = u > 215, j = (r() * 4) | 0, x = Math.round(W.x(u)); if (r() < 0.42) { let cx = x, cy = W.y([198, 211, 221, 231][j], wrap(x)); for (let q = 0; q < 4 + r() * 5; q++) { b.set(wrap(cx), Math.round(cy), ST[sunny ? 5 : 0][5]); cy += 0.8; cx += r() < 0.4 ? 0 : r() < 0.5 ? 1 : -1; } }
      else for (let q = 0, n = 3 + r() * 9; q < n; q++) { const X = wrap(x + q), y = rk[j * 2].y(Y[j * 2], X); b.set(X, y - (r() < 0.5 ? 1 : 0), LEAF[sunny ? 1 : 0][1 + ((r() * 3) | 0)]); if (r() < 0.3) b.set(X, y + 1, LEAF[sunny ? 1 : 0][1]); }
    }
    /* the town's shield over the gate, brass rings on its doors */
    const sg = { r: pack('#983a34'), d: pack('#6e2a2c'), g: pack('#dcae56'), o: pack('#2a1a20'), l: pack('#c4553f') }, gy = W.y(239, AX) - 3;
    ['ooooooooooo', 'olllrgrrrdo', 'olrrrgrrddo', 'orrrrgrrddo', 'orgggggggdo', 'orrrrgrrddo', 'orrrrgrrddo', 'orrrrgrrddo', '.orrrgrddo.', '..orrgrdo..', '...oogoo...', '.....o.....'].forEach((row, y) => [...row].forEach((q, x) => { if (q !== '.') b.set(AX - 6 + x, gy + y, sg[q]); }));
    for (const s of [-1, 1]) for (const [x, y] of [[4, 0], [3, 1], [5, 1], [4, 2]]) b.set(AX - 1 + s * x, W.y(269, AX) + y, sg.g);
    /* a red cushion on the first seats, so it is plain where to sit */
    const RED = ['#5c2430', '#8a3436', '#b04a40', '#d4a24e'].map(pack);
    for (const [x, y] of seats.slice(0, 17)) for (let k = -6; k <= 6; k++) { const end = Math.abs(k) === 6; b.set(x + k, y - 10, RED[end ? 0 : 2]); b.set(x + k, y - 9, RED[end ? 3 : 1]); if (!end) b.set(x + k, y - 8, RED[0]); }
    /* torches between the arches, banners beside the gate */
    const props = [];
    for (const u of [-357, -265, -173, -81, 81, 173, 265, 357]) { const i = wrap(W.x(u)), y = W.y(258, i); for (const [px, py, k] of [[-1, 0, 1], [0, 0, 1], [1, 0, 1], [0, 1, 2], [0, 2, 1], [0, 3, 1], [0, 4, 0], [-1, 4, 0], [1, 4, 0]]) b.set(i + px, y + py, IRON[k]); props.push({ x: i, y, draw: (c, x, y) => torch(c, x, y, i) }); }
    for (const s of [0, 1]) { const i = wrap(W.x(s ? 33 : -33)); props.push({ x: i, y: W.y(247, i), draw: (c, x, y) => c.drawImage(L.banner[Math.floor(T * 5 + s * 6) % 10], x - 7, y - 2) }); }
    return b.layer(FA, props);
  }
  /* how light the sand is: wide soft hollows, here and there a few ripples the wind has drawn, grains. per: after how many cells of 40 it repeats */
  const SAND = fine(['#4a3436', '#6b4c42', '#8c6750', '#ab8460', '#c59f74', '#dab98a', '#ecd3a4'], 13);
  const sandAt = (x, y, per) => {
    const a = n2(x / 40, y / 8, 81, per), m = n2(x / 40, y / 5, 86, per), w = m > 0.52 ? Math.sin(y * 2.1 + n2(x / 20, y / 9, 83, per * 2) * 8) : 0;
    return 7.1 - Math.max(0, y - 300) * 0.08 + (a - 0.5) * 2.3 + (w > 0.6 ? 0.9 : w < -0.7 ? -0.8 : 0) + (h2(x, y, 84) < 0.025 ? 1.5 : 0) - (h2(x, y, 85) < 0.025 ? 1.5 : 0);
  };
  /* the seats, in the order in which they fill up: the front row first, near the middle. The even and the odd ones are both spread over left and right (each fighter seats his own guests on one of the two) */
  [[237, -12, 36, -60, 84, 12, -36, 60, -84], [227, 0, 48, -48, -24, 24, 72, -72, -96, 96], [217, 12, -36, 60, -84, -12, 36, -60, 84]].forEach(([y, ...at], k) => { for (const dx of at) { const r = 332 + k * 16, a = turn(dx, r); seats.push([AX + dx, Math.round(EYE - (EYE - y) * (BACK + r) / (BACK + r * Math.cos(a))) + 1]); } });
