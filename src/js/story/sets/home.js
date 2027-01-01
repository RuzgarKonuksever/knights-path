/* story/sets/home.js: how a set is painted bit by bit, and his home: the hill with the cave (part of Film) */

  /* ---------- the sets: every one is painted in small steps (see prep), only when the film comes near it ---------- */
  const SETS = {}, MAKE = {};
  function prep(name, ms, key) { // paint a set: for ms milliseconds, or only until the layer `key` is there, or (without both) to the end
    let s = SETS[name]; if (!s) { s = SETS[name] = { art: {}, done: false }; s.gen = MAKE[name](s.art); }
    const t0 = performance.now();
    while (!s.done && !(key && s.art[key]) && (ms == null || performance.now() - t0 < ms)) if (s.gen.next().done) { s.done = true; s.gen = null; }
    return s.art;
  }

  /* his home: a rocky hill with a cave and a ledge on top, a wide land behind it. Painted twice: before the sun (0) and in its light (1) */
  const HOME = [
    { sky: ['#12182f', '#1a213f', '#272c52', '#3b3a62', '#584a6e', '#7d5d77', '#a8757c', '#d0937c', '#edb884'], warm: ['#171d36', '#232849', '#38365c', '#564a6c', '#7e6075', '#b07a78', '#dc9a78', '#f4bd82', '#ffe0a0'],
      far: { shade: '#3b3b60', mid: '#454268', light: '#584c72', rim: '#8d6a80', haze: '#7d6079' }, far2: { shade: '#2f3355', mid: '#383a5c', light: '#474263', rim: '#6d5672', haze: '#5f5170' },
      wood: ['#232a47', '#2a3150', '#363a59'], near: ['#151b30', '#1b2238', '#262c42'], road: ['#5a5270', '#4a4563'], mist: '#8b7189', rock: ['#12142a', '#1b1d36', '#262842', '#33334e', '#42405c', '#574f68'],
      in: ['#07070f', '#0b0b16', '#11111e', '#191827', '#232132'], grass: ['#141c2c', '#1b2636', '#243142', '#303c4c'], path: ['#2a2a40', '#35334a', '#423d54', '#524a60'], cloud: ['#4a4468', '#6a5676', '#966c80', '#c98a80', '#f0b48a'], fore: ['#0a0e1c', '#0f1424', '#151b2c'], bark: '#1a1a2c', barkL: '#2c2a40', barkD: '#101120' },
    { sky: ['#3d5a86', '#547099', '#7488a5', '#9aa0a9', '#bfb3a2', '#dcc499', '#f0d59a', '#fae4aa', '#fff2c8'], warm: ['#5b7598', '#8092a6', '#a7a9a4', '#cdb99a', '#e6c68c', '#f0cb86', '#f6d084', '#fbd78a', '#ffe096'],
      far: { shade: '#7680a0', mid: '#8b8ea6', light: '#b3a6a6', rim: '#f5d8a8', haze: '#dcc4a6' }, far2: { shade: '#5d7088', mid: '#6f8090', light: '#a09c92', rim: '#eccd98', haze: '#c4b69c' },
      wood: ['#41574f', '#506556', '#87895f'], near: ['#24332e', '#2f4036', '#5a6540'], road: ['#d8c096', '#b39c7a'], mist: '#f0dcb4', rock: ['#2b2a33', '#3d3a41', '#544e4e', '#70665c', '#93846c', '#c3a97e'],
      in: ['#0b0a10', '#121019', '#1c1822', '#2c252b', '#43372f'], grass: ['#2e3d28', '#405230', '#5e6c38', '#8c8a48'], path: ['#6a5640', '#836c4e', '#a28860', '#c4a876'], cloud: ['#a3a0ac', '#c8b6ae', '#ead0ae', '#fbe6b8', '#fff6d8'], fore: ['#141c18', '#1d281f', '#2a3626'], bark: '#3c3029', barkL: '#8a6e4c', barkD: '#241d1c' }
  ];
  const HX = -62, HTOP = [[-260, 22], [-196, 26], [-150, 40], [-116, 52], [-86, 60], [-40, 62], [-27, 66], [-20, 80], [-16, 100], [-9, 122], [2, 138], [22, 147], [60, 150], [300, 154]];
  MAKE.home = function* (S) {
    const w = Math.max(W, 440) + 60, x0 = -(w >> 1), Y0 = -80, h = FH - Y0;
    for (let v = 0; v < 2; v++) {
      const q = HOME[v];
      S['sky' + v] = (yield* skyArt(w, h, 0, 200, q.sky, q.warm, 96 - x0, 188, 250, v ? 1.1 : 0.9)).cv(x0, Y0);
      S['far' + v] = (yield* rangeArt(w, 90, { base: 74, amp: 52, seed: 211, dir: 1, haze: 30, warp: 3, pal: q.far })).cv(x0, 52);
      S['mid' + v] = (yield* rangeArt(w, 60, { base: 44, amp: 30, seed: 223, dir: 1, haze: 18, warp: 4, pal: q.far2 })).cv(x0, 86);
      { // the wooded valley with a pale road winding away through it
        const p = new Px(w, 70), hf = (x) => 26 - 7 * Math.sin((x + x0) * 0.021 + 1) - 4 * Math.sin((x + x0) * 0.047), road = (y) => { const k = (y - 22) / 38; return [118 - x0 + Math.sin(k * 7.5 + 0.6) * (4 + k * 30) - k * 26, 1.4 + k * k * 8]; };
        yield* woods(p, w, hf, 60, { pal: q.wood, seed: 31, h: 6, grow: 0.16, skip: (x, y) => { const a = road(y); return Math.abs(x - a[0]) < a[1] / 2 + 3; } });
        spr(p, 0, 0, 1);
        for (let y = 22; y < 62; y++) { const [rx, wd] = road(y); if (y > hf(rx) + 1) { rect(rx - wd / 2 - 1, y, wd + 2, 1, q.wood[0]); rect(rx - wd / 2, y, Math.max(1, wd), 1, q.road[0]); rect(rx + wd / 2 - 1, y, 1, 1, q.road[1]); } }
        S['wood' + v] = p.cv(x0, 100); yield;
      }
      { // the hill: rock, the cave, grass on top, the path that leads out
        const p = new Px(w, h), X = (x) => x + x0, nz = (x) => (n2(x / 6, 0, 71) - 0.5) * 5 + (n2(x / 2.3, 0, 72) - 0.5) * 2, top = []; for (let x = 0; x < w; x++) top.push(Math.round(curve(HTOP, X(x)) + (X(x) < 0 ? nz(x) : nz(x) * 0.2)) - Y0);
        const FLOOR = 148 - Y0, arch = (x) => { const u = (X(x) - HX) / 34; return Math.abs(u) >= 1 ? 999 : FLOOR - Math.pow(1 - Math.pow(Math.abs(u), 2.6), 0.5) * (56 + (n2(x / 5, 2, 75) - 0.5) * 9); };
        yield* rockArt(p, 0, 0, w, FLOOR + 8, (x, y) => y >= top[x] && y < FLOOR + 3 && X(x) < 30, { cols: q.rock, sx: 13, sy: 10, lx: v ? 0.95 : 0.6, ly: -0.55, seed: 5, bend: (x, y) => smooth(X(x), -112, -140) * smooth(Math.abs(y + Y0 - 70), 26, 6) * (n2(x / 13, 3, 77) - 0.5) * 17, l: (x, y) => { const ax = (X(x) - HX) / 40, ed = 1 - clamp(Math.abs(y - arch(x)) / 5, 0, 1); return clamp((X(x) + 60) / 260, -0.18, 0.2) - clamp((y - top[x]) / 260, 0, 0.18) + (Math.abs(ax) < 1 ? ed * (X(x) > HX ? -0.12 : 0.22) : 0); } });
        for (let x = 0; x < w; x++) for (let y = Math.round(arch(x)); y < FLOOR + 2; y++) {   // the dark inside: lighter towards the opening's lit side
          const d = Math.min(1, (y - arch(x)) / 14), u = (X(x) - HX) / 34, l = (1 - d) * 0.25 + clamp(0.15 - u * 0.75, 0, 0.75) * clamp(1 - (u + 1) * 0.6, 0, 1) + (y > FLOOR - 5 ? 0.2 : 0) + (n2(x / 4, y / 3, 81) - 0.5) * 0.3;
          p.set(x, y, pack(q.in[tone(5, l, x, y)]));
        }
        yield;
        const gy = (x) => Math.max(top[x], FLOOR - 1 + (X(x) > 0 ? (X(x)) * 0.02 : 0));
        yield* meadowArt(p, (x) => gy(Math.round(clamp(x, 0, w - 1))), h, { cols: q.grass, seed: 91, l: (x, y) => clamp((X(x) + 40) / 300, -0.16, 0.14) - (y - FLOOR) / 120 });
        yield* pathArt(p, (x) => FLOOR - 1 + clamp((X(x) + 90) / 60, 0, 1) * 1.5, (x) => FLOOR - 4 + smooth(X(x), HX - 34, HX + 16) * (13 + Math.sin(X(x) * 0.03) * 1.5), q.path, 95, false);
        grassArt(p, 0, w, (x) => top[x], { cols: q.grass, h: 5, seed: 97 });   // grass and moss on the rock
        for (let x = 0; x < w; x++) if (X(x) < -14) { const d = 1 + Math.round(n2(x / 5, 4, 99) * 4); for (let k = 0; k < d; k++) if (k < 2 || bay(x, k) < 0.6) p.set(x, top[x] + k, pack(q.grass[k ? 1 : X(x) > -80 ? 3 : 2])); }
        spr(p, -x0, -Y0, 1); const r = rng(12);
        for (let i = 0; i < 9; i++) { const vx = HX - 30 + i * 7.4 + r() * 3, vy = arch(Math.round(vx - x0)) + Y0; if (vy < 200) for (let k = 0, x = vx; k < 5 + r() * 9; k++) { x += (r() - 0.5) * 0.9; dot(x, vy + k - 3, q.grass[(r() * 3) | 0]); } }   // hanging plants over the opening
        for (const [bx, by, bw, bh] of [[-22, 149, 11, 11], [-9, 150, 7, 6], [-101, 150, 9, 9], [70, 153, 6, 5], [150, 156, 9, 7]]) stone(bx, by, bw, bh, q.rock);
        crooked(-104, 55, q, rng(8));   // the wind-bent pine up on the ledge
        S['hill' + v] = p.cv(x0, Y0); yield;
      }
      { const p = new Px(w, 60); spr(p, -x0, 0, 1); const r = rng(44); // close to the camera: ferns and grass
        for (let i = 0; i < 17; i++) { const x = x0 + (i + r()) * w / 17; if (Math.abs(x + 10) < 62) continue; fern(x, 60, 11 + r() * 9, [q.fore[1], q.fore[2]]); }
        grassArt(p, 0, w, () => 59, { cols: q.fore, h: 13, seed: 45 }); S['fore' + v] = p.cv(x0, 122); }
      S['cl' + v] = (yield* cloudArt(w + 80, 120, { n: 9, y0: 14, y1: 104, len: 44, th: 8, flat: 0.7, lx: 0.5, ly: v ? 0.5 : 0.85, seed: 61, tones: q.cloud })).cv(x0 - 40, -34);
      S['mist' + v] = mist(512, 104, 140, q.mist, 0.75, 63); yield;
      S['mista' + v] = mist(512, 118, 152, q.mist, 0.6, 67); yield;
    }
  };
  function stone(x, by, w, h, C) {   // a boulder lying in the grass
    poly([x - w, by, x - w * 0.9, by - h * 0.5, x - w * 0.4, by - h, x + w * 0.3, by - h * 0.95, x + w * 0.85, by - h * 0.55, x + w, by], C[2]);
    poly([x + w * 0.05, by - h * 0.96, x + w * 0.3, by - h * 0.95, x + w * 0.85, by - h * 0.55, x + w, by, x + w * 0.45, by - h * 0.3], C[4]);
    poly([x - w, by, x - w * 0.9, by - h * 0.5, x - w * 0.5, by - h * 0.35, x - w * 0.3, by], C[1]); line(x - w * 0.4, by - h, x + w * 0.3, by - h * 0.95, C[5]);
  }
  function crooked(x, by, q, r) {   // an old pine bent by the wind: a leaning trunk with flat pads of needles
    const pts = [[0, 0], [3, -10], [2, -20], [7, -30], [14, -38]];
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], t = 6 - i; line(x + a[0], by + a[1], x + b[0], by + b[1], q.bark, t); line(x + a[0] + t / 2, by + a[1], x + b[0] + t / 2, by + b[1], q.barkL); }
    line(x + 2, by - 20, x - 12, by - 27, q.bark, 2); line(x + 5, by - 27, x + 22, by - 29, q.bark, 2); line(x, by, x - 6, by + 3, q.bark, 2); line(x + 2, by, x + 8, by + 3, q.bark, 2);
    for (const [px, py, rx, ry] of [[-14, -29, 13, 4], [24, -31, 13, 4], [12, -40, 17, 5], [18, -47, 11, 4], [2, -34, 10, 4]]) {
      oval(x + px, by + py + 1, rx, ry, q.near[0]); oval(x + px + 1, by + py, rx * 0.92, ry * 0.8, q.near[1]);
      for (let i = 0; i < rx * 5; i++) { const a = r() * 6.283, d = Math.sqrt(r()), dx = Math.cos(a) * d * rx, dy = Math.sin(a) * d * ry; dot(x + px + dx, by + py + dy, dy < -ry * 0.1 && dx > -rx * 0.4 ? q.near[2] : q.near[r() < 0.5 ? 0 : 1]); }
      for (let i = 0; i < rx; i++) dot(x + px + (r() - 0.5) * rx * 2, by + py + ry * (0.6 + r() * 0.5), q.near[0]);
    }
  }
