/* art/lands/north.js: the later lands: rocks, ice caves, the crypt, the swamp, burnt woods, the volcano */

/* ---------- the Northern Journey lands: boulders, caves and ice, the crypt, dead trees and reeds, burnt woods, the volcano and its forges ---------- */
function layRocks(o) {   // boulders along the foot of a near layer (snow caps or glowing veins)
  const P = o.P, L = layer(P, o.base - 60, o.base + 6), r = rng(o.seed), q = o.pal;
  for (let i = 0; i < o.n; i++) {
    const x = (i + 0.2 + r() * 0.6) * P / o.n, w = 14 + r() * 26, h = 10 + r() * 30, sd = (r() * 1e6) | 0, B = o.base;
    for (const off of [-P, 0, P]) {
      const X = x + off, rr = rng(sd); if (X < -w - 4 || X > P + w + 4) continue;
      poly([X - w, B, X - w * 0.8, B - h * 0.6, X - w * 0.3, B - h, X + w * 0.35, B - h * 0.9, X + w * 0.9, B - h * 0.45, X + w, B], q.body);
      poly([X - w, B, X - w * 0.8, B - h * 0.6, X - w * 0.3, B - h, X - w * 0.1, B - h * 0.55, X - w * 0.4, B], q.light);
      poly([X + w * 0.35, B - h * 0.9, X + w * 0.9, B - h * 0.45, X + w, B, X + w * 0.5, B], q.dark);
      if (q.cap) { poly([X - w * 0.8, B - h * 0.6, X - w * 0.3, B - h - 1, X + w * 0.35, B - h * 0.9 - 1, X + w * 0.6, B - h * 0.7, X - w * 0.2, B - h * 0.72], q.cap); line(X - w * 0.2, B - h * 0.72, X + w * 0.6, B - h * 0.7, q.capD); }
      if (q.vein) { let vx = X - w * 0.4, vy = B - h * 0.35; for (let k = 0; k < w; k++) { dot(vx, vy, k % 4 ? q.vein : q.veinL); vx += 1; vy += rr() < 0.5 ? 0 : rr() < 0.5 ? 0.7 : -0.7; } }
    }
  }
  return done(L, o);
}
function layCave(o) {   // a cave: the rock wall (far), the roof with stalactites, stalagmites (near) and glowing ice crystals
  const P = o.P, L = layer(P, o.top, o.bot), r = rng(o.seed), q = o.pal, rf = ridgeFn(o.seed + 3, P), roofY = (x) => Math.round(o.roof - 12 + rf(((Math.round(x) % P) + P) % P) * 24);
  if (o.wall) {
    rect(0, o.top, P, o.bot - o.top, q.body);
    for (let i = 0; i < P * 0.9; i++) rect(r() * P, o.top + r() * (o.bot - o.top), 2 + r() * 6, 1, r() < 0.5 ? q.light : q.dark);
    for (let i = 0; i < 7; i++) { let x = r() * P, y = o.roof + 30 + r() * (o.bot - o.roof - 70); for (let k = 0; k < 40; k++) { dot(x, y, k % 5 ? q.ice : q.iceL); x += r() * 2 - 0.4; y += r() * 2 - 1; } }
  }
  for (let x = 0; x < P; x++) { const y = roofY(x); rect(x, o.top, 1, y - o.top, q.dark); dot(x, y, q.light); if (bay(x, y) < 0.5) dot(x, y - 1, q.ice); }
  for (let i = 0; i < o.spikes; i++) {
    const x = r() * P, len = 8 + r() * (o.long || 30), w = 2 + r() * (o.wide || 4), ice = r() < 0.6;
    for (const off of [-P, 0, P]) {
      const X = x + off; if (X < -w - 2 || X > P + w + 2) continue; const y = roofY(X) - 2;
      poly([X - w, y, X + w, y, X + 0.5, y + len], q.dark); line(X - w * 0.5, y, X, y + len * 0.85, q.light);
      if (ice) { poly([X - w * 0.55, y + len * 0.5, X + w * 0.55, y + len * 0.5, X + 0.5, y + len + 3], q.ice); dot(X, y + len + 1, q.iceL); }
    }
  }
  for (let i = 0; i < (o.floor || 0); i++) {
    const x = r() * P, h = 14 + r() * 34, w = 4 + r() * 6;
    for (const off of [-P, 0, P]) {
      const X = x + off; if (X < -w - 2 || X > P + w + 2) continue;
      poly([X - w, o.bot, X + w, o.bot, X + 1, o.bot - h], q.dark); line(X - w * 0.6, o.bot - 1, X, o.bot - h * 0.9, q.light); line(X + 1, o.bot - h + 2, X + w * 0.4, o.bot - h * 0.4, q.ice);
    }
  }
  for (let i = 0; i < (o.crystals || 0); i++) {
    const x = 14 + r() * (P - 28), y = o.wall ? o.roof + 50 + r() * (o.bot - o.roof - 60) : o.bot - 2, n = 2 + ((r() * 3) | 0);
    for (let k = 0; k < 70; k++) { const a = r() * 6.28, d = 3 + r() * 13, px = x + Math.cos(a) * d, py = y - 5 + Math.sin(a) * d * 0.8; if (bay(px | 0, py | 0) < 0.45 - d * 0.025) dot(px, py, q.halo); }
    for (let k = 0; k < n; k++) {
      const cx = x + (k - n / 2) * 4 + r() * 2, ch = 6 + r() * 10, cw = 1.5 + r() * 1.5, lean = (k - n / 2) * 1.2;
      poly([cx - cw, y, cx + cw, y, cx + cw * 0.6 + lean, y - ch + 2, cx + lean, y - ch, cx - cw * 0.6 + lean, y - ch + 2], q.ice);
      line(cx - cw * 0.4, y - 1, cx + lean - 0.5, y - ch + 1, q.iceL); dot(cx + lean, y - ch, q.glow);
    }
  }
  return done(L, o);
}
function layIcePillars(o) {   // columns of old ice joining roof and floor
  const P = o.P, L = layer(P, 60, 300), r = rng(o.seed), q = o.pal;
  for (let i = 0; i < o.n; i++) {
    const x = (i + 0.3 + r() * 0.4) * P / o.n, w = 8 + r() * 10, pinch = 0.45 + r() * 0.3;
    for (let y = 60; y < 300; y++) {
      const ww = w * (1 - (1 - pinch) * Math.sin(Math.PI * (y - 60) / 240)), xa = Math.round(x - ww), xb = Math.round(x + ww);
      rect(xa, y, xb - xa, 1, q.body); dot(xa, y, q.light); rect(xa + 1, y, Math.max(1, Math.round(ww * 0.4)), 1, q.ice); dot(xb - 1, y, q.dark);
    }
    for (let k = 0; k < 5; k++) { const y = 80 + r() * 200; line(x - w * 0.5, y, x + w * 0.3, y + 3 + r() * 4, q.iceL); }
  }
  return done(L, o);
}
function layCrypt(o) {   // far: a vaulted hall; mid: pillars and niches full of skulls; near: the wall with torches and sealed tombs
  const P = o.P, r = rng(o.seed), q = o.pal;
  if (o.kind === 'far') {
    const L = layer(P, 80, 296);
    rect(0, 80, P, 216, q.body);
    for (let i = 0; i < P * 0.6; i++) rect(r() * P, 80 + r() * 216, 3 + r() * 6, 1, r() < 0.5 ? q.light : q.dark);
    for (let x = 0; x < P; x += 120) {
      const ax = x + 60, aw = 34, top = 160;
      rect(ax - aw, top, aw * 2, 296 - top, q.deep);
      for (let k = 0; k <= aw; k++) { const yy = top - Math.round(Math.sqrt(aw * aw - k * k) * 0.8); rect(ax - k, yy, 1, top - yy, q.deep); rect(ax + k, yy, 1, top - yy, q.deep); }
      for (let k = -aw - 3; k <= aw; k += 5) { const kk = Math.min(Math.abs(k + 1), aw + 3), yy = top - Math.round(Math.sqrt(Math.max(0, (aw + 3) * (aw + 3) - kk * kk)) * 0.8); rect(ax + k, yy - 2, 4, 3, q.light); }
      for (let k = 0; k < 3; k++) rect(ax - 20 + k * 16, 270 - k * 3, 10, 26 + k * 3, q.body);   // dim tombs deep inside
      rect(x + 2, 100, 14, 196, q.light); rect(x + 4, 100, 10, 196, q.body); rect(x, 96, 18, 5, q.light);
    }
    return done(L, o);
  }
  if (o.kind === 'mid') {
    const L = layer(P, 100, 298);
    for (let x = 0; x < P; x += 160) {
      const nx = x + 80;
      for (let row = 0; row < 3; row++) {
        const ny = 160 + row * 34; rect(nx - 30, ny, 60, 22, q.deep); rect(nx - 31, ny + 22, 62, 2, q.light);
        for (let k = 0; k < 5; k++) { const sx = nx - 24 + k * 12 + (r() - 0.5) * 2, sy = ny + 20; oval(sx, sy - 4, 3.5, 3, q.bone); dot(sx - 1, sy - 4, '#14110e'); dot(sx + 1.5, sy - 4, '#14110e'); rect(sx - 1, sy - 1, 3, 1, q.boneD); }
      }
      rect(x, 110, 22, 188, q.body); rect(x, 110, 4, 188, q.light); rect(x + 17, 110, 5, 188, q.dark); rect(x - 3, 106, 28, 6, q.light); rect(x - 3, 292, 28, 6, q.light);
      for (let k = 0; k < 6; k++) rect(x + 2, 120 + k * 30, 18, 1, q.dark);
      const cx = x + 22; for (let k = 0; k < 4; k++) line(cx, 112, cx + 6 + k * 5, 126 - k * 3, q.web); line(cx + 3, 114, cx + 12, 118, q.web); line(cx + 2, 120, cx + 9, 121, q.web);   // cobwebs
    }
    return done(L, o);
  }
  const L = layer(P, 150, 302), top = 168, props = [];
  rect(0, top, P, 302 - top, q.mortar);
  for (let y = top, row = 0; y < 300; y += 8, row++) { let x = row % 2 ? -9 : 0; while (x < P) { const w = 14 + ((r() * 9) | 0); rect(x + 1, y + 1, w - 1, 7, q.stone[(r() * 3) | 0]); rect(x + 1, y + 1, w - 1, 1, q.hi); x += w; } }
  rect(0, top - 6, P, 6, q.hi); rect(0, top - 1, P, 1, q.dark);
  for (let x = 40; x < P; x += 160) { rect(x - 16, 236, 32, 18, q.dark); rect(x - 15, 237, 30, 16, q.stone[1]); rect(x - 15, 237, 30, 1, q.hi); rect(x - 2, 240, 4, 10, q.dark); rect(x - 5, 243, 10, 3, q.dark); }   // sealed tombs
  for (let x = 120; x < P; x += 160) { props.push({ type: 'torch', x, y: 222 }); rect(x - 1, 224, 3, 2, q.iron); rect(x, 226, 1, 4, q.iron); }
  for (let x = 84; x < P; x += 320) for (let k = 0; k < 11; k++) rect(x + (k % 2), top + k * 4, 2, 3, q.iron);   // a hanging chain
  for (let x = 0; x < P; x++) for (let k = 0; k < 6; k++) if (bay(x, 294 + k) < k / 7) dot(x, 294 + k, q.dark);
  L.props = props;
  return done(L, o);
}
function deadTree(x, by, h, q, r, big) {
  const tw = Math.max(2, h * 0.07);
  poly([x - tw, by, x + tw, by, x + tw * 0.35, by - h, x - tw * 0.35, by - h], q.bark); line(x - tw * 0.6, by, x - tw * 0.2, by - h, q.barkL);
  const branch = (bx, byy, a, len, d) => {
    const ex = bx + Math.cos(a) * len, ey = byy + Math.sin(a) * len; line(bx, byy, ex, ey, q.bark, d > 1 ? 2 : 1);
    if (r() < 0.6) { const mx = bx + Math.cos(a) * len * 0.6, my = byy + Math.sin(a) * len * 0.6, ml = 4 + r() * (big ? 14 : 8); for (let k = 0; k < ml; k++) dot(mx + Math.sin(k * 0.7) * 0.6, my + k, q.moss); }   // hanging moss
    if (d > 0) { branch(ex, ey, a - 0.5 - r() * 0.3, len * 0.62, d - 1); if (r() < 0.7) branch(ex, ey, a + 0.4 + r() * 0.3, len * 0.55, d - 1); }
  };
  const n = big ? 4 : 3;
  for (let i = 0; i < n; i++) branch(x, by - h * (0.45 + i * 0.5 / n), -Math.PI / 2 + (i % 2 ? 1 : -1) * (0.6 + r() * 0.5), h * (0.28 + r() * 0.12), big ? 2 : 1);
  branch(x, by - h, -Math.PI / 2 + (r() - 0.5) * 0.4, h * 0.2, 1);
}
function layDeadTrees(o) {
  const P = o.P, L = layer(P, o.base - o.hMax - 30, o.base + 6), r = rng(o.seed), q = o.pal;
  for (let i = 0; i < o.n; i++) {
    const x = (i + 0.2 + r() * 0.6) * P / o.n, h = o.hMin + r() * (o.hMax - o.hMin), sd = (r() * 1e6) | 0;
    for (const off of [-P, 0, P]) { if (x + off < -h || x + off > P + h) continue; deadTree(x + off, o.base + 2, h, q, rng(sd), o.big); }
  }
  rect(0, o.base, P, 6, q.bark);
  return done(L, o);
}
function laySwampNear(o) {   // still pools, reed clumps with cattails and a fallen log
  const P = o.P, L = layer(P, 220, 302), r = rng(o.seed), q = { water: '#2e3a36', waterL: '#56685e', bank: '#33301f', reed: '#4a5a32', reedL: '#62744a', cat: '#5a3e26', log: '#3a3226', logL: '#4e4434' };
  for (let i = 0; i < 4; i++) {
    const x = (i + 0.5) * P / 4 + (r() - 0.5) * 60, w = 40 + r() * 50, y = 293 + r() * 4;
    for (const off of [-P, 0, P]) { const X = x + off; oval(X, y, w + 2, 6, q.bank); oval(X, y, w, 4.5, q.water); line(X - w * 0.6, y - 1, X - w * 0.1, y - 1, q.waterL); line(X + w * 0.2, y + 1, X + w * 0.5, y + 1, q.waterL); }
  }
  { const x = P * 0.62, y = 296; poly([x - 50, y, x - 46, y - 8, x + 40, y - 10, x + 46, y - 2, x + 40, y + 2], q.log); line(x - 46, y - 7, x + 40, y - 9, q.logL); oval(x + 43, y - 5, 3, 5, q.logL); }
  for (let i = 0; i < 50; i++) {
    const cx = r() * P, n = 3 + ((r() * 5) | 0);
    for (let k = 0; k < n; k++) {
      const x = cx + (r() - 0.5) * 14, h = 12 + r() * 26, lean = (r() - 0.5) * 6, sd = r();
      for (const off of [-P, 0, P]) { const X = x + off; if (X < -10 || X > P + 10) continue; line(X, 300, X + lean, 300 - h, sd < 0.5 ? q.reed : q.reedL); if (sd < 0.22) { rect(X + lean - 1, 300 - h + 1, 2, 5, q.cat); dot(X + lean, 300 - h - 1, q.reed); } }
    }
  }
  return done(L, o);
}
function layBurntNear(o) {   // charred trunks with glowing cracks, some still burning
  const P = o.P, L = layer(P, 120, 302), r = rng(o.seed), props = [], q = { bark: '#1e1614', barkL: '#2e2420', ember: '#c8501e', emberL: '#f0a040' };
  for (let i = 0; i < 6; i++) {
    const x = (i + 0.3 + r() * 0.4) * P / 6, h = 70 + r() * 90, w = 5 + r() * 5, broken = r() < 0.5;
    poly([x - w, 302, x + w, 302, x + w * 0.6, 302 - h, x - w * 0.6, 302 - h], q.bark); line(x - w * 0.7, 300, x - w * 0.4, 302 - h, q.barkL);
    if (broken) poly([x - w * 0.6, 302 - h, x + w * 0.6, 302 - h, x + w * 0.2, 302 - h - 8, x - w * 0.1, 302 - h - 3], q.bark);
    else { line(x, 302 - h * 0.7, x + 18, 302 - h * 0.85, q.bark, 2); line(x, 302 - h * 0.5, x - 16, 302 - h * 0.62, q.bark, 2); }
    for (let k = 0; k < 5; k++) { let ex = x - w * 0.5 + r() * w, ey = 300 - r() * h * 0.8; for (let j = 0; j < 6; j++) { dot(ex, ey, j % 2 ? q.ember : q.emberL); ey -= 1; ex += r() < 0.5 ? 0 : r() < 0.5 ? 1 : -1; } }
    props.push(r() < 0.7 ? { type: 'fire', x: Math.round(x), y: Math.round(302 - h - (broken ? 2 : 0)), s: 1.2 } : { type: 'smoke', x: Math.round(x), y: Math.round(302 - h) });
  }
  for (let x = 0; x < P; x++) for (let k = 0; k < 6; k++) if (bay(x, 294 + k) < k / 7) dot(x, 294 + k, q.bark);
  L.props = props;
  return done(L, o);
}
function layVolcano(o) {   // the volcano: a glowing crater, lava streams and a plume of smoke
  const P = o.P, L = layer(P, 96, 272), r = rng(o.seed), q = { body: '#2a1c1c', light: '#3a2622', rim: '#5a3020', lava: '#c8501e', lavaL: '#f09040', haze: '#5a2418' }, cx = Math.round(P * 0.45), peak = 128, base = 268;
  for (let y = peak - 32; y < peak + 6; y++) for (let x = cx - 44; x < cx + 44; x++) { const k = 1 - Math.hypot((x - cx) / 44, (y - peak) / 32); if (k > 0 && bay(x, y) < k * 0.4) dot(x, y, q.haze); }
  for (let x = 0; x < P; x++) {
    const d = Math.abs(x - cx), cone = d < 22 ? peak + (22 - d) * 0.12 : peak + (d - 22) * 0.42, hills = base - 8 - 6 * Math.sin((x / P) * Math.PI * 6) - 3 * Math.sin(x * 0.05), y = Math.round(Math.min(cone, hills));
    rect(x, y, 1, 272 - y, q.body); dot(x, y, d < 70 ? q.rim : q.light);
  }
  rect(cx - 20, peak, 40, 2, q.lava); rect(cx - 15, peak, 30, 1, q.lavaL);
  for (let s = 0; s < 3; s++) { let x = cx - 9 + s * 9, y = peak + 2; const dir = s === 1 ? 0.15 : s === 0 ? -0.42 : 0.42; while (y < base - 12) { dot(x, y, y % 3 ? q.lava : q.lavaL); y += 1; x += dir * (1 + (r() - 0.5) * 0.8); } }
  L.props = [{ type: 'smoke', x: cx - 6, y: peak - 4, big: true }, { type: 'glow', x: cx, y: peak, r: 44 }];
  return done(L, o);
}
function layForge(o) {   // forge halls with smoking chimneys, glowing furnace mouths and anvils
  const P = o.P, L = layer(P, 150, 296), r = rng(o.seed), props = [], q = { body: '#241c1c', light: '#32282a', dark: '#18120f', roof: '#1e1616', fire: '#e0702a', fireL: '#f8c060', iron: '#141010' };
  for (let i = 0; i < 3; i++) {
    const x = Math.round((i + 0.15 + r() * 0.2) * P / 3), w = Math.round(70 + r() * 40), h = Math.round(46 + r() * 24), top = 292 - h;
    rect(x, top, w, h, q.body); rect(x, top, 3, h, q.light); rect(x + w - 5, top, 5, h, q.dark);
    poly([x - 6, top, x + w + 6, top, x + w * 0.5, top - 22], q.roof); line(x - 6, top, x + w * 0.5, top - 22, q.light);
    const chx = Math.round(x + w * 0.72); rect(chx, top - 40, 9, 40, q.dark); rect(chx - 1, top - 42, 11, 3, q.light); props.push({ type: 'smoke', x: chx + 4, y: top - 44, big: true });
    const fx = Math.round(x + w * 0.3), fy = 274;
    rect(fx - 9, fy - 14, 18, 16, q.iron); for (let k = 0; k <= 9; k++) { const yy = fy - 14 - Math.round(Math.sqrt(81 - k * k) * 0.6); rect(fx - k, yy, 1, fy - 13 - yy, q.iron); rect(fx + k, yy, 1, fy - 13 - yy, q.iron); }
    rect(fx - 6, fy - 12, 12, 13, q.fire); rect(fx - 4, fy - 8, 8, 9, q.fireL); props.push({ type: 'glow', x: fx, y: fy - 6, r: 30 });
    for (let k = 0; k < 3; k++) rect(x + w * 0.55 + k * 8, top + 12, 4, 6, '#a8481e');
    rect(x + w + 10, 284, 14, 4, q.iron); rect(x + w + 14, 288, 6, 6, q.iron); rect(x + w + 8, 282, 18, 2, '#3a3030');
  }
  for (let x = 0; x < P; x++) for (let k = 0; k < 6; k++) if (bay(x, 290 + k) < k / 7) dot(x, 290 + k, q.dark);
  L.props = props;
  return done(L, o);
}
