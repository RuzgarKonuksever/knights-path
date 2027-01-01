/* story/ending.js: the film at the end, shot by shot (part of Film) */

  /* ================= the ending ================= */
  const mine = () => ({ K: LOOKS.hero, sword: heroSword() });
  /* 1. the storm over the Shadow Castle breaks up, the last windows go dark, morning comes, and two small figures walk down the road */
  function tiny(b, x, y, s, d, look) { // the two of them far away, walking to the left; s: 0 .. 1 their size
    const K = look.K, S = K.steel, h = Math.round(16 * s + 5), a = Math.sin(d) > 0 ? 1 : 0, w = Math.max(1, Math.round(h * 0.13)), hd = Math.max(2, Math.round(h * 0.28)), lg = Math.max(1, Math.round(h * 0.28)), lw = Math.max(1, Math.round(h * 0.11)), by = -h + hd, bh = h - hd - lg + 1; spr(b, x, y, -1);
    for (let i = 0; i < h - hd - Math.round(h * 0.12); i++) rect(-w - 1 - Math.round(i * 0.22), by + i, 2 + Math.round(i * 0.12), 1, i % 4 === 3 ? K.cape[1] : K.cape[0]);
    if (a) { rect(-w, -lg, lw, lg, K.leg[2]); rect(w, -lg, lw, lg, K.leg[1]); } else { rect(-lw + 1, -lg, lw, lg, K.leg[2]); rect(1, -lg, lw, lg, K.leg[1]); }
    rect(-w, by, w * 2 + 1, bh, K.coat[1]); rect(0, by, w + 1, bh, K.coat[0]); if (h > 9) { rect(-w, by, w * 2 + 1, Math.max(1, Math.round(h * 0.09)), S[1]); rect(-w, -lg - Math.round(h * 0.13), w * 2 + 1, 1, K.belt); rect(a ? 1 : -1, by + 1, lw, Math.round(h * 0.26), S[2]); }
    const hx = -(hd >> 1); rect(hx, -h, hd + 1, hd, S[1]); rect(hx + hd, -h, 1, hd, S[0]); if (h > 8) { rect(hx, -h, 1, hd, S[2]); rect(hx + hd - (hd >> 1), -h + (hd >> 1), (hd >> 1) + 1, 1, '#1a1a20'); } if (K.plume) rect(hx - 1, -h, 1, Math.max(1, hd - 2), K.plume[0]);
    const q = h / 21, X = Math.round(h * 0.55), l = Math.max(3, Math.round(8 * q)), th = Math.max(1, Math.round(3.4 * q)), lk = Math.max(1, Math.round(2.4 * q)), hs = Math.max(2, Math.round(4.4 * q)), top = -lk - th;   // Kitty trots ahead
    for (let i = 0; i < 1 + Math.round(4 * q); i++) dot(X - (i > 1 ? 1 : 0), top - i, i > 2 ? CAT.d : CAT.o); rect(X, top, l, th, CAT.o); if (th > 1) { rect(X, top, l, 1, CAT.l); for (let i = 2; i < l - 1; i += 3) dot(X + i, top + 1, CAT.d); }
    rect(X + a, -lk, 1, lk, CAT.d); rect(X + l - 1 - a, -lk, 1, lk, CAT.o); if (l > 5) { rect(X + 2 - a, -lk, 1, lk, CAT.o); rect(X + l - 3 + a, -lk, 1, lk, CAT.d); }
    rect(X + l - 1, top - hs + 2, hs, hs, CAT.o); dot(X + l - 1, top - hs + 1, CAT.o); if (hs > 2) dot(X + l - 2 + hs, top - hs + 1, CAT.o); if (hs > 3) { dot(X + l - 2 + hs, top - hs + 3, CAT.pupil); rect(X + l + hs - 3, top, 2, 1, CAT.w); }
  }
  function bolt(b, u, x, y0, y1, seed) { // the last lightning of the storm
    if (u < 0 || u > 0.3 || (u > 0.07 && u < 0.12)) return; const P = [[x, y0]]; for (let i = 1; i < 11; i++) P.push([x - i * 2.4 + (hash(seed + i) - 0.5) * 15, lerp(y0, y1, i / 10)]);
    const run = (Q, w, col, a) => { spr(b, 0, 0, 1); b.globalAlpha = a; for (let i = 1; i < Q.length; i++) line(Q[i - 1][0], Q[i - 1][1], Q[i][0], Q[i][1], col, w); b.globalAlpha = 1; }, a = clamp((0.3 - u) * 6, 0, 1), arm = [P[4], [P[4][0] + 9, P[4][1] + 9], [P[4][0] + 12, P[4][1] + 19], [P[4][0] + 20, P[4][1] + 27]];
    glow(b, x, y0 + 6, 90, '#a98cf0', 0.55 * a); run(P, 3, '#8a6fe0', 0.45 * a); run(P, 1, '#f6f0ff', a); run(arm, 1, '#c8b6ff', a * 0.8);
  }
  function shotCastle(b, t) {
    const S = prep('castle'), L = smooth(t, 2.5, 5.3), K = mine(), fl = Math.max(0, 1 - Math.abs(t - 1.06) * 7) + 0.7 * Math.max(0, 1 - Math.abs(t - 1.96) * 6), sy = Math.round(137 - 26 * smooth(t, 3, 7));
    const storm = (f) => { // the banks drift apart, let the light through, get thin and are gone
      for (const q of S.storm) { if (q.f !== f) continue; const e = easeInOut(clamp((t - 1.9 - q.v * 0.8) / (3.6 + q.v * 0.6), 0, 1)), a = 1 - smooth(e, 0.3, 0.9); if (a < 0.01) continue;
        const x = CX + Math.round(q[0].x - t * (f ? 2.4 : 1.4) + q.dir * e * (f ? 200 : 120)), y = Math.round(q[0].y - e * (f ? 34 : 20)); fade(b, a, () => b.drawImage(q[0].cv, x, y)); fade(b, a * smooth(t, 2.7, 4.3), () => b.drawImage(q[1].cv, x, y));
        const g = fl * clamp(1 - Math.abs(q.X + 40) / 190, 0.1, 1); if (g > 0.02) { b.globalCompositeOperation = 'lighter'; fade(b, g * 0.8, () => b.drawImage(q[0].cv, x, y)); b.globalCompositeOperation = 'source-over'; } } };   // lightning glows inside the clouds
    two(b, S, 'sky', L, 0, 0, 0); stars(b, t, 0.7 * wave(t, 1.8, 5), 0, 60); if (L > 0) sun(b, CX - 112, sy, 11, L, SUN);
    bolt(b, t - 0.95, CX - 34, 34, 128, 7); fade(b, L, () => b.drawImage(S.cl1.cv, Math.round(CX + S.cl1.x - t * 2), S.cl1.y)); storm(0); two(b, S, 'far', L, 0, 0, 0);
    if (L < 1) { const f = 0.13 * (1 - L); glow(b, CX + 54, 70, 80, '#9a50e0', f + f * 0.4 * Math.sin(t * 5)); }
    fade(b, 1 - L, () => drift(b, S.mist0, t * 5, 0, 1)); two(b, S, 'rock', L, 0, 0, 0);
    for (const v of S.win) { const o = v[2] + 1.1, k = 1 - smooth(t, o, o + 0.4); if (k > 0) { b.fillStyle = rgba('#d0a0ff', k); b.fillRect(CX + v[0], v[1], 2, 4); glow(b, CX + v[0] + 1, v[1] + 2, 7, '#a860f0', 0.6 * k); } }
    fade(b, L, () => drift(b, S.mist1, t * 3, 0, 1)); two(b, S, 'land', L, 0, 0, 0);
    const u = clamp((t - 2) / 5, 0, 1) * 0.92 + 0.03, r = ROADC(u); if (t > 2) cast(b, (e) => tiny(e, Math.round(CX + r[0]), Math.round(r[1]), u * u * 0.95, t * 9, K), { tint: 'rgba(34,20,56,' + (0.34 * (1 - L)).toFixed(2) + ')', rim: ['#ffe0a8', -1, 0, 0.6 * L], sh: [Math.round(r[1]), 1.5, 0.12, 0.34 * L], line: 'rgba(20,13,28,.6)' });
    storm(1); rain(b, t, 0.75 * (1 - smooth(t, 1.7, 3)), -44);
    rays(b, CX - 112, sy + 4, 330, -0.75, 0.15, 8, t, '#ffd49a', 0.4 * smooth(t, 3.8, 5.8)); birds(b, t - 3.8, CX + 120, 66, 6, -20, '#4a3a5a', 41);
    flash(b, t, 0.95, 0.24); flash(b, t, 1.85, 0.14);
    return { z: 1.2 - 0.2 * easeInOut(clamp(t / 5.4, 0, 1)), fx: CX + 60, fy: 100 };
  }

  /* 2. the way home through the farm land in the first light; Kitty rubs along his leg */
  const R0 = 5.6, VH = [[0, 25], [99, 25]];
  function shotBack(b, t) {
    const S = prep('fields'), u = t - R0, d = dist(VH, u), cx = 72 - d, y = 153, K = mine(), see = wave(u, 1.9, 4.3);
    put(b, S.sky2, cx, 0, 0.03); sun(b, Math.round(CX - 118 - cx * 0.03), Math.round(100 - u * 1.5), 10, 1, SUN); b.drawImage(S.cl2.cv, Math.round(CX + S.cl2.x + t * 1.6), S.cl2.y);
    put(b, S.hill2, cx, 0, 0.1); put(b, S.farm2, cx, 0, 0.3); sails(b, S, cx, 0.3, t, ['#e0b894', '#5e4038', '#f2c8a8', 0.6]); birds(b, u, CX + 90, 46, 7, -22, '#6a4f62', 51);
    put(b, S.near2, cx, 0, 0.78); put(b, S.road2, cx, 0, 1); rays(b, CX - 118 - cx * 0.03, 98, 300, -0.55, 0.35, 8, t, '#ffcf94', 0.36);
    const p = walk(d, 1, {}), look = { tint: 'rgba(255,170,120,.12)', rim: ['#ffdca4', -1, 0, 0.62], sh: [y, 1.9, 0.12, 0.36] }; p.wind = 0.28 + 0.1 * Math.sin(t * 1.5); p.hr = 0.2 * see; p.hdy = see > 0.5 ? 1 : 0; p.hdx = see > 0.5 ? 1 : 0;
    cast(b, (e) => man(e, CX + 6, y, -1, p, K, t), look);
    const near = smooth(u, 1.3, 2.3) * (1 - smooth(u, 3.7, 4.7)), q = trot(d + near * 9, 1, { ta: -1.5, tc: 0.18 }); q.arch = near * 1.6; q.hr = -0.22 * near; q.hx -= near; q.eye = near > 0.6 ? 1 : 0; q.ta += near * 0.35 * Math.sin(t * 3);
    cast(b, (e) => kitty(e, Math.round(CX - 26 + near * 18), y + 2, -1, q, save.look.kitty, t), look); heartsUp(b, u, [2.7], CX - 14, y - 22);
    motes(b, t, 26, 70, 165, '#ffe2b0', 0.7); put(b, S.fore2, cx, 0, 1.45);
  }

  /* 3. seen from behind: the winding road, straight into the sunrise */
  const R1 = 10.7;
  function shotAway(b, t) {
    const S = prep('road'), u = t - R1, K = mine(), g = 1 / (1 + Math.max(0, u - 0.5) * 0.2), s = 0.94 * g, y = 121 + 45 * g, d = 25 * u;
    put(b, S.sky, 0, 0, 0); sun(b, CX + 6, Math.round(103 - u * 1.6), 14, 1, SUN); b.drawImage(S.cl.cv, Math.round(CX + S.cl.x + t * 1.5), S.cl.y); put(b, S.far, 0, 0, 0); birds(b, u, CX - 50, 60, 6, 15, '#6e5268', 61); put(b, S.hills, 0, 0, 0); drift(b, S.mist, t * 3, 0, 1);
    rays(b, CX + 6, 100, 240, -2.9, -0.25, 7, t, '#ffd694', 0.15); put(b, S.near, 0, 0, 0);
    const X = CX + roadX(y), look = { tint: 'rgba(80,36,44,.16)', rim: ['#ffe0a0', 1, 0, 0.15 + 0.42 * g], rim2: ['#ffe0a0', -1, 0, 0.42 * g], sh: [Math.round(y), 0.12, 0.72, 0.36, '#2a1c22'], line: 'rgba(40,24,30,.55)' };
    cast(b, (e) => manBack(e, Math.round(X - 9 * s), Math.round(y), s, d, K, t), look); cast(b, (e) => kittyBack(e, Math.round(X + 15 * s), Math.round(y + 1), s * 1.06, d, save.look.kitty, t, smooth(u, 1.5, 1.8) * (1 - smooth(u, 3, 3.3))), look);
    glow(b, CX + 6, 104, 120, '#ffc27a', 0.22); motes(b, t, 26, 90, 165, '#ffe6b0', 0.7); put(b, S.fore, 0, 0, 0);
    return { z: 1 + 0.16 * easeInOut(clamp((u - 1.2) / 4, 0, 1)), fx: CX + 6, fy: 116 };
  }

  /* 4. the ledge above his cave: they watch the sun, Kitty curls up beside him */
  const R2 = 14.9;
  function shotLedge(b, t) {
    const S = prep('home'), u = t - R2, cx = 12, cy = -69, K = mine(), y = Math.round(62 - cy), sx = (X) => CX + X - cx, look = { tint: 'rgba(255,190,120,.1)', rim: ['#ffe2a8', 1, 0, 0.6], sh: null };
    homeBack(b, S, 1, cx, cy, t, 108 - 9 * smooth(u, 0, 9)); birds(b, u - 1, CX - 30, 74, 7, 13, '#7a6a74', 71); two(b, S, 'hill', 1, cx, cy, 1, 1);
    rays(b, CX + 95, 118, 280, 2.4, 3.6, 8, t, '#ffd694', 0.3);
    const hand = smooth(u, 3.5, 4), p = act([[0, 0.01, { hy: 4, hx: 0, nx: 10, ny: 10, fx: 12, fy: 9, ln: -1, ax: 4, ay: 12, bx: -4, by: 13, spread: 1 }], [1.5, 0.5, { hr: 0.16, ln: -2 }], [3.4, 0.5, { ax: -7.5, ay: 9.5 }], [4.6, 0.7, { hr: -0.04, ln: -1 }]], u, {});
    p.ny += Math.sin(t * 1.5) * 1.1; p.nx += Math.cos(t * 1.5) * 0.6; p.fy += Math.sin(t * 1.5 + 2) * 1.1; p.wind = 0.14 + 0.08 * Math.sin(t * 1.1); p.sl = Math.sin(t * 1.8) > 0.4 ? 1 : 0; if (hand > 0.9) { const s = Math.max(0, Math.sin(t * 1.9)); p.ax -= s * 1.6; p.ay += s * 0.5; }
    // Kitty walks up, turns once around herself, curls up against him and sleeps
    const vk = [[0.3, 26], [1.6, 26], [1.9, 0]], kd = dist(vk, u), X = -88 + kd, q = kact([[1.7, 0.3, { hr: 0.2, hy: -11 }], [2.1, 0.6, Object.assign({}, LOAF)], [2.95, 0.7, CURL]], u, trot(kd, clamp(speed(vk, u) / 26, 0, 1), { ta: -1.5, tc: 0.18 })); if (u > 3) { const br = Math.sin(t * 2.2) * 0.35 * smooth(u, 3, 3.7); q.rr += br; q.cr += br; }
    cast(b, (e) => kitty(e, sx(X), y - Math.round(2 * smooth(X, -70, -90)), 1, q, save.look.kitty, t), look);
    cast(b, (e) => man(e, sx(-32), y + 2, 1, p, K, t), look);
    heartsUp(b, u, [4.1, 5.6], sx(X), y - 14); motes(b, t, 30, 30, 170, '#ffeec0', 0.8);
    const e = easeInOut(clamp((u - 0.6) / 6.2, 0, 1)), n = clamp((W - 248) / 100, 0, 1); return { z: 1.7 - lerp(0.65, 0.55, n) * e, mx: lerp(-17, lerp(5, -5, n), e), fy: y - 6 };   // back to a wide view; on a narrow screen a bit wider and turned to the sun, so the tree, the two and the sun stay in the picture
  }
  const END = { len: 22.2, shots: [
    { t0: 0, t1: R0 + 1, set: 'castle', draw: shotCastle },
    { t0: R0, t1: R1 + 1.2, set: 'fields', draw: shotBack, fade: 1 },
    { t0: R1, t1: R2 + 1.1, set: 'road', draw: shotAway, wipe: 1.2, dir: -1 },
    { t0: R2, t1: 1e9, set: 'home', draw: shotLedge, fade: 1.1, glow: ['#ffe6b0', 0.55] }] };
