/* art/lands/props.js: what moves in a land: sails, torches, smoke, burning trees, candles */

/* ---------- animated props ---------- */
function drawMill(b, x, y, r) {
  const a = T * 0.55;
  for (let k = 0; k < 4; k++) {
    spr(b, x, y, 1, { rot: a + (k * Math.PI) / 2 });
    line(0, 0, r, 0, '#4a3828');
    poly([r * 0.24, 1, r, 1, r, 6, r * 0.24, 5], '#c9bc9b');
    line(r * 0.24, 3, r, 3, '#9a8c6e');
    for (let i = 0; i < 4; i++) { const u = r * (0.24 + i * 0.25); line(u, 1, u, 5, '#7b6a52'); }
  }
  spr(b, x, y, 1); disc(0.5, 0.5, 2.2, '#3a2c20'); dot(0, 0, '#6b5640');
}
const TORCH_COL = { o: ['#3a2e22', '#a8482a', '#c86a32', '#e08c3c', '#f4d27a', '#f0b060', '#a85a34', '#ffaa5a'], v: ['#2e2636', '#6a3a9a', '#8a5ab8', '#b080e0', '#ecd8ff', '#c8a0f0', '#6a3a8a', '#b070ff'] };
function drawTorch(b, x, y, violet) {
  const C = violet ? TORCH_COL.v : TORCH_COL.o;
  spr(b, x, y, 1);
  const f = Math.floor(T * 11 + x * 0.37), h = 4 + ((hash(f) * 3) | 0), sw = hash(f + 1) < 0.33 ? -1 : hash(f + 1) > 0.66 ? 1 : 0;
  rect(-1, 0, 3, 2, C[0]);
  rect(-1, -h, 3, h, C[1]); dot(sw, -h - 1, C[1]); dot(sw, -h - 2, C[2]);
  rect(0, -h + 1, 1, h - 1, C[3]); dot(sw, -h, C[3]); rect(0, -2, 1, 2, C[4]);
  for (let i = 0; i < 2; i++) { const age = (T * 0.9 + i * 0.5 + x * 0.013) % 1; if (age < 0.75) dot(Math.round(Math.sin(age * 9 + i) * 2), -6 - Math.round(age * 16), age < 0.4 ? C[5] : C[6]); }
  light(x + 0.5, y - 3, 30 + hash(f) * 5, C[7], 0.42);
}
function drawSmoke(b, x, y, big) {
  const k = big ? 2.4 : 1, col = big ? '#5e524e' : '#b9ac9a';
  for (let i = 0; i < 6; i++) {
    const a = (T * 0.22 + i / 6) % 1, px = x + a * 12 * k + Math.sin(a * 6 + i) * 2 * k, py = y - a * 28 * k;
    b.globalAlpha = (1 - a) * 0.4; spr(b, px, py, 1); disc(0, 0, (1 + a * 3) * k, col);
  }
  b.globalAlpha = 1;
}
function drawProp(b, p, x, y) {
  if (p.draw) { p.draw(b, x, y); return; }   // (art/colosseum/scene.js brings its own)
  switch (p.type) {
    case 'mill': drawMill(b, x, y, p.r); break;
    case 'torch': drawTorch(b, x, y); break;
    case 'vtorch': drawTorch(b, x, y, true); break;
    case 'fire': drawFireProp(b, x, y, p.s); break;
    case 'glow': light(x, y, (p.r || 30) + hash(Math.floor(T * 8 + x)) * 4, '#ff8a3a', 0.38 + hash(Math.floor(T * 8 + x) + 1) * 0.08); break;
    case 'candle': drawCandle(b, x, y); break;
    default: drawSmoke(b, x, y, p.big);
  }
}
function drawFireProp(b, x, y, s) {   // a flame licking up from a burning tree or stump
  const f = Math.floor(T * 12 + x * 0.31), k = s || 1, h = Math.round((6 + hash(f) * 4) * k), w = Math.max(1, Math.round(3 * k)), sw = hash(f + 3) < 0.4 ? -1 : hash(f + 3) > 0.7 ? 1 : 0;
  spr(b, x, y, 1);
  poly([-w, 0, w, 0, w * 0.4 + sw, -h * 0.6, sw, -h, -w * 0.5 + sw, -h * 0.5], '#b8401e');
  poly([-w * 0.6, 0, w * 0.6, 0, sw * 0.5, -h * 0.7], '#e8863a'); rect(-Math.max(0.5, w * 0.3), -2, Math.max(1, w * 0.6), 2, '#f8d27a');
  if (k >= 1) { const age = (T * 1.1 + x * 0.017) % 1; dot(Math.round(Math.sin(age * 8) * 2), -h - Math.round(age * 12), age < 0.5 ? '#f0b060' : '#8a4a2a'); light(x, y - h * 0.4, 20 + 10 * k + hash(f) * 4, '#ff9040', 0.3); }
}
function drawCandle(b, x, y) {
  spr(b, x, y, 1); rect(-1, -5, 2, 5, '#d8ccb0'); rect(-1, -5, 1, 5, '#f0e6cc');
  const f = Math.floor(T * 10 + x); dot(0, -6 - (hash(f) < 0.3 ? 1 : 0), '#f8d27a'); dot(0, -7, '#e8863a'); light(x, y - 6, 14 + hash(f) * 3, '#ffb060', 0.35);
}
