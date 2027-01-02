/* ui/menu-castle.js: the castle of the main menu: two towers, the red gate (Play), four windows with their boards, two torches */

/* ---------- the castle is painted once, in whole pixels (CASTLE.w x CASTLE.h). styles/menu.css gives one of these pixels the size --c and puts the buttons
   exactly where the gate and the windows are, so a place that changes here changes there as well ---------- */
const CASTLE = { w: 210, h: 135, tower: 62, gate: [64, 36, 82, 99], win: 50, still: null, t: 0, torches: [[66, 37], [143, 37]] };
const CASTLE_RED = ['#b04a3c', '#8a332a', '#5e1f1a', '#d8ae5c'], CASTLE_WOOD = ['#a5794c', '#7c5634', '#553820'];
/* a picture from a shape: inside(x, y) says what belongs to it, colour(x, y, e) how it looks; e is the distance from the edge (1 to 4, further in 9). The outermost pixel is the dark line around it */
function cutOut(w, h, inside, colour) {
  const cv = mkCanvas(w, h), g = cv.getContext('2d'), m = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[y * w + x] = inside(x, y) ? 1 : 0;
  const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x], edge = (x, y) => { for (let d = 1; d < 5; d++) if (!(at(x - d, y) && at(x + d, y) && at(x, y - d) && at(x, y + d))) return d; return 9; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) { const e = edge(x, y); g.fillStyle = e === 1 ? '#140c07' : colour(x, y, e); g.fillRect(x, y, 1, 1); }
  return cv;
}
/* a wall of stones; round: a tower, darker towards its sides */
function castleStones(g, x0, y0, w, h, seed, round) {
  g.fillStyle = '#37353d'; g.fillRect(x0, y0, w, h);      // the joints
  for (let row = 0; row * 7 < h; row++) for (let k = 0; k * 16 < w + 8; k++) {
    const a = Math.max(0, k * 16 - (row % 2) * 8), b = Math.min(w, k * 16 + 15 - (row % 2) * 8), y = row * 7, n = fxr(seed + row * 37 + k * 5), col = mix('#6d6a72', n > 0.5 ? '#8b8790' : '#55525c', Math.abs(n - 0.5) * 1.2); if (b <= a) continue;
    g.fillStyle = col; g.fillRect(x0 + a, y0 + y, b - a, Math.min(6, h - y)); g.fillStyle = mix(col, '#ffe2b8', 0.2); g.fillRect(x0 + a, y0 + y, b - a, 1);
  }
  if (round) for (let x = 0; x < w; x++) { const q = x / w; g.fillStyle = rgba('#14131a', q < 0.3 ? (0.3 - q) * 1.1 : (q - 0.3) * 0.85); g.fillRect(x0 + x, y0, 1, h); }
}
/* how far a point is from the middle of an arch that is r wide to each side and a little flat: below r it is in the opening */
const archAt = (dx, y, r) => Math.hypot(dx, Math.min(0, y / 0.72 - r));
function castlePaint() {
  const { w: W, h: B, tower: tw, gate: [gx, gy, gw] } = CASTLE, cv = mkCanvas(W, B), g = cv.getContext('2d'), DARK = '#15131a', LIT = '#c9b8a6'; spr(g, 0, 0, 1);
  const tooth = (x, y, h) => { rect(x - 1, y - 1, 10, h + 1, DARK); castleStones(g, x, y, 8, h, 300 + x, false); rect(x, y, 8, 1, LIT); };
  /* the wall between the towers */
  for (let i = 0; i < 6; i++) tooth(68 + i * 13, 12, 7); rect(tw - 3, 18, W - 2 * tw + 6, B, DARK); castleStones(g, tw - 3, 19, W - 2 * tw + 6, B - 19, 11, false); rect(tw - 3, 19, W - 2 * tw + 6, 1, LIT); rect(tw - 3, 26, W - 2 * tw + 6, 2, 'rgba(10,8,12,.5)');
  /* the towers, and the rows of small stones that carry their tops */
  for (const x of [3, W - tw - 3]) {
    rect(x - 1, 12, tw + 2, B, DARK); castleStones(g, x, 12, tw, B - 12, 90 + x, true); for (let i = 0; i < 5; i++) tooth(Math.round(x - 2 + i * 14.5), 1, 8);
    rect(x - 3, 8, tw + 6, 9, DARK); castleStones(g, x - 2, 9, tw + 4, 7, 40 + x, true); rect(x - 2, 9, tw + 4, 1, LIT); for (let i = x; i < x + tw - 3; i += 7) { rect(i, 17, 4, 3, '#26242c'); rect(i + 4, 17, 3, 2, '#55525c'); }
  }
  /* light stones around the gate */
  const r = gw / 2; for (let y = gy - 6; y < B; y++) for (let x = gx - 6; x < gx + gw + 6; x++) {
    const dx = x + 0.5 - gx - r, d = archAt(dx, y + 0.5 - gy, r); if (d >= r + 5.5 || d < r - 1) continue; const bow = y + 0.5 - gy < r * 0.72, a = Math.atan2((y + 0.5 - gy) / 0.72 - r, dx) * 7 + 70, n = bow ? Math.floor(a) : Math.floor(y / 9);
    g.fillStyle = d > r + 4.5 || (bow ? a % 1 < 0.13 : y % 9 === 0) ? '#24222a' : mix('#a39a98', '#77717a', fxr(n * 13 + (dx > 0 ? 7 : 0))); g.fillRect(x, y, 1, 1);
  }
  /* the shadows of the four boards, the torches with their light, and grass where the walls meet the ground */
  for (const x of [6, W - 56]) for (const y of [73, 127]) rect(x + 1, y, 49, 3, 'rgba(10,8,12,.42)');
  for (const [x, y] of CASTLE.torches) { const l = g.createRadialGradient(x, y, 1, x, y, 27); l.addColorStop(0, 'rgba(255,190,90,.6)'); l.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = l; g.fillRect(x - 27, y - 27, 54, 54); rect(x - 2, y + 3, 4, 8, '#1a120c'); rect(x - 1, y + 4, 2, 7, '#7c5634'); rect(x - 3, y + 2, 6, 2, '#2a2420'); }
  for (let i = 0; i < 90; i++) { const x = Math.round(fxr(i * 7 + 5) * W), l = 2 + Math.round(fxr(i * 3) * 5); if (x < gx - 2 || x > gx + gw + 1) rect(x, B - l, 1, l, ['#3a5230', '#56713d', '#2a3d26'][i % 3]); }
  return cv;
}
/* the gate: red planks with a golden line */
function castleGate() {
  const [, , w, h] = CASTLE.gate, R = CASTLE_RED; return cutOut(w, h, (x, y) => archAt(x + 0.5 - w / 2, y + 0.5, w / 2) < w / 2, (x, y, e) => {
    if (e === 2) return mix(R[2], '#000000', 0.3); if (e === 4) return R[3]; const col = mix(mix(R[0], R[1], clamp(y / h * 1.6, 0, 1)), R[2], clamp(y / h * 1.3 - 0.3, 0, 1)); if (x % 10 === 9) return mix(col, '#000000', 0.4);
    const n = fxr(x * 31 + Math.floor((y + fxr(x) * 40) / 24) * 11 + Math.floor(x / 10)); return n < 0.2 ? mix(col, '#000000', 0.16) : n > 0.9 ? mix(col, '#ffffff', 0.08) : col;
  });
}
/* a window with the evening in it and warm light from below, and the wooden board for the name */
function castleWindow() {
  const s = CASTLE.win, board = 17, r = 19, high = s - board + 2, cv = mkCanvas(s, s), g = cv.getContext('2d'), W = CASTLE_WOOD;
  for (let y = 0; y < high; y++) for (let x = s / 2 - r; x < s / 2 + r; x++) {
    const dx = x + 0.5 - s / 2, d = archAt(dx, y + 0.5, r); if (d >= r) continue;
    g.fillStyle = d > r - 1 || (d <= r - 4 && d > r - 5) ? '#15131a' : d > r - 4 ? mix('#b4aaa6', '#7c757c', fxr(Math.floor(y / 6) * 7 + (dx > 0 ? 3 : 0))) : mix('#1d2438', '#c87a34', clamp((y / high - 0.25) * 0.85, 0, 1) * (1 - Math.abs(dx) / r * 0.6)); g.fillRect(x, y, 1, 1);
  }
  const rag = (y, k) => Math.round(fxr(Math.floor(y / 3) * k + 9 * k) * 1.4); g.drawImage(cutOut(s, board, (x, y) => x >= rag(y, 7) && x < s - rag(y, 5), (x, y, e) => {
    if (e === 2) return y < board / 2 ? mix(W[0], '#ffffff', 0.18) : mix(W[2], '#000000', 0.2); const col = mix(W[0], W[2], y / board); return fxr(y * 31 + Math.floor((x + fxr(y * 5) * 30) / 15) * 17) < 0.22 ? mix(col, '#000000', 0.2) : col; }), 0, s - board);
  return cv;
}
/* the small blue shield behind each picture in the row at the bottom */
function castleShield() { const w = 26, h = 28; return cutOut(w, h, (x, y) => Math.abs(x - (w - 1) / 2) < w / 2 * (1 - Math.pow(clamp((y - h * 0.4) / (h * 0.6), 0, 1), 2.3)), (x, y, e) => e === 2 ? '#c49a52' : e === 3 ? '#1d130c' : mix('#4b5f86', '#26344f', y / h)); }
/* painted piece by piece while the title is on the screen, so that the menu opens without a hitch; whoever is faster gets the rest at once */
const castlePut = (els, cv) => { const u = 'url(' + cv.toDataURL() + ')'; for (const el of els) el.style.backgroundImage = u; };
const CASTLE_STEPS = [() => { CASTLE.still = castlePaint(); }, () => castlePut([$('m-play')], castleGate()), () => castlePut(['m-endless', 'm-daily', 'm-versus', 'm-arena'].map((id) => $(id)), castleWindow()), () => castlePut(document.querySelectorAll('#m-dock .mi'), castleShield())];
function castlePrep() { if (!CASTLE_STEPS.length) return; CASTLE_STEPS.shift()(); setTimeout(castlePrep, 60); }
/* the torches burn: only the two flames are painted again, ten times a second */
function drawCastle() {
  while (CASTLE_STEPS.length) CASTLE_STEPS.shift()(); const g = $('m-castle').getContext('2d'); if (!CASTLE.t) g.drawImage(CASTLE.still, 0, 0); else if (T - CASTLE.t < 0.1 && T >= CASTLE.t) return; CASTLE.t = T; const f = Math.floor(T * 10);
  CASTLE.torches.forEach(([x, y], i) => {
    g.clearRect(x - 5, y - 13, 10, 16); g.drawImage(CASTLE.still, x - 5, y - 13, 10, 16, x - 5, y - 13, 10, 16); spr(g, 0, 0, 1); const a = fxr(f * 7 + i * 31), b = fxr(f * 11 + i * 17), lean = Math.round((b - 0.5) * 3);
    poly([x - 3, y + 2, x + lean, y - 6 - a * 4, x + 3, y + 2], '#e8662a'); poly([x - 2, y + 2, x + lean * 0.5, y - 2 - a * 3, x + 2, y + 2], '#ffc84a'); rect(x - 1, y - (b > 0.5 ? 1 : 0), 1, 3, '#fff2c0'); if (a > 0.72) dot(x + lean * 2, y - 11, '#ff9a3c');
  });
}
