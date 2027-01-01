/* art/lands/keep.js: Stone Keep: towers, walls, battlements */

/* ---------- Stone Keep pieces ---------- */
function castleSil(cx, base, k, q, r) {
  const TW = [[-66, 14, 64, 1], [-44, 10, 50, 0], [-18, 22, 92, 1], [10, 12, 62, 0], [30, 16, 78, 1], [54, 12, 54, 1]];
  rect(cx - 70 * k, base - 34 * k, 140 * k, 34 * k, q.body);
  for (let x = -70; x < 70; x += 4) rect(cx + x * k, base - 37 * k, 2 * k, 3 * k, q.body);
  for (const t of TW) {
    const x = cx + t[0] * k, w = t[1] * k, h = t[2] * k;
    rect(x, base - h, w, h, q.body); rect(x, base - h, 1, h, q.light);
    if (t[3]) { poly([x - 2 * k, base - h, x + w + 2 * k, base - h, x + w / 2, base - h - w * 1.15], q.roof || q.body); line(x - 2 * k, base - h, x + w / 2, base - h - w * 1.15, q.light); line(x + w / 2, base - h - w * 1.15, x + w / 2, base - h - w * 1.15 - 4 * k, q.light); }
    else for (let xx = 0; xx < w; xx += 3 * k) rect(x + xx, base - h - 2 * k, 2 * k, 2 * k, q.body);
    for (let i = 0; i < 3; i++) if (r() < 0.65) rect(x + 2 + r() * (w - 4), base - h + 6 * k + r() * (h - 14 * k), 1, 2, q.win);
  }
}
function layCastleFar(o) {
  const P = o.P, L = layer(P, 120, 280), r = rng(o.seed), q = o.pal;
  for (let x = 0; x < P; x++) { const y = Math.round(266 - 10 * Math.max(0, Math.cos(((x - 330) / 260) * Math.PI)) - 3 * Math.sin((x / P) * Math.PI * 6)); rect(x, y, 1, 280 - y, q.body); }
  castleSil(330, 258, o.k || 1.15, q, r);
  castleSil(700, 268, 0.55, q, r);
  return done(L, o);
}
function tower(x, w, top, base, q, r, opts) {
  rect(x, top, w, base - top, q.body); rect(x, top, 3, base - top, q.light); rect(x + w - 6, top, 6, base - top, q.dark);
  for (let i = 0; i < w * 2; i++) { const bx = x + 2 + r() * (w - 4), by = top + 4 + r() * (base - top - 6); rect(bx, by, 3 + r() * 3, 1, r() < 0.6 ? q.dark : q.light); }
  rect(x - 2, top - 2, w + 4, 3, q.light); rect(x - 2, top + 1, w + 4, 1, q.dark);
  if (opts.roof) { poly([x - 3, top - 2, x + w + 3, top - 2, x + w / 2, top - 2 - w * 1.1], q.roof); line(x - 3, top - 2, x + w / 2, top - 2 - w * 1.1, q.roofL); line(x + w / 2, top - 3 - w * 1.1, x + w / 2, top - 10 - w * 1.1, q.dark); }
  else for (let xx = -2; xx < w + 2; xx += 6) rect(x + xx, top - 7, 4, 5, q.body);
  for (let i = 0; i < 2; i++) { const wy = top + 14 + i * 28; if (wy + 8 > base - 10) break; rect(x + w / 2 - 1.5, wy, 3, 6, q.win); dot(x + w / 2 - 0.5, wy - 1, q.win); }
  if (opts.banner) { const bx = x + w / 2 - 4, by = top + 6; rect(bx, by, 8, 24, q.banner); rect(bx, by, 8, 1, q.trim); rect(bx + 3, by + 6, 2, 8, q.trim); rect(bx + 1, by + 9, 6, 2, q.trim); poly([bx, by + 24, bx + 8, by + 24, bx + 8, by + 28, bx + 4, by + 25, bx, by + 28], q.banner); }
}
function layKeepMid(o) {
  const P = o.P, L = layer(P, 120, 292), r = rng(o.seed);
  const q = o.q || { body: '#2b323f', light: '#363f4f', dark: '#222832', win: '#d29a52', roof: '#232934', roofL: '#3a4354', banner: '#5a2825', trim: '#8e6f3e' };
  rect(0, 240, P, 52, q.body);
  for (let x = 0; x < P; x += 8) rect(x, 234, 5, 6, q.body);
  for (let i = 0; i < P / 3; i++) rect(r() * P, 242 + r() * 46, 3 + r() * 4, 1, r() < 0.6 ? q.dark : q.light);
  rect(0, 240, P, 1, q.light);
  tower(70, 38, 168, 292, q, r, { roof: true, banner: true });
  tower(300, 30, 196, 292, q, r, {});
  tower(520, 44, 150, 292, q, r, { roof: true });
  tower(760, 32, 182, 292, q, r, { banner: true });
  return done(L, o);
}
function layKeepWall(o) {
  const P = o.P, L = layer(P, 196, 302), r = rng(o.seed), props = [];
  const q = o.q || { stone: ['#474b54', '#50545d', '#42464e'], hi: '#5d626b', mortar: '#2f3238', snow: '#c9ced6', snowD: '#98a0ab', slit: '#15181d', iron: '#26272a', banner: '#5c2622', bannerD: '#45201d', trim: '#9a7a44' };
  const top = 214;
  rect(0, top, P, 300 - top + 2, q.mortar);
  for (let y = top, row = 0; y < 300; y += 7, row++) {
    let x = row % 2 ? -8 : 0;
    while (x < P) { const w = 12 + ((r() * 8) | 0), col = q.stone[(r() * 3) | 0]; rect(x + 1, y + 1, w - 1, 6, col); rect(x + 1, y + 1, w - 1, 1, q.hi); if (r() < 0.12) line(x + 3, y + 2, x + 6, y + 5, q.mortar); x += w; }
  }
  for (let x = 0; x < P; x += 16) { rect(x, top - 9, 10, 9, q.stone[1]); rect(x, top - 9, 10, 1, q.hi); rect(x + 9, top - 8, 1, 8, q.mortar); if (q.snow) { rect(x, top - 11, 10, 2, q.snow); dot(x + 2 + ((r() * 6) | 0), top - 12, q.snow); rect(x, top - 9, 10, 1, q.snowD); } }
  if (q.snow) { rect(0, top, P, 2, q.snow); rect(0, top + 2, P, 1, q.snowD); }
  for (let x = 40; x < P; x += 160) { rect(x, 232, 3, 14, q.slit); rect(x - 1, 231, 5, 1, q.hi); rect(x - 1, 246, 5, 1, q.hi); }
  for (let x = 120; x < P; x += 320) {
    const bx = x - 7, by = 222; rect(bx, by, 14, 34, q.banner); rect(bx + 10, by, 4, 34, q.bannerD); rect(bx - 1, by - 1, 16, 2, q.iron);
    rect(bx, by + 3, 14, 1, q.trim); rect(bx + 6, by + 9, 2, 12, q.trim); rect(bx + 3, by + 12, 8, 2, q.trim);
    poly([bx, by + 34, bx + 14, by + 34, bx + 14, by + 39, bx + 10, by + 35, bx + 7, by + 40, bx + 3, by + 35, bx, by + 39], q.banner);
  }
  for (let x = 80; x < P; x += 160) { rect(x - 1, 252, 3, 2, q.iron); rect(x, 254, 1, 4, q.iron); props.push({ type: o.torch || 'torch', x, y: 250 }); }
  for (let x = 0; x < P; x++) for (let k = 0; k < 6; k++) if (bay(x, 294 + k) < k / 7) dot(x, 294 + k, '#25282e');
  L.props = props;
  return done(L, o);
}
