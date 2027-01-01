/* story/sets/castle.js: the Shadow Castle in the storm and in the morning (part of Film) */

  /* the Shadow Castle on its crag: in the stormy night (0) and in the first morning light (1) */
  const STORM = [[['#1a1529', '#241c36', '#302645', '#3e3256', '#4f4068'], ['#5a4d78', '#7e6488', '#ac7b8c', '#dc9f86', '#ffd09a']], [['#15101f', '#1e172c', '#292039', '#372b4b', '#4a3a60'], ['#41365c', '#5e4a70', '#865f7c', '#bb8482', '#f2b68c']]];
  const NIGHT = [0.9, [0.5, 0.46, 0.66], [2, 0, 8]], DAWN = [0.95, [1.05, 0.9, 0.92], [18, 8, 14]];
  MAKE.castle = function* (S) {
    const w = Math.max(W, 440) + 70, x0 = -(w >> 1), dual = function* (k, p, x, y, sun) { S[k + 0] = edge(grade(p, NIGHT), 1, 0, '#6a4e94', sun * 0.6).cv(x, y); yield; S[k + 1] = edge(grade(p, DAWN), -1, 0, '#ffd2a0', sun).cv(x, y); yield; };
    S.sky0 = (yield* skyArt(w, FH, -6, 140, ['#0b0814', '#120d1f', '#1b132c', '#251a3a', '#312248', '#3f2c55', '#4e3862'])).cv(x0, 0);
    S.sky1 = (yield* skyArt(w, FH, -6, 134, ['#33406e', '#4f5284', '#776a96', '#a9839c', '#d9a094', '#f5c490', '#ffe2a8'], ['#4c5080', '#75688e', '#a8808e', '#dc9c84', '#f8c182', '#ffdf98', '#fff6cc'], -112 - x0, 122, 230, 1.15)).cv(x0, 0);
    { const p = yield* rangeArt(w, 70, { base: 58, amp: 44, seed: 501, dir: -1, P: 460, haze: 24, pal: { shade: '#4a4460', mid: '#575070', light: '#6b6284', rim: '#8a7c9c', haze: '#7c7094' } }); yield* dual('far', p, x0, 74, 0.4); }
    { const p = new Px(w, 172), r = rng(511), Y = 0, X = (x) => x - x0; // the crag and the castle on it
      const crag = (x) => { const u = x + x0; return Math.round(curve([[-140, 172], [-70, 150], [-34, 128], [-14, 116], [8, 110], [90, 108], [112, 118], [126, 140], [150, 158], [230, 170]], u) + (n2(x / 7, 1, 513) - 0.5) * 7 + (n2(x / 2.4, 1, 514) - 0.5) * 3) - Y; };
      const T0 = [[62, 15, 50, 25], [38, 20, 42, 23], [16, 14, 60, 19], [86, 13, 64, 20], [2, 9, 76, 14], [99, 9, 80, 13], [27, 8, 55, 13], [78, 7, 57, 12]]; // towers behind and in front: x, width, top, roof
      spr(p, -x0, -Y, 1); const body = ['#2c2838', '#38334a', '#464058', '#5a5270'], tw = ([x, wd, top, rf]) => {
        rect(x, top, wd, 116 - top, body[1]); rect(x, top, Math.ceil(wd * 0.3), 116 - top, body[2]); rect(x, top, 1, 116 - top, body[3]); rect(x + wd - Math.ceil(wd * 0.28), top, Math.ceil(wd * 0.28), 116 - top, body[0]);
        for (let i = 0; i < wd * 2.2; i++) { const bx = x + 1 + r() * (wd - 3), by = top + 4 + r() * (108 - top); rect(bx, by, 2 + r() * 2, 1, r() < 0.5 ? body[0] : body[2]); }
        rect(x - 1, top - 2, wd + 2, 3, body[2]); rect(x - 1, top + 1, wd + 2, 1, body[0]);
        if (rf) { poly([x - 2, top - 2, x + wd + 2, top - 2, x + wd / 2 + 0.5, top - 2 - rf], '#241f30'); poly([x - 2, top - 2, x + wd * 0.42, top - 2, x + wd / 2 + 0.5, top - 2 - rf], '#3c3450'); line(x + wd / 2, top - 2 - rf, x + wd / 2, top - 7 - rf, body[1]); } else for (let k = -1; k < wd + 1; k += 3) rect(x + k, top - 5, 2, 3, body[2]); };
      T0.slice(0, 4).forEach(tw); rect(0, 84, 108, 40, body[1]); for (let i = 0; i < 120; i++) rect(r() * 104, 87 + r() * 34, 2 + r() * 3, 1, r() < 0.55 ? body[0] : body[2]); for (let k = 0; k < 108; k += 5) rect(k, 80, 3, 4, body[2]); rect(0, 84, 108, 1, body[3]); T0.slice(4).forEach(tw);
      rect(42, 98, 13, 22, body[0]); for (let k = 0; k <= 6; k++) { const a = Math.round(Math.sqrt(42 - k * k)); rect(48 - k, 98 - a, 1, a, body[0]); rect(48 + k, 98 - a, 1, a, body[0]); } rect(44, 96, 9, 24, '#120f1a'); for (let k = 0; k < 9; k += 3) rect(45 + k, 95, 1, 10, body[1]); rect(38, 92, 3, 28, body[2]); rect(56, 92, 3, 28, body[0]);
      S.win = []; for (const [x, wd, top] of T0) for (let k = 0; k < 3; k++) { const y = top + 7 + k * (11 + r() * 5); if (y < 104 && r() < 0.86 && (y < 78 || x < 12 || x > 90)) { const wx = Math.round(x + wd / 2 - 1 + (r() - 0.5) * wd * 0.35); rect(wx, y, 2, 4, '#17131f'); S.win.push([wx, y, 0.6 + r() * 2.6]); } }
      yield* rockArt(p, 0, 100, w, 172, (x, y) => y >= crag(x), { cols: ['#1f1b28', '#2a2536', '#363045', '#443c56', '#564c6a', '#6d6182'], sx: 12, sy: 11, lx: -0.8, ly: -0.6, seed: 515, l: (x, y) => -clamp((y - crag(x)) / 160, 0, 0.3) });
      yield; yield* dual('rock', p, x0, Y, 0.85); }
    { const p = new Px(w, 132), Y = 48, C = ['#2a2834', '#363442', '#454354', '#58556a'], r = rng(521); // the land in front with the road that leads away to the left
      yield* meadowArt(p, (x) => 86 - 10 * smooth(x + x0, -60, 70) + 4 * Math.sin((x + x0) * 0.024), 132, { cols: C, seed: 523 }); spr(p, -x0, -Y, 1);
      for (let i = 0; i <= 200; i++) { const q = ROADC(i / 200); oval(q[0], q[1], q[2] * 1.3, Math.max(1, q[2] * 0.42), i % 7 ? '#7d7288' : '#8c8096'); } for (let i = 0; i < 60; i++) { const q = ROADC(r()); dot(q[0] + (r() - 0.5) * q[2] * 2, q[1] + (r() - 0.5) * q[2] * 0.5, r() < 0.5 ? '#635a70' : '#a59ab0'); }
      for (const [x, y, h, s] of [[-128, 150, 46, 1], [-164, 156, 62, 2], [132, 146, 50, 3], [168, 158, 70, 4], [92, 140, 24, 5]]) bare(x, y, h, '#1f1c27', '#4a4459', s + 530, s % 2 ? -1 : 1);
      grassArt(p, 0, w, () => 131, { cols: ['#14121c', '#1f1c2a', '#2e2a3c'], h: 12, seed: 527 }); yield* dual('land', p, x0, Y, 0.6); }
    S.storm = []; // the storm: single banks behind the castle (0) and before it (1), each in the dark and in the first light, so that they can tear apart
    for (const [f, X, y, len, th] of [[0, -190, 50, 58, 16], [0, -118, 40, 66, 18], [0, -46, 56, 62, 15], [0, 30, 42, 72, 18], [0, 102, 54, 60, 16], [0, 178, 42, 66, 18],
      [1, -216, 34, 72, 25], [1, -160, 14, 84, 24], [1, -104, 42, 76, 24], [1, -44, 20, 88, 27], [1, 14, 44, 74, 24], [1, 78, 18, 88, 26], [1, 140, 42, 76, 25], [1, 208, 26, 80, 25]]) {
      const i = S.storm.length, q = { f, X, dir: X < 40 ? -1 : 1, v: hash(i + 5) }, w2 = Math.ceil(len * 2.9), sd = 541 + i * 7;
      for (const l of [0, 1]) { const p = new Px(w2, Math.ceil(th * 2.6)); bankArt(p, w2 / 2, th * 1.4, len, th, rng(sd), packs(STORM[f][l]), l ? { lx: -0.55, ly: 0.6, flat: 0.75, seed: sd } : { lx: 0.1, ly: -0.55, flat: 0.75, seed: sd }); q[l] = p.cv(Math.round(X - w2 / 2), Math.round(y - th * 1.4)); yield; }
      S.storm.push(q);
    }
    S.cl1 = (yield* cloudArt(w + 60, 100, { n: 8, y0: 14, y1: 84, len: 44, th: 7, flat: 0.7, lx: -0.5, ly: 0.7, seed: 545, tones: ['#6d5f8c', '#99789c', '#cf9294', '#f6bb8a', '#ffe0a4'] })).cv(x0 - 30, 0);
    S.mist0 = mist(512, 108, 146, '#3a2e4e', 0.7, 551); yield; S.mist1 = mist(512, 106, 146, '#f2bfa0', 0.6, 553);
  };
  const ROADC = (u) => { const y = lerp(117, 166, Math.pow(u, 1.15)); return [48 - 26 * Math.sin(u * 5.2) * (0.25 + u) - u * 62, y, 1.6 + u * u * 9]; };   // the road down from the castle gate: x, y, half width
