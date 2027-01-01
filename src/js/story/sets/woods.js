/* story/sets/woods.js: trunks that pass by, and the edge of the Misty Woods (part of Film) */

  /* trunks that pass close to the camera and carry the film from one land into the next (they hide the seam) */
  const PASS = { dawn: [['#1a1614', '#2a211b', '#3b2e24', '#51402f', '#6f5a3e', '#9a7f55'], '#566234', 0.9, 461], grey: [['#121519', '#1a1e23', '#252a2e', '#33393c', '#464d4e', '#5e6666'], '#3a4638', 0.6, 463], rose: [['#1c151c', '#2b1f27', '#3e2c32', '#573f3e', '#7b5b4c', '#b48a62'], '#5a5a3a', -0.9, 465] };
  function* passArt(S, k) { const q = PASS[k], p = yield* trunkArt(44, FH, q[3], q[0], q[1], q[2]); S.pass = p.cv(-44, 0); yield; }

  /* the edge of the Misty Woods: the sun stands behind the trees */
  MAKE.woods = function* (S) {
    const w = Math.max(W, 440) + 200, x0 = -(w >> 1) + 30, firs = (p, X, list, pal) => { for (const [x, by, h, s] of list) { spr(p, x - X, by, -1); pine(0, 0, h, pal, rng(s), true); } }, row = (n, a, b, by, h0, h1, seed) => { const r = rng(seed), l = []; for (let i = 0; i < n; i++) l.push([lerp(a, b, (i + r() * 0.8) / n), by + r() * 5, lerp(h0, h1, r()), (r() * 1e6) | 0]); return l; };
    S.sky = (yield* skyArt(w, FH, -20, 128, ['#7f9aa8', '#96aaac', '#b4bba9', '#d3cda6', '#ecdca8', '#f9e8b4'], ['#a3b2a8', '#c2c4a4', '#e2d5a0', '#f6e2a0', '#fff0ba', '#fffbe0'], 92 - x0, 70, 190, 1.2)).cv(x0, 0);
    const T1 = ['#93a497', '#a3b19c', '#c6c79c'], T2 = ['#5f7868', '#6f8770', '#a5aa74'], T3 = ['#2f443b', '#3d5445', '#7f8a4e'], bk = { trunk: '#4a4034' };
    { const p = new Px(w, 136); firs(p, x0, row(22, -60, w / 2 + 40, 128, 44, 78, 401), Object.assign(T1.slice(), { trunk: '#93a497' })); firs(p, x0, row(12, -w / 2, -60, 126, 18, 40, 402), Object.assign(T1.slice(), { trunk: '#93a497' })); hazed(p, 84, 132, '#f2e4b4', 0.85); S.t1 = p.cv(x0, 4); yield; }
    { const p = new Px(w, 146); firs(p, x0, row(15, -6, w / 2 + 40, 140, 76, 118, 403), Object.assign(T2.slice(), { trunk: '#56604e' })); firs(p, x0, row(6, -w / 2, -110, 138, 34, 62, 404), Object.assign(T2.slice(), { trunk: '#56604e' })); yield; hazed(p, 98, 150, '#ead9a8', 0.8); yield; edge(p, 1, 0, '#fff0b8', 0.4); S.t2 = p.cv(x0, 4); yield; }
    { const p = new Px(w + 40, 156); firs(p, x0 - 20, [[34, 150, 128, 1], [78, 152, 170, 2], [128, 151, 150, 3], [176, 153, 190, 4], [222, 152, 160, 5], [262, 152, 180, 6], [-196, 150, 92, 7], [-240, 151, 120, 8]], Object.assign(T3.slice(), bk)); const r = rng(405); spr(p, 20 - x0, 0, 1); for (let x = -260; x < w / 2 + 60; x++) { const k = smooth(x, -30, 40) + (x < -150 ? 1 : 0), h = k * (13 + 5 * Math.sin(x * 0.09) + 4 * Math.sin(x * 0.23 + 1) + r() * 3); if (h > 1) { rect(x, 150 - h, 1, h + 6, '#2f443b'); if (r() < 0.5) dot(x, 150 - h, '#5d6f45'); } }
      yield; hazed(p, 118, 176, '#b9b487', 0.5); yield; edge(p, 1, 0, '#ffe9a8', 0.42); S.t3 = p.cv(x0 - 20, 0); yield; }
    { const p = new Px(w, 60), Y = 126, r = rng(411); // the ground: a path from the open meadow in under the trees
      yield* meadowArt(p, (x) => 15 + 3 * Math.sin((x + x0) * 0.03) - 2 * smooth(x + x0, 20, 90), 60, { cols: ['#2e3f2a', '#43582f', '#647338', '#98984a', '#c9b965'], seed: 413, l: (x, y) => 0.2 - smooth(x + x0, -10, 110) * 0.42 - (y - 15) / 160 });
      yield* pathArt(p, (x) => 21 + 2 * Math.sin((x + x0) * 0.025), (x) => 36 + 2 * Math.sin((x + x0) * 0.021 + 1), ['#4c3f30', '#675641', '#8a7452', '#b39a6c'], 415, false);
      for (let i = 0; i < p.d.length; i++) if (p.d[i]) { const X = i % w + x0, k = smooth(X, 10, 130) * 0.5; if (k > 0.02) p.d[i] = blend(p.d[i], pack('#1c2a28'), Math.floor(k * 6 + bay(X, i / w | 0)) / 6); }   // shade under the trees
      spr(p, -x0, -Y, 1); for (let i = 0; i < 26; i++) { const x = -20 + r() * 250; fern(x, 146 + r() * 3, 7 + r() * 7, ['#33492f', '#587040']); }
      stone(52, 149, 12, 9, ['#2a3230', '#38423c', '#4b574b', '#5f6b57', '#7c8463', '#a5a275']); stone(-150, 146, 8, 6, ['#3a4038', '#4c5246', '#646a56', '#7e8265', '#a09c74', '#cbbf8a']);
      for (let i = 0; i < 7; i++) { const x = 20 + r() * 160; rect(x, 150 + r() * 2, 1, 3, '#cbbfa6'); rect(x - 1, 149, 3, 1, '#a5502f'); dot(x, 148, '#c46a40'); }
      grassArt(p, 0, w, () => 40, { cols: ['#24331f', '#3c4f2a', '#78803c'], h: 8, seed: 417 }); S.land = p.cv(x0, Y); yield; }
    for (const [k, X, wd, sd] of [['trunkA', 112, 22, 421], ['trunkB', 196, 30, 423]]) S[k] = (yield* trunkArt(wd, FH, sd, ['#15191a', '#1f2523', '#2c332d', '#3f4538', '#5d5c44', '#8a7d55'], '#4e6034', 0.9)).cv(X - wd, 0);
    { const p = new Px(w + 160, 60), r = rng(431), X = x0 - 80; spr(p, -X, 0, 1); grassArt(p, 0, p.w, () => 59, { cols: ['#0f1713', '#17211a', '#223023'], h: 14, seed: 433 }); for (let i = 0; i < 26; i++) fern(X + r() * p.w, 60, 14 + r() * 14, ['#131d17', '#22301f']); S.fore = p.cv(X, 122); yield; }
    { const p = new Px(190, 74), r = rng(437); spr(p, 0, 0, 1); for (let k = 0; k < 6; k++) { let x = 190 - k * 16, y = -4 + k * 2; for (let i = 0; i < 46 - k * 3; i++) { x -= 2.1; y += 0.35 + i * 0.024 + k * 0.05; line(x, y, x - 2, y + 0.5, '#1a1f1b'); const n = 4 + (46 - i) * 0.12; for (let j = 0; j < 3; j++) line(x, y, x - 2 - r() * 4, y + n * (0.4 + r() * 0.6), j ? '#1d2a22' : '#2c3b2a'); } } S.bough = p.cv(0, 0); yield; }
    S.mist0 = mist(512, 86, 142, '#fff0c4', 0.8, 441); yield; S.mist1 = mist(512, 112, 150, '#f0e2b4', 0.6, 443); yield; S.mist2 = mist(512, 120, 178, '#f4e8c4', 0.55, 445);
  };
  /* a tree trunk close by: long bark plates, moss on one side, light on the other */
  function* trunkArt(w, h, seed, cols, moss, lx) {
    const p = new Px(w * 2, h), hw = (y, s) => w * (0.72 + 0.05 * Math.sin(y * 0.031 + seed) + 0.03 * Math.sin(y * 0.11 + s) + Math.pow(clamp((y - h * 0.72) / (h * 0.28), 0, 1), 2) * 0.24), C = packs(cols), n = C.length, M = packs([moss, mix(moss, '#0a0f0a', 0.35), mix(moss, '#d8d080', 0.25)]);
    for (let y = 0; y < h; y++) { const l = w - hw(y, 1), r = w + hw(y, 4); for (let x = Math.ceil(l); x < r; x++) {
      const u = (x - l) / (r - l), g = Math.sin(u * 19 + Math.sin(y * 0.05 + u * 5) * 1.5 + n2(u * 6, y / 24, seed) * 5), v = 0.4 + (u - 0.5) * lx * 0.62 + (g > 0.72 ? -0.26 : g < -0.55 ? 0.1 : 0) + (h2(x, y >> 1, seed) - 0.5) * 0.2 - (Math.abs(Math.sin(y * 0.09 + u * 11 + n2(u * 7, y / 9, seed + 3) * 6)) < 0.13 ? 0.2 : 0);
      const e = lx > 0 ? 1 - u : u, ms = n2(u * 3, y / 26, seed + 9) + (e - 0.58) * 1.1 + smooth(e, 0.78, 0.98) * 0.36; p.d[y * p.w + x] = ms > 0.8 ? M[(h2(x, y, seed) * 3) | 0] : C[tone(n, u > 0.93 && lx > 0 || u < 0.07 && lx < 0 ? v + 0.25 : v, x, y)]; } if ((y & 31) === 31) yield; }
    return p;
  }
