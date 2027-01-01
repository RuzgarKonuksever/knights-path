/* art/lands/village.js: Harvest Village: cottages, the windmill, haystacks, fences */

/* ---------- Harvest Village pieces ---------- */
function cottage(x, by, w, h, q, r, props) {
  const rh = Math.round(w * 0.45), mid = x + Math.round(w * 0.5);
  rect(x, by - h, w, h, q.wall); rect(x + w - 3, by - h, 3, h, q.wallD);
  for (let i = 0; i < 8; i++) dot(x + 1 + r() * (w - 2), by - h + 1 + r() * (h - 2), q.wallD);
  rect(x, by - h, w, 1, q.timber); rect(x, by - 1, w, 1, q.timber); rect(x, by - h, 1, h, q.timber); rect(x + w - 1, by - h, 1, h, q.timber); rect(mid, by - h, 1, h, q.timber);
  line(x + 1, by - 2, mid - 1, by - h + 1, q.timber); line(mid + 1, by - h + 1, x + w - 2, by - 2, q.timber);
  rect(x + 3, by - h + 3, 4, 4, q.win); rect(x + 3, by - h + 5, 4, 1, q.timber); rect(x + 5, by - h + 3, 1, 4, q.timber);
  rect(x + w - 8, by - 7, 4, 6, q.door); dot(x + w - 5, by - 4, q.win);
  const cx = x + w - 10, ct = by - h - rh - 2;
  rect(cx, ct, 4, rh, q.stone); rect(cx, ct, 4, 1, q.timber);
  poly([x - 3, by - h + 1, x + w + 3, by - h + 1, x + w - 5, by - h - rh, x + 5, by - h - rh], q.thatch);
  for (let yy = by - h - rh + 2; yy < by - h; yy += 2) for (let xx = x - 2; xx < x + w + 2; xx += 3 + ((r() * 3) | 0)) dot(xx, yy, q.thatchD);
  line(x - 3, by - h + 1, x + 4, by - h - rh + 1, q.thatchL); rect(x + 5, by - h - rh, w - 10, 1, q.thatchL);
  rect(x - 3, by - h + 1, w + 6, 1, q.thatchD);
  props.push({ type: 'smoke', x: cx + 2, y: ct - 1 });
}
function windmill(x, by, q, r, props) {
  const th = 48, wb = 20, wt = 11;
  poly([x - wb / 2, by, x + wb / 2, by, x + wt / 2, by - th, x - wt / 2, by - th], q.millWall);
  poly([x + 2, by, x + wb / 2, by, x + wt / 2, by - th, x + 2, by - th], q.millWallD);
  for (let i = 0; i < 26; i++) { const yy = by - r() * th, hw = lerp(wb / 2, wt / 2, (by - yy) / th); dot(x - hw + 1 + r() * (hw * 2 - 2), yy, q.millWallD); }
  rect(x - 2, by - 8, 4, 8, q.door); rect(x - 1, by - 28, 2, 3, q.win); rect(x - 1, by - 40, 2, 2, q.win);
  poly([x - wt / 2 - 3, by - th + 1, x + wt / 2 + 3, by - th + 1, x + 3, by - th - 8, x - 3, by - th - 8], q.roofD);
  line(x - wt / 2 - 3, by - th + 1, x - 3, by - th - 8, q.thatch);
  props.push({ type: 'mill', x: x, y: by - th - 3, r: 26 });
}
function layVillageMid(o) {
  const P = o.P, top = 180, bot = 290, L = layer(P, top, bot), r = rng(o.seed), props = [];
  const q = { field: ['#a68b52', '#b39759', '#977d48'], fieldL: '#c4a868', fieldD: '#85703f', hedge: '#565a3c', hedgeL: '#6a6d47',
    wall: '#cdbd9b', wallD: '#ad9e80', timber: '#4f3c2c', door: '#5c4431', thatch: '#9a7f4e', thatchD: '#7a6440', thatchL: '#b39660', win: '#e2b060', stone: '#8d8577',
    millWall: '#c2b597', millWallD: '#a29679', roofD: '#4a3a2c', tree: ['#4f5638', '#606745', '#747a50'], trunk: '#4a3a2c' };
  for (let y = 264; y < bot; y++) rect(0, y, P, 1, q.field[Math.floor((y - 264) / 5) % 3]);
  for (let i = 0; i < P * 2; i++) { const x = (r() * P) | 0, y = 264 + ((r() * (bot - 264)) | 0); dot(x, y, r() < 0.5 ? q.fieldL : q.fieldD); }
  for (const hy of [265, 277]) for (let x = 0; x < P; x += 2) { const s = 1 + r() * 2; disc(x, hy - s * 0.4, s, q.hedge); if (r() < 0.3) dot(x - 1, hy - s, q.hedgeL); }
  const items = [['tree', 40, 268, 30], ['cot', 70, 272, 30, 16], ['tree', 128, 266, 24], ['cot', 180, 270, 38, 18], ['mill', 300, 270],
    ['tree', 352, 268, 34], ['cot', 410, 273, 28, 14], ['tree', 470, 266, 22], ['cot', 560, 271, 40, 19], ['tree', 640, 268, 30], ['mill', 720, 268],
    ['cot', 790, 272, 32, 16], ['tree', 860, 267, 28], ['tree', 905, 270, 20]];
  for (const it of items) {
    if (it[0] === 'tree') roundTree(it[1], it[2], it[3], q.tree, q.trunk, r);
    else if (it[0] === 'cot') cottage(it[1] - it[3] / 2, it[2], it[3], it[4], q, r, props);
    else windmill(it[1], it[2], q, r, props);
  }
  L.props = props;
  return done(L, o);
}
function haystack(x, by, s, q, r) {
  oval(x, by - 1, 12 * s, 11 * s, q.hayD); oval(x - 1, by - 2, 11 * s, 10 * s, q.hay);
  rect(x - 13 * s, by - 2, 26 * s, 3, q.grassD);
  for (let i = 0; i < 40 * s; i++) { const a = Math.PI + r() * Math.PI, d = r() * 10 * s; dot(x + Math.cos(a) * d, by - 2 + Math.sin(a) * d, r() < 0.5 ? q.hayD : q.hayL); }
  line(x - 9 * s, by - 7 * s, x + 9 * s, by - 7 * s, q.hayD);
}
function fence(x, by, n, q) {
  for (let i = 0; i < n; i++) { const px = x + i * 9; rect(px, by - 12, 2, 12, q.wood); dot(px, by - 12, q.woodL); }
  rect(x - 1, by - 10, (n - 1) * 9 + 4, 1, q.wood); rect(x - 1, by - 5, (n - 1) * 9 + 4, 1, q.wood); rect(x - 1, by - 10, (n - 1) * 9 + 4, 1, q.woodL);
}
function layVillageNear(o) {
  const P = o.P, L = layer(P, 150, 302), r = rng(o.seed);
  const q = { grass: '#6d6e3f', grassD: '#55562f', grassL: '#83824c', hay: '#b3924f', hayD: '#8f7340', hayL: '#c9a865', wood: '#5e4a36', woodL: '#77614a',
    tree: ['#4b5134', '#5c6240', '#6f744b'], trunk: '#43352a', cloth: '#7a3a30', straw: '#c2a560' };
  rect(0, 288, P, 14, q.grassD);
  for (let x = 0; x < P; x++) { const h = r() < 0.4 ? 1 + ((r() * 3) | 0) : 0; rect(x, 288 - h, 1, h + 1, r() < 0.5 ? q.grass : q.grassL); }
  roundTree(150, 300, 92, q.tree, q.trunk, r);
  haystack(330, 300, 1.2, q, r); haystack(362, 300, 0.9, q, r);
  fence(420, 300, 11, q);
  // cart with hay
  rect(600, 284, 34, 6, q.wood); rect(600, 284, 34, 1, q.woodL); oval(617, 282, 15, 5, q.hay); oval(616, 281, 13, 4, q.hayL);
  disc(608, 293, 6, q.wood); disc(608, 293, 4, q.grassD); disc(608, 293, 1.5, q.wood); line(634, 288, 650, 296, q.wood, 2);
  // scarecrow
  rect(760, 262, 2, 38, q.wood); rect(750, 270, 22, 2, q.wood); poly([754, 268, 768, 268, 770, 284, 752, 284], q.cloth);
  disc(761, 262, 4, q.straw); poly([755, 259, 767, 259, 763, 253, 759, 253], q.wood); rect(753, 271, 3, 4, q.straw); rect(766, 271, 3, 4, q.straw);
  fence(820, 300, 6, q);
  return done(L, o);
}
