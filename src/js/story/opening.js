/* story/opening.js: the film at the start, shot by shot (part of Film) */
  /* ---------- the films: shots with their times; the next shot is painted while the one before it runs ---------- */
  const STEELK = lookKit({ armor: 'steel', cape: 'crimson', sword: 'iron', bow: 'b1', kitty: 'none' });
  const dist = (v, t) => { let d = 0; for (let i = 1; i < v.length; i++) { const [a, va] = v[i - 1], [e, ve] = v[i]; if (t <= a) break; const u = Math.min(t, e) - a, m = va + (ve - va) * (u / (e - a)); d += (va + m) / 2 * u; } return d; };   // distance walked for speeds [[time, speed], ...]
  const speed = (v, t) => { for (let i = 1; i < v.length; i++) if (t < v[i][0]) return t < v[0][0] ? 0 : lerp(v[i - 1][1], v[i][1], (t - v[i - 1][0]) / (v[i][0] - v[i - 1][0])); return v[v.length - 1][1]; };
  const wave = (t, a, b) => Math.sin(clamp((t - a) / (b - a), 0, 1) * Math.PI);   // 0 up to 1 and back to 0 between a and b
  const SUN = ['#fff0c4', '#ffcf86', '#fffdf4'];
  const flash = (b, t, a, k) => { const u = t - a; if (u < 0 || u > 0.5) return; const v = k * (u < 0.06 ? 1 : u < 0.12 ? 0.25 : u < 0.18 ? 0.8 : (0.5 - u) * 1.6); b.fillStyle = rgba('#dfe6ff', v); b.fillRect(0, 0, W, FH); };   // lightning far away

  /* the land around his cave. L: 0 before the sun .. 1 sunlit, camera (cx, cy) */
  function homeBack(b, S, L, cx, cy, t, sy) {
    two(b, S, 'sky', L, cx, cy, 0.05, 0.3); stars(b, t, 1 - smooth(L, 0, 0.5) - 0.15 * smooth(t, 0, 3), cy * 0.3, 90);
    if (sy != null) sun(b, Math.round(CX + 96 - cx * 0.06), Math.round(sy - cy * 0.32), 11, 0.35 + L * 0.65, SUN);
    two(b, S, 'cl', L, cx - Math.min(t, 600) * 1.1, cy, 0.12, 0.35); two(b, S, 'far', L, cx, cy, 0.12, 0.4); two(b, S, 'mid', L, cx, cy, 0.2, 0.5);
    for (const v of [0, 1]) fade(b, v ? L : 1 - L * 0.8, () => drift(b, S['mist' + v], cx * 0.3 + t * 2.2, cy, 0.55));
    two(b, S, 'wood', L, cx, cy, 0.45, 0.7);
    for (const v of [0, 1]) fade(b, v ? L * 0.8 : (1 - L) * 0.9, () => drift(b, S['mista' + v], cx * 0.6 - t * 3.1, cy, 0.8));
  }

  /* how fast he walks through the first three shots: out of the cave, a halt in the light, the long road, slower and slower in the rain */
  const M = 9.9, VI = [[0.7, 0], [1.1, 27], [2.8, 27], [3.2, 0], [4.15, 0], [4.55, 27], [6.2, 27], [7.8, 21], [9.1, 17], [M, 0]];

  /* 1. dawn: down from the sky to the cave; he steps out, shades his eyes, the sun comes up, and off he goes */
  function shotHome(b, t) {
    const L = smooth(t, 2.4, 4.1), S = prep('home', null, L ? '' : 'mista0'), cy = -66 * (1 - easeInOut(clamp((t + 0.25) / 2.65, 0, 1))), d = dist(VI, t), kx = -68 + d, cx = 7 * Math.log(1 + Math.exp((kx - 6) / 7)), x = CX + Math.round(kx) - Math.round(cx), y = 149 + Math.round(4 * smooth(kx, -50, -8)) - Math.round(cy);
    homeBack(b, S, L, cx, cy, t, 121 - 15 * smooth(t, 2.3, 6));
    birds(b, t - 2.6, CX - 20, 58 - cy * 0.5, 6, 17, L > 0.5 ? '#5a5a6c' : '#1c1f38', 3);
    two(b, S, 'hill', L, cx, cy, 1, 1);
    b.save(); b.beginPath(); b.ellipse(CX + HX - cx, 149 - cy, 32, 53, 0, Math.PI, Math.PI * 2); b.clip(); glow(b, CX - 80 - cx, 143 - cy, 34 + hash(Math.floor(t * 9)) * 4, '#ff8a3c', 0.5); b.restore();   // embers of last night's fire, deep in the cave
    const w = clamp(speed(VI, t) / 27, 0, 1), dark = 0.9 * (1 - smooth(kx, -62, -16)), p = act([
      [3.1, 0.45, { hr: -0.16, hdx: -1, ln: -1 }], [3.2, 0.42, { ax: 6, ay: -9.5 }], [3.95, 0.4, { ax: 1.5, ay: 11, hr: 0, hdx: 0, ln: 0 }]], t, walk(d, w, {}));
    p.wind = 0.12 + w * 0.3 + 0.1 * Math.sin(t * 1.3); p.sl += Math.sin(t * 2.4) > 0.5 ? 1 : 0;
    cast(b, (e) => man(e, x, y, 1, p, STEELK, t), { tint: dark > 0.02 ? 'rgba(10,9,18,' + dark.toFixed(2) + ')' : 'rgba(' + (L > 0.5 ? '255,190,110' : '50,46,96') + ',' + (L > 0.5 ? 0.1 * L : 0.34 * (1 - L)).toFixed(2) + ')', rim: ['#ffd89a', 1, 0, (1 - dark) * (0.18 + 0.5 * L)], rim2: ['#ff9a50', -1, 0, dark * 0.5], sh: [y, -2.1, 0.1, 0.34 * L * (1 - dark)], line: 'rgba(14,12,20,.75)' });
    breath(b, x + 6, y - 38, 1, t - 3.35, 0.8); breath(b, x + 6, y - 38, 1, t - 4.2, 0.7);
    rays(b, CX + 96 - cx * 0.06, 106 - cy * 0.32, 260, 2.55, 3.75, 7, t, '#ffcf8a', 0.3 * L);
    motes(b, t, 26, 90, 160, '#ffe9b8', 0.7 * L);
    two(b, S, 'fore', L, cx, cy, 1.5, 1.25);
  }

  /* 2. the long road: a golden morning, then clouds, wind against him and the first drops */
  const between = (b, S, i, j, k, cx) => (n, f) => { put(b, S[n + i], cx, 0, f); if (k > 0) fade(b, k, () => put(b, S[n + j], cx, 0, f)); };   // a layer somewhere between two lights of its set
  function sails(b, S, cx, f, t, cl) { // turning windmill sails and chimney smoke; cl: [cloth, wood, smoke]
    for (const p of S.props) { const x = Math.round(CX + p.x - cx * f), y = Math.round(p.y); if (x < -40 || x > W + 40) continue;
      if (p.type !== 'mill') { for (let i = 0; i < 5; i++) { const a = fr(t * 0.16 + i / 5 + p.x * 0.1); b.globalAlpha = (1 - a) * 0.34; spr(b, x + a * 14 * cl[3] + Math.sin(a * 6 + i) * 2, y - a * 24, 1); disc(0, 0, 1 + a * 3, cl[2]); } b.globalAlpha = 1; continue; }
      for (let k = 0; k < 4; k++) { spr(b, x, y, 1, { rot: t * 0.5 + k * Math.PI / 2 }); line(0, 0, 22, 0, cl[1]); poly([5, 1, 22, 1, 22, 6, 5, 5], cl[0]); line(5, 3, 22, 3, cl[1]); for (let i = 0; i < 4; i++) line(5 + i * 5.5, 1, 5 + i * 5.5, 5, cl[1]); }
      spr(b, x, y, 1); disc(0.5, 0.5, 2.2, cl[1]); }
  }
  function shotRoad(b, t) {
    const S = prep('fields'), g = smooth(t, 5.9, 7.7), d = dist(VI, t), cx = -58 + d - dist(VI, 4.4), lay = between(b, S, 0, 1, g, cx);
    lay('sky', 0.03); if (g < 0.6) sun(b, Math.round(CX + 100), 62, 9, 1 - smooth(g, 0, 0.6), SUN);
    fade(b, 1 - g, () => put(b, S.cl0, cx + t * 1.5, 0, 0.06)); fade(b, smooth(t, 5.4, 7), () => put(b, S.cl1, -46 * (1 - smooth(t, 5, 9)) - t * 2 + 20, 0, 1));
    lay('hill', 0.1); lay('farm', 0.3); sails(b, S, cx, 0.3, t * (1 + g), g < 0.5 ? ['#dccda4', '#6a5238', '#f4ead0', 1] : ['#8d9298', '#474c52', '#8f979d', -1.6]);
    birds(b, t - 4.4, CX - 40, 52, 5, 24, '#5e5a50', 21); lay('near', 0.78); lay('road', 1);
    const y = 153, w = clamp(speed(VI, t) / 22, 0, 1), p = act([[6.9, 0.5, { ax: 6.5, ay: -5.5, hr: 0.12, hdy: 1 }], [8.9, 0.5, { ax: 1.5, ay: 11 }]], t, walk(d, w, { heavy: g * 0.9 }));
    p.wind = 0.3 + g * 1.05 + (0.08 + g * 0.16) * Math.sin(t * 2.3);
    if (g > 0) leaves(b, t, 14, 60, 140, -150, ['#8a7a4a', '#7a5a3a', '#94945a'], g);
    cast(b, (e) => man(e, CX, y, 1, p, STEELK, t), { tint: 'rgba(' + (g > 0.5 ? '62,76,98,' + (0.26 * g).toFixed(2) : '255,200,120,' + (0.09 * (1 - g)).toFixed(2)) + ')', rim: ['#ffe2a8', 1, 0, 0.45 * (1 - g)], rim2: ['#b8c6d4', 0, -1, 0.3 * g], sh: [y, -1.5, 0.12, 0.32 * (1 - g)] });
    if (g > 0) leaves(b, t + 3, 7, 100, 168, -210, ['#9a8a52', '#6a4e34', '#7a8048'], g);
    lay('fore', 1.45); rain(b, t, smooth(t, 7.4, 9.2) * 0.9, -70); flash(b, t, 7.5, 0.2);
  }

  /* 3. rain on the moor, u = seconds after he has stopped: he wipes the visor, his belly growls, he slides down by the old stone; the pouch is empty; Kitty comes with her piece of meat */
  function moorBack(b, S, i, j, k, cx, t, o) {
    const lay = between(b, S, i, j, k, cx), cloud = (n, a) => fade(b, a, () => b.drawImage(S['cl' + n].cv, Math.round(CX + S['cl' + n].x - cx * 0.05 + o.drift), Math.round(S['cl' + n].y)));
    lay('sky', 0.03); if (o.stars) stars(b, t, o.stars, 0, 80); if (o.sun) sun(b, Math.round(CX + 104 - cx * 0.04), o.sun[0], 11, o.sun[1], SUN);
    cloud(i, 1 - k); if (k > 0) cloud(j, k);
    lay('far', 0.08); lay('hill', 0.3); fade(b, 1 - k, () => drift(b, S['mist' + i], cx * 0.5 + t * 4, 0, 1)); fade(b, k, () => drift(b, S['mist' + j], cx * 0.5 + t * 4, 0, 1)); lay('land', 1); return lay;
  }
  const KX = -8, SEAT = { hy: 6.5, hx: -4, nx: 9, fx: 14, ln: -1, spread: 1 };   // where he sits, leaning on the stone
  const VK = [[2, 62], [6.2, 62], [6.65, 0], [7.15, 0], [7.35, 22], [7.7, 22], [7.92, 0]], VK_ = dist(VK, 9), KS = 19;   // Kitty trots in, stops to look at him, then comes close (to KS)
  const BITES = [9, 9.45, 9.9, 10.35], HEARTS = [11.2, 11.65, 12.15, 12.6];
  function heartsUp(b, t, list, x, y) { for (const a of list) { const u = (t - a) / 1.5; if (u <= 0 || u >= 1) continue; b.globalAlpha = Math.min(1, (1 - u) * 2, u * 8); pixHeart(b, Math.round(x + Math.sin(t * 3 + a * 5) * 3 + (a * 37 % 9) - 4), Math.round(y - u * 24), HEART_COL.love); b.globalAlpha = 1; } }
  function shotMoor(b, t) {
    const S = prep('moor'), u = t - M, d = dist(VI, t), kx = KX - (dist(VI, M) - d), cx = kx + 22 * smooth(t, 8.8, M + 0.7), warm = 0.62 * smooth(u, 9.1, 11.6), wet = 1 - smooth(u, 8.4, 10.6), y = 153, sx = (X) => CX + Math.round(X) - Math.round(cx);
    const lay = moorBack(b, S, 0, 2, warm, cx, t, { drift: -t * 3 + 30 });
    rays(b, CX + 96, -30, 250, 1.75, 2.6, 6, t, '#ffe4a8', 0.42 * smooth(u, 9.4, 11.4)); ripples(b, t, wet, cx, '#c4d2de'); splashes(b, t, wet, 146, 167, 34, cx);
    // the knight
    const w = clamp(speed(VI, t) / 19, 0, 1), pet = smooth(u, 10.85, 11.2) * (1 - smooth(u, 13.2, 13.6)), bite = BITES.filter((a) => u > a).length, chew = u > 8.9 && u < 10.6 ? Math.max(0, Math.sin((u - 8.9) * 14)) : 0;
    const p = act([
      [0.1, 0.3, { ax: 5.5, ay: -8.5, hr: -0.06 }], [0.42, 0.2, { ax: 8.5, ay: -9 }], [0.66, 0.2, { ax: 4.5, ay: -7.5, hr: 0.14 }], [0.95, 0.3, { ax: 1.5, ay: 11, hr: 0 }],
      [1.1, 0.35, { ax: 4.5, ay: 11.5, ln: 2, hr: 0.24, hdx: 1, hdy: 1, hy: 19 }],
      [1.9, 0.34, { nx: 8, hy: 16, hx: -2, ln: 0 }], [2.12, 0.5, Object.assign({ hr: 0.05, ax: 2, ay: 12, hdx: 0, hdy: 0 }, SEAT)], [2.62, 0.22, { hr: 0.2, hdy: 1, sl: 1 }], [2.8, 0.3, { sl: 0 }],
      [2.85, 0.3, { ax: 0, ay: 13 }], [3.1, 0.3, { ax: 9.5, ay: 3 }], [4.35, 0.5, { ax: 4, ay: 12.5 }], [4.4, 0.8, { hr: 0.42, hdy: 2, hdx: 1, sl: 1, ln: 0 }],   // the empty pouch, his head sinks
      [5.45, 0.35, { hr: -0.06, hdy: 0, hdx: 1, sl: 0, ln: -1 }], [7.3, 0.4, { hr: 0.12, hdy: 1, ln: 1 }], [7.6, 0.42, { ax: 10.5, ay: 7.5, ln: 3 }],   // he sees her, leans over to her
      [8.25, 0.4, { ax: 8, ay: -1, ln: 0, hr: 0 }], [10.5, 0.35, { ax: 5, ay: 10 }], [10.6, 0.3, { hr: 0.2, hdy: 1 }], [10.85, 0.35, { ax: 10.5, ay: 3, ln: 1 }], [13.2, 0.5, { ax: 5, ay: 10, ln: -1, hr: 0.1 }]
    ], u, walk(d, w, { heavy: 1 }));
    p.wind = (0.3 + 0.25 * Math.sin(t * 2.1)) * (1 - 0.7 * smooth(u, 1.9, 2.6)); p.sl += u > 2.8 && Math.sin(t * 2.2) > 0.4 ? 1 : 0;
    if (chew > 0.2) { p.ax -= chew * 1.5; p.hr += chew * 0.1; p.hdx += chew > 0.6 ? 1 : 0; } if (pet) { p.ax += Math.sin(t * 5.2) * 2 * pet; p.ay += Math.cos(t * 5.2) * 0.9 * pet; }
    if (u > 1.2 && u < 1.9) p.ax += Math.round(Math.sin(t * 16) * 0.6); if (u > 3.4 && u < 4.2) p.ay += Math.sin(u * 30) * 1.5 * wave(u, 3.4, 4.2);   // his belly growls; he shakes the pouch out
    const tint = 'rgba(' + (warm > 0.3 ? '255,206,140,' + (0.14 * warm).toFixed(2) : '54,70,94,' + (0.24 * wet).toFixed(2)) + ')', look = { tint, rim: warm > 0.02 ? ['#ffe0a4', 1, 0, warm * 0.8] : ['#c2d0dc', 0, -1, 0.34 * wet], sh: [y, -1.3, 0.1, 0.3 * warm] }, kpos = sx(kx);
    if (wet > 0.1) for (let i = 0; i < 3; i++) { const q = fr(t * 2.6 + i / 3), sit = 20 - p.hy, hx = kpos + Math.round(p.hx) + [-3, 1, 5][i]; b.fillStyle = rgba('#d2dee8', 0.7 * (1 - q) * wet); b.fillRect(hx - Math.round(q * 2), Math.round(y - 47 + sit - q * 3), 1, 1); b.fillRect(hx + Math.round(q * 2), Math.round(y - 47 + sit - q * 2), 1, 1); }   // drops bursting on his helm
    cast(b, (e) => man(e, kpos, y, 1, p, STEELK, t, { hold: (hx, hy) => { if (u > 3 && u < 4.75) at(hx, hy + 1, () => pouch(u > 3.4 ? -1 : 1)); if (u >= 8.02 && u < 10.75) at(hx + 1, hy - 1 + (chew > 0.5 ? -1 : 0), () => meat(bite)); } }), look);
    if (u > 3.72 && u < 5) { const cr = Math.min(1, (u - 3.72) / 0.42); b.fillStyle = '#e2bd7a'; b.fillRect(sx(kx) + 7 + Math.round(cr * 3), Math.round(lerp(y - 6, y + 3, cr * cr)), 2, 1); }   // one crumb falls out
    if (u > 4.75) { spr(b, sx(kx) - 3, y + 5, 1); pouch(0); }
    // Kitty
    if (u > 3.6) {
      const kd = dist(VK, u), rub = smooth(u, 10.7, 11.1), X = KS + VK_ - kd - 16 * rub, kw = clamp(speed(VK, u) / 30, 0, 1) + 0.8 * wave(u, 10.7, 11.1), run = smooth(speed(VK, u), 20, 60);
      const q = kact([[6.6, 0.4, { hr: -0.12, hy: -15 }], [7.2, 0.4, { hr: 0, hy: -15, hx: 10 }], [8.3, 0.45, SIT], [8.9, 0.3, { hr: 0.14 }], [9.45, 0.3, { hr: -0.1 }], [9.95, 0.3, { hr: 0.06 }], [10.65, 0.3, Object.assign({}, C0, { hr: 0 })], [11.05, 0.35, SIT], [11.1, 0.3, { eye: 1, hr: -0.14, ear: -1 }]], u, trot(kd + 16 * rub, kw, { ta: -1.5 - run * 0.5, tc: 0.16 }));
      if (u > 11.05 && pet) { q.hy += Math.sin(t * 5.2) * 0.8; q.hr += Math.sin(t * 5.2) * 0.07; }
      if (u > 8.25 && u < 8.75) q.hr -= 0.1;
      cast(b, (e) => kitty(e, sx(X), y + 2, -1, q, 'none', t, { hold: u < 8.02 ? (mx, my) => at(mx + 3, my + 1, () => meat(0)) : null }), look);
      heartsUp(b, u, HEARTS, sx(X) + 9, y - 21);
    }
    lay('fore', 1.4); rain(b, t, wet, -46); motes(b, t, 24, 80, 160, '#ffeec0', smooth(u, 10.2, 11.8)); flash(b, t, M + 1.55, 0.22);
    return { z: 1 + 0.42 * easeInOut(clamp((u + 0.7) / 3.6, 0, 1)) + 0.32 * easeInOut(clamp((u - 6.6) / 2.6, 0, 1)), mx: -7 * smooth(u, 0.4, 3) + 29 * smooth(u, 4.6, 6.3) - 20 * smooth(u, 6.7, 9), fy: 157 };   // the camera comes close to him, looks round to the right when he hears her, and closer again when they eat
  }

  /* 4. night by a small fire; the sky turns, the sun comes up, and they get ready to go */
  const N0 = M + 12.8;
  function shotNight(b, t) {
    const S = prep('moor'), u = t - N0, L = smooth(u, 1.5, 3.1), cx = 14, y = 153, sx = (X) => CX + X - cx, up = smooth(u, 2.7, 3.5), burn = 1 - 0.75 * L, fl = 0.86 + 0.14 * Math.sin(t * 11) * Math.sin(t * 7.3);
    const lay = moorBack(b, S, 1, 2, L, cx, t, { drift: 20 - u * 3 - 46 * L, stars: 1 - L * 1.3, sun: L > 0 ? [146 - 40 * smooth(u, 1.6, 4.4), L] : null }), fx = sx(35);
    b.save(); b.translate(fx, y + 3); b.scale(1, 0.26); glow(b, 0, 0, 92, '#ff8a3a', 0.62 * fl * burn); b.restore(); glow(b, fx, y - 10, 74, '#ff9a48', 0.34 * fl * burn);
    if (L > 0.3) rays(b, CX + 104, 110, 240, 2.6, 3.7, 7, t, '#ffd694', 0.34 * L);
    const p = act([[0, 0.01, Object.assign({ ax: 5, ay: 10, hr: 0.3, hdy: 2, hdx: 1 }, SEAT)], [2.2, 0.5, { hr: -0.05, hdy: 0 }], [2.7, 0.35, { ax: 6, ay: 11, ln: 3, nx: 6, fx: 2 }], [2.95, 0.55, { hy: 20, hx: 0, ln: 0, nx: 3, fx: -3, ax: 1.5, ay: 11, spread: 0 }]], u, {});
    p.wind = 0.08 + 0.12 * L; p.sl = Math.sin(t * 1.7) > 0.3 && u < 2.7 ? 1 : 0;
    const dark = 0.5 * (1 - L), look = { tint: L < 0.5 ? 'rgba(16,20,48,' + dark.toFixed(2) + ')' : 'rgba(255,200,130,' + (0.12 * L).toFixed(2) + ')', rim: [L > 0.6 ? '#ffe0a4' : '#ffa656', 1, 0, L > 0.6 ? 0.6 : 0.85 * fl], sh: [y, -1.6, 0.11, 0.3 * L] };
    cast(b, (e) => man(e, sx(KX), y, 1, p, STEELK, t), look);
    const q = kact([[0, 0.01, CURL], [2.15, 0.45, Object.assign({ tf: 0, eye: 0 }, LOAF)], [2.62, 0.4, STRETCH], [3.15, 0.4, Object.assign({}, C0, { ta: -1.5 })]], u, {}); if (u < 2.1) { const br = Math.sin(t * 2.3) * 0.35; q.rr += br; q.cr += br; }
    cast(b, (e) => kitty(e, sx(5) + Math.round(3 * smooth(u, 2.9, 3.4)), y + 4, 1, q, 'none', t), look);
    fire(b, fx, y + 3, t, burn);
    for (let i = 0; i < 6; i++) { const v = fr(t * 0.2 + i / 6); b.globalAlpha = (1 - v) * 0.22 * (0.4 + L); spr(b, fx + Math.sin(v * 5 + i) * 3 + v * 10, y - 12 - v * 60, 1); disc(0, 0, 1.5 + v * 4, L > 0.5 ? '#e8d6b8' : '#4a5068'); } b.globalAlpha = 1;
    lay('fore', 1.4); motes(b, t, 20, 90, 160, '#ffeec0', L);
    return { z: 1.74 - 0.54 * easeInOut(clamp(u / 4, 0, 1)), mx: 2 + 2 * smooth(u, 0.5, 4), fy: 157 };
  }

  /* 5. side by side along the path that leads in under the trees */
  const WD = N0 + 3.2, VWD = [[0, 24], [99, 24]];
  function shotWoods(b, t) {
    const S = prep('woods'), u = t - WD, d = dist(VWD, u), cx = -6 + d * 0.3, y = 154, X = -58 + d * 0.7, sx = Math.round(CX + 92 - cx * 0.05);
    put(b, S.sky, cx, 0, 0.03); sun(b, sx, 66, 12, 1, SUN); put(b, S.t1, cx, 0, 0.12); drift(b, S.mist0, cx * 0.2 + t * 2, 0, 1); put(b, S.t2, cx, 0, 0.3); drift(b, S.mist1, cx * 0.4 + t * 3, 0, 1); put(b, S.t3, cx, 0, 0.6);
    rays(b, sx, 62, 300, 1.7, 3.2, 9, t, '#ffe9a8', 0.5); put(b, S.trunkA, cx, 0, 1); put(b, S.land, cx, 0, 1);
    const shade = smooth(cx + X, 0, 90), p = walk(d + 3, 1, {}), look = { tint: 'rgba(' + (shade > 0.5 ? '30,46,40,' + (0.3 * shade).toFixed(2) : '255,214,140,' + (0.12 * (1 - shade)).toFixed(2)) + ')', rim: ['#ffe9ae', 1, 0, 0.6 - 0.2 * shade], sh: [y, -1.9, 0.12, 0.34 * (1 - shade * 0.6)] };
    p.wind = 0.3 + 0.1 * Math.sin(t * 1.6); const see = wave(u, 0.9, 2.2); p.hr = 0.16 * see; p.hdy = see > 0.5 ? 1 : 0;
    cast(b, (e) => man(e, Math.round(CX + X), y, 1, p, STEELK, t), look);
    const q = trot(d * 1.0, 1, { ta: -1.45, tc: 0.2 }); q.hr = -0.2 * see; q.hy -= see; cast(b, (e) => kitty(e, Math.round(CX + X + 27 + Math.sin(t * 0.9) * 2), y + 2, 1, q, 'none', t), look);
    birds(b, t - WD, CX - 60, 48, 4, 20, '#6a705e', 33); drift(b, S.mist2, cx + t * 4, 0, 1); motes(b, t, 34, 60, 165, '#fff2c0', 0.8);
    leaves(b, t, 6, 40, 150, -16, ['#b98a44', '#8a8a44', '#a8643a'], 1); put(b, S.trunkB, cx, 0, 1.3); put(b, S.fore, cx, 0, 1.5); b.drawImage(S.bough.cv, W - 190 - Math.round(cx * 0.2) + 6, Math.round(Math.sin(t * 0.8) * 1.4) - 2);
  }

  const INTRO = { len: WD + 2.6, walk: VI, shots: [
    { t0: 0, t1: 5.7, set: 'home', draw: shotHome },
    { t0: 4.5, t1: 9.1, set: 'fields', draw: shotRoad, wipe: 1.2, dir: 1 },
    { t0: 7.9, t1: N0 + 0.95, set: 'moor', draw: shotMoor, wipe: 1.2, dir: 1 },
    { t0: N0, t1: WD + 0.9, set: 'moor', draw: shotNight, fade: 0.95 },
    { t0: WD, t1: 99, set: 'woods', draw: shotWoods, fade: 0.9, glow: ['#fff0c0', 0.5] }] };
