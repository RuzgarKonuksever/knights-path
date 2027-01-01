/* story/sets/moor.js: the old stone on the moor (part of Film) */

  /* the old stone on the moor: painted in a dull daylight, graded for rain (0), night (1) and sunrise (2) */
  const MOOR = [[0.6, [0.78, 0.85, 0.96], [0, 4, 10]], [0.42, [0.34, 0.41, 0.66], [2, 4, 14]], [1.12, [1.22, 1.03, 0.78], [16, 8, 2]]], ROCKC = ['#26282c', '#34373a', '#45494b', '#595d5d', '#707371', '#8c8d87', '#a8a69b'];
  function* inMoor(S, k, p, x, y, sun) { for (let i = 0; i < 3; i++) { const q = grade(p, MOOR[i]); yield; S[k + i] = (i === 2 && sun ? edge(q, 1, 0, '#ffe0a0', sun) : i === 1 && sun ? edge(q, 1, 0, '#5a6c9c', sun * 0.5) : q).cv(x, y); yield; } }
  MAKE.moor = function* (S) {
    const w = Math.max(W, 440) + 230, x0 = -(w >> 1) - 50; yield* passArt(S, 'grey');
    S.sky0 = (yield* skyArt(w, FH, -10, 124, ['#39424e', '#434d59', '#4f5a66', '#5d6873', '#6c767f', '#7c858a', '#8c9394'])).cv(x0, 0);
    S.sky1 = (yield* skyArt(w, FH, -10, 128, ['#070b1a', '#0b1124', '#101931', '#17223e', '#202d4b', '#2b3957', '#374662'])).cv(x0, 0);
    S.sky2 = (yield* skyArt(w, FH, -10, 122, ['#4a6590', '#657a9c', '#8c93a4', '#bca9a0', '#e6c298', '#f8dc9c', '#fff0bc'], ['#7486a4', '#9d9ca2', '#cfb196', '#f2ca8c', '#ffe09a', '#fff2bc', '#fffbe4'], 104 - x0, 108, 230, 1.15)).cv(x0, 0);
    { const p = yield* rangeArt(w, 76, { base: 62, amp: 50, seed: 331, dir: 1, P: 520, off: 26, haze: 26, warp: 9, pal: { shade: '#59636b', mid: '#646e74', light: '#767e80', rim: '#8e9592', haze: '#8b9290', snow: '#c0c6c6', snowD: '#98a2a6' } }); yield* inMoor(S, 'far', p, x0, 58, 0.5); }
    { const p = new Px(w, 58), C = packs(['#3d473e', '#4b5546', '#5b6350', '#716f5e', '#7b6a72']); // moor hills with heather, a ring of old stones on one of them
      for (let l = 0; l < 3; l++) for (let x = 0; x < w; x++) { if ((x & 255) === 255) yield; const X = x + x0, y0 = Math.round([12, 24, 36][l] - 6 * Math.sin(X * [0.016, 0.021, 0.014][l] + l * 2) - 2.5 * Math.sin(X * 0.05 + l)); for (let y = Math.max(0, y0); y < 58; y++) { const v = fbm(x / 14, y / 3, 311 + l); p.set(x, y, C[y - y0 < 1 ? 2 : v > 0.62 ? 4 : tone(4, v * 0.9 - 0.02 + l * 0.05 - (y - y0) / 90, x, y)]); } }
      spr(p, -x0, 0, 1); for (const [sx, sy, sh] of [[66, 21, 8], [72, 20, 10], [79, 20, 9], [85, 21, 11], [92, 22, 7]]) { rect(sx, sy - sh, 3, sh + 2, '#5a5f5e'); rect(sx + 2, sy - sh, 1, sh + 2, '#8a8d86'); }
      rect(71, 9, 12, 2, '#5a5f5e');
      yield; hazed(p, 14, 70, '#868d8a', 0.55); yield* inMoor(S, 'hill', p, x0, 98, 0); }
    { const p = new Px(w, 152), r = rng(331), Y = 28; spr(p, -x0, -Y, 1); // the moor around him (scrolls one to one)
      bare(112, 148, 92, '#2b2826', '#5e574c', 336, -1);
      yield* meadowArt(p, (x) => 140 - Y + 1.5 * Math.sin((x + x0) * 0.05) - 4 * smooth(x + x0, 60, 140), 152, { cols: ['#333c2c', '#434d36', '#566043', '#6f7452'], seed: 333 });
      yield* pathArt(p, (x) => 148 - Y + Math.sin((x + x0) * 0.04), (x) => 163 - Y + Math.sin((x + x0) * 0.03 + 1), ['#3a332c', '#4a4138', '#5b5045', '#706353'], 335, false); yield;
      grassArt(p, 0, w, (x) => 141 - Y + 1.5 * Math.sin((x + x0) * 0.05), { cols: ['#333c2c', '#4e583c', '#747954'], h: 8, seed: 337 }); grassArt(p, 0, w, (x) => 166 - Y, { cols: ['#2c3426', '#475238', '#6a7050'], h: 6, seed: 339 });
      const xl = (y) => -45 + (148 - y) * 0.1 + 1.4 * Math.sin(y * 0.13) + 0.7 * Math.sin(y * 0.41), xr = (y) => -18 - (148 - y) * 0.055 + 1.1 * Math.sin(y * 0.17 + 1) + 0.6 * Math.sin(y * 0.5), st = (X) => 86 + Math.pow(Math.abs(X + 28.5) / 9, 2.2) * 6 + (X < -30 ? 3 : 0), C = packs(ROCKC); yield;
      for (let y = 84; y < 154; y++) for (let X = -50; X < -14; X++) { // the old standing stone: a dark side, a light side, weather cracks
        if (y < st(X) || X < xl(y) || X > xr(y)) continue; const u = (X - xl(y)) / (xr(y) - xl(y)), ridge = 0.46 + 0.16 * Math.sin(y * 0.07 + 0.5) + (n2(3, y / 5, 341) - 0.5) * 0.18; let l = u > ridge ? 0.62 - (u - ridge) * 0.25 : 0.27 + u * 0.12; l += (fbm(X / 4, y / 6, 345) - 0.5) * 0.36 - clamp((y - 128) / 120, 0, 0.2) + (y - st(X) < 2 ? 0.22 : 0);
        const ck = Math.abs(X + 30 + Math.sin(y * 0.22) * 3 + (y - 118) * 0.35) < 0.7 && y > 104 && y < 134 || Math.abs(X + 24 - (y - 100) * 0.5 + Math.sin(y * 0.6)) < 0.6 && y > 94 && y < 110; p.set(X - x0, y - Y, C[tone(7, ck ? l - 0.32 : l, X, y)]);
      }
      yield; for (let i = 0; i < 90; i++) { const X = -48 + r() * 30, low = r() < 0.45, y = low ? 150 - Math.pow(r(), 2) * 26 : st(X) + Math.pow(r(), 2.4) * 22; if (y >= st(X) && X > xl(y) && X < xr(y) - (low ? 6 : 0)) { spr(p, -x0, -Y, 1); rect(X, y, 1 + r() * 2, 1, ['#3f4d2e', '#54633a', '#6b7743'][(r() * 3) | 0]); } }   // moss
      spr(p, -x0, -Y, 1); stone(-54, 151, 9, 8, ROCKC); stone(-13, 150, 4, 3, ROCKC); stone(70, 146, 10, 9, ROCKC); stone(84, 147, 6, 5, ROCKC); stone(-150, 149, 12, 11, ROCKC);
      grassArt(p, -50 - x0, -14 - x0, () => 152 - Y, { cols: ['#333c2c', '#4e583c', '#747954'], h: 7, seed: 343 }); yield;
      for (let k = 0; k < 3; k++) { // the puddles mirror the sky
        const q = grade(p, MOOR[k]), wt = packs([['#434c56', '#525d68', '#6d7982'], ['#131c33', '#1b2843', '#31415f'], ['#8d7058', '#d8aa7c', '#ffe2aa']][k]); yield; if (k === 2) edge(q, 1, 0, '#ffe0a0', 0.75); else if (k) edge(q, 1, 0, '#5a6c9c', 0.35); yield;
        for (const [px, py, rw, rh] of PUDDLES) for (let y = Math.floor(py - rh - 2); y <= py + rh + 1; y++) for (let X = Math.floor(px - rw - 2); X <= px + rw + 2; X++) { const v = Math.hypot((X - px) / rw, (y - py) / rh) + (n2(X / 5, y / 2, 347) - 0.5) * 0.5; if (v < 0.9) q.set(X - x0, y - Y, wt[v < 0.62 && n2(X / 9, y * 1.7, 349) > 0.56 ? 2 : tone(2, 0.72 - v * 0.5, X, y)]); else if (v < 1.05) { const i = (y - Y) * q.w + X - x0; q.d[i] = blend(q.d[i], pack('#0a0a10'), 0.3); } }
        S['land' + k] = q.cv(x0, Y); yield;
      } }
    { const p = new Px(w + 130, 40), r = rng(351); grassArt(p, 0, p.w, () => 39, { cols: ['#1c221c', '#262e24', '#343d2e'], h: 18, seed: 353 }); spr(p, 0, 0, 1);
      for (let i = 0; i < 60; i++) { const x = r() * p.w, h = 14 + r() * 16, b = -2 - r() * 5; line(x, 40, x + b, 40 - h, '#262e24'); if (r() < 0.4) rect(x + b - 0.5, 38 - h, 2, 4, '#3c3028'); }
      yield* inMoor(S, 'fore', p, x0 - 65, 142, 0); }
    S.cl0 = (yield* cloudArt(w + 80, 90, { n: 18, y0: 0, y1: 56, len: 80, th: 20, flat: 0.75, lx: -0.2, ly: -0.5, seed: 361, tones: ['#333b46', '#3d4651', '#48525d', '#56606a', '#69737b'] })).cv(x0 - 40, -12); yield;
    S.cl1 = (yield* cloudArt(w + 80, 90, { n: 6, y0: 16, y1: 74, len: 44, th: 7, flat: 0.7, lx: 0.4, ly: -0.6, seed: 363, tones: ['#141c34', '#1c2742', '#273452', '#374564'] })).cv(x0 - 40, 0); yield;
    S.cl2 = (yield* cloudArt(w + 80, 100, { n: 9, y0: 14, y1: 84, len: 46, th: 8, flat: 0.7, lx: 0.45, ly: 0.6, seed: 365, tones: ['#8f90a8', '#bda6a8', '#e8bf9c', '#ffdf9e', '#fff4cc'] })).cv(x0 - 40, 0);
    S.mist0 = mist(512, 100, 146, '#8a9294', 0.62, 371); yield; S.mist1 = mist(512, 104, 146, '#2c3a58', 0.55, 373); yield; S.mist2 = mist(512, 100, 146, '#ffe2ac', 0.6, 375);
  };
  const PUDDLES = [[62, 160, 14, 2.7], [-78, 161, 13, 2.4], [106, 157, 13, 2.4], [158, 161, 18, 3]];
