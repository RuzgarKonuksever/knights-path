/* story/sets/fields.js: the farm land he crosses (part of Film) */

  /* the farm land he crosses: painted in a golden morning, graded grey for the wind and rain (1) and rosy for the way home (2) */
  const FARM = { wall: '#d6c49c', wallD: '#ad9a78', timber: '#54402e', door: '#5c4431', thatch: '#a88a52', thatchD: '#7d6640', thatchL: '#c8aa6c', win: '#7a5a3a', stone: '#94897a', millWall: '#cfc0a0', millWallD: '#a2947a', roofD: '#4a3a2c' };
  const GREY = [0.42, [0.7, 0.77, 0.86], [2, 6, 12]], ROSE = [0.92, [0.98, 0.84, 0.86], [14, 4, 18]];
  function* inLights(S, k, p, x, y, sun) { S[k + 0] = p.cv(x, y); yield; S[k + 1] = grade(p, GREY).cv(x, y); yield; S[k + 2] = (sun ? edge(grade(p, ROSE), -1, 0, '#ffd9a0', sun) : grade(p, ROSE)).cv(x, y); yield; }
  MAKE.fields = function* (S) {
    const w = Math.max(W, 440) + 200, x0 = -(w >> 1); yield* passArt(S, 'dawn');
    S.sky0 = (yield* skyArt(w, FH, 0, 116, ['#5f86ac', '#7598b2', '#93abb4', '#b8bfac', '#dbcf9f', '#f0dca0', '#fae9b6'], ['#86a2b4', '#a5b5b0', '#c9c6a4', '#e8d598', '#f8e4a2', '#fff0bc', '#fffadc'], 100 - x0, 66, 210, 1)).cv(x0, 0);
    S.sky1 = (yield* skyArt(w, FH, 0, 120, ['#4b5563', '#566170', '#64707c', '#737e87', '#838c91', '#939a9b', '#a0a5a3'])).cv(x0, 0);
    S.sky2 = (yield* skyArt(w, FH, 0, 116, ['#3c4a78', '#5a5f8c', '#8477a0', '#b48e9e', '#dda790', '#f4c78e', '#ffe2a6'], ['#5a5c86', '#85749a', '#b88c98', '#e6a886', '#fac884', '#ffe49a', '#fff8d4'], -118 - x0, 104, 230, 1.1)).cv(x0, 0);
    { const p = new Px(w, 60), q = packs(['#8c9a8e', '#9aa594', '#adb09a', '#c6c0a0']); // far hills
      for (let x = 0; x < w; x++) for (let l = 0; l < 2; l++) { const X = x + x0, y0 = Math.round(l ? 24 - 7 * Math.sin(X * 0.017 + 2) - 3 * Math.sin(X * 0.043) : 12 - 9 * Math.sin(X * 0.011 + 0.4) - 3 * Math.sin(X * 0.031 + 1)); for (let y = Math.max(0, y0); y < 60; y++) p.set(x, y, q[clamp((l ? 0 : 1) + (y - y0 < 1 ? 2 : bay(x, y) < 0.5 - (y - y0) / 14 ? 1 : 0), 0, 3)]); }
      yield; hazed(p, 10, 44, '#e6d8b0', 0.8); yield* inLights(S, 'hill', p, x0, 76, 0); }
    { // rolling fields with hedges, cottages and the windmill
      const p = new Px(w, 106), r = rng(77), F = [[22, 5, 0.013, 0, ['#8c9250', '#9ba05a', '#b4b36a']], [28, 5, 0.019, 2, ['#c0a052', '#d0b160', '#e2c878']], [36, 5, 0.015, 4, ['#74843e', '#85944a', '#a2ab5c']], [44, 4, 0.021, 1, ['#b08f4a', '#c4a458', '#dabc70']], [53, 4, 0.017, 3, ['#65753a', '#768544', '#929c54']]], tops = F.map((f) => (x) => 32 + f[0] - f[1] * Math.sin((x + x0) * f[2] + f[3]) - 2 * Math.sin((x + x0) * f[2] * 2.7 + f[3])), props = [];
      for (const [i, f] of F.entries()) { const C = packs(f[4]); for (let x = 0; x < w; x++) { const y0 = Math.round(tops[i](x)); for (let y = Math.max(0, y0); y < 106; y++) p.set(x, y, C[y === y0 ? 2 : tone(3, 0.42 + (fbm(x / 16, y / 3, 101 + i) - 0.5) * 0.9 + (i % 2 && (y - y0) % 3 === 0 ? -0.22 : 0), x, y)]); }
        spr(p, 0, 0, 1); for (let x = 0; x < w; x += 1.6) { if (n2(x / 24, i, 107) < 0.4) continue; const s = 1.1 + r() * (1 + i * 0.5), y = tops[i](x); disc(x, y - s * 0.3, s, '#4c5a34'); dot(x + 0.6, y - s, '#7f8a48'); } yield;
        const Q = packs(['#3c4c2e', '#4d5f34', '#66763c', '#8d9450', '#b8b264']);
        const it = [[], [['mill', 60]], [['tree', -190, 23], ['cot', -150, 24, 11], ['tree', -128, 18], ['cot', 128, 22, 10], ['tree', 146, 20]], [['tree', 4, 20], ['cot', -48, 28, 13], ['tree', -72, 27], ['tree', 200, 29]], [['cot', 92, 34, 15], ['tree', 118, 34], ['tree', 66, 20], ['cot', -230, 34, 15], ['tree', -204, 36], ['tree', 262, 34]]][i];
        for (const t of it) { const x = t[1] - x0, y = tops[i](x) + 3; if (t[0] === 'mill') windmill(x, y, FARM, r, props); else if (t[0] === 'tree') leafy(p, x, y, t[2], Q, ['#4a3a2c', '#7a6244'], 1, t[1] + 300); else cottage(Math.round(x - t[2] / 2), Math.round(y), t[2], t[3], FARM, r, props); yield; } }
      S.props = props.map((q) => ({ type: q.type, x: q.x + x0, y: q.y + 56 })); yield* inLights(S, 'farm', p, x0, 56, 0.5); }
    { // by the road: a fence, haystacks, a tree
      const p = new Px(w + 60, 72), r = rng(83), X = x0 - 30, q = { grassD: '#56632f', hay: '#c9a858', hayD: '#9c7e40', hayL: '#e2c67a', wood: '#5e4a36', woodL: '#8b7252' }; spr(p, -X, 0, 1);
      for (let x = X; x < X + p.w; x++) { const h = 2 + 2 * Math.sin(x * 0.05) + r() * 2; rect(x, 66 - h, 1, 12, r() < 0.5 ? '#5e6e36' : '#6e7d40'); }
      const Q = packs(['#36452a', '#475a31', '#5f7039', '#869048', '#b9b462']), bk = ['#43352a', '#7a6146'];
      fence(-60, 68, 9, q); haystack(74, 68, 0.9, q, r); haystack(94, 69, 0.65, q, r); fence(122, 68, 12, q); fence(-250, 68, 10, q); yield; leafy(p, -96 - X, 69, 66, Q, bk, 1, 411); yield; leafy(p, 276 - X, 69, 60, Q, bk, 1, 413); yield; leafy(p, -290 - X, 69, 52, Q, bk, 1, 415); yield;
      yield* inLights(S, 'near', p, X, 74, 0.6); }
    { const p = new Px(w + 90, 48), X = x0 - 45; // the road under his feet
      yield* meadowArt(p, (x) => 7 + Math.sin((x + X) * 0.06), 48, { cols: ['#4d5c2c', '#5f6e34', '#76823e', '#9a9a4e'], seed: 111 }); yield* pathArt(p, () => 13, () => 31, ['#7d674a', '#94795a', '#ab8f68', '#c4a97c'], 113, true); yield; grassArt(p, 0, p.w, () => 8, { cols: ['#4d5c2c', '#6a7838', '#9a9a4e'], h: 6, seed: 115 }); grassArt(p, 0, p.w, () => 33, { cols: ['#4d5c2c', '#6a7838', '#9a9a4e'], h: 5, seed: 116 });
      yield* inLights(S, 'road', p, X, 132, 0); }
    { const p = new Px(w + 170, 40), X = x0 - 85, r = rng(121); // ripe wheat close to the camera
      grassArt(p, 0, p.w, () => 39, { cols: ['#3c4420', '#565a2a', '#7a7434'], h: 17, seed: 123 }); spr(p, 0, 0, 1);
      for (let i = 0; i < p.w * 0.5; i++) { const x = r() * p.w; if (n2(x / 30, 1, 125) < 0.45) continue; const h = 14 + r() * 13, b = (r() - 0.5) * 6; line(x, 40, x + b, 40 - h, '#8a7434'); rect(x + b - 0.5, 40 - h - 4, 1.6, 5, r() < 0.5 ? '#c9a452' : '#b08c42'); dot(x + b, 40 - h - 5, '#e2c678'); }
      yield* inLights(S, 'fore', p, X, 142, 0); }
    S.cl0 = (yield* cloudArt(w + 60, 80, { n: 7, y0: 16, y1: 60, len: 34, th: 11, flat: 0.45, lx: 0.45, ly: -0.6, seed: 131, tones: ['#b9b6a4', '#d6ccab', '#f0e2b8', '#fff4d2', '#fffbea'] })).cv(x0 - 30, 4);
    S.cl1 = (yield* cloudArt(w + 60, 96, { n: 16, y0: 6, y1: 66, len: 74, th: 22, flat: 0.7, lx: -0.2, ly: -0.5, seed: 133, tones: ['#39424f', '#454f5c', '#535e6a', '#646e78', '#7a8389'] })).cv(x0 - 30, -14);
    S.cl2 = (yield* cloudArt(w + 60, 90, { n: 9, y0: 16, y1: 76, len: 46, th: 8, flat: 0.7, lx: -0.5, ly: 0.7, seed: 135, tones: ['#6a608e', '#927aa0', '#c48f9c', '#f0b48e', '#ffdca0'] })).cv(x0 - 30, 6);
  };
