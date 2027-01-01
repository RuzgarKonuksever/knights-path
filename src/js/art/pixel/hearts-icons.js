/* art/pixel/hearts-icons.js: hearts and small pixel icons, painted once and kept */

/* ---------- pixel hearts for the HUD (cached at device resolution) ---------- */
const HEART_MAP = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
const HEART_COL = {
  hero: { fill: '#a8443b', hi: '#dc8d78', shade: '#7c2f2a', empty: '#3f322b', emptyS: '#30251f', line: '#140d0b' },
  boss: { fill: '#a8642e', hi: '#d9a062', shade: '#774620', empty: '#3a2f25', emptyS: '#2c241c', line: '#120c08' },
  love: { fill: '#c86f66', hi: '#f0c0ae', shade: '#9d4f4b', empty: '#e8c9bd', emptyS: '#cfaa9d', line: '#3e1c19' }
};
let heartCache = {};
function heartSprite(kind, size) {
  const k = SCALE * DPR, key = kind + '|' + size.toFixed(1) + '|' + k.toFixed(2);
  if (heartCache[key]) return heartCache[key];
  const u = Math.max(1, Math.round((size / 8) * k)), W = 9 * u, Hh = 8 * u, pal = HEART_COL[kind];
  const mk = (full) => {
    const cv = mkCanvas(W, Hh), x = cv.getContext('2d');
    x.fillStyle = pal.line;
    for (let r = 0; r < 6; r++) for (let q = 0; q < 7; q++) if (HEART_MAP[r][q] === '1') x.fillRect(q * u, r * u, 3 * u, 3 * u);
    for (let r = 0; r < 6; r++) for (let q = 0; q < 7; q++) {
      if (HEART_MAP[r][q] !== '1') continue;
      const shade = r >= 3 || (q >= 5 && r >= 1);
      x.fillStyle = full ? (shade ? pal.shade : pal.fill) : (shade ? pal.emptyS : pal.empty);
      x.fillRect((q + 1) * u, (r + 1) * u, u, u);
    }
    if (full) { x.fillStyle = pal.hi; x.fillRect(2 * u, 2 * u, u, u); x.fillRect(3 * u, 2 * u, u, u); x.fillRect(2 * u, 3 * u, u, u); }
    return cv;
  };
  return (heartCache[key] = { full: mk(true), empty: mk(false), w: W / k, h: Hh / k });
}
function drawHeart(c, x, y, kind, size, frac) {
  const s = heartSprite(kind, size);
  c.imageSmoothingEnabled = false;
  c.drawImage(s.empty, x, y, s.w, s.h);
  if (frac <= 0) return;
  if (frac >= 0.999) { c.drawImage(s.full, x, y, s.w, s.h); return; }
  const cols = Math.max(1, Math.round(frac * 7)), fw = (1 + cols) / 9;
  c.drawImage(s.full, 0, 0, s.full.width * fw, s.full.height, x, y, s.w * fw, s.h);
}
/* in-world pixel heart (pickups, the cat's love hearts), centred on x,y */
function pixHeart(ctx, x, y, pal) {
  spr(ctx, x - 4, y - 3, 1);
  for (let r = 0; r < 6; r++) for (let q = 0; q < 7; q++) {
    if (HEART_MAP[r][q] !== '1') continue;
    dot(q + 1, r + 1, r >= 3 || q >= 5 ? pal.shade : pal.fill);
  }
  dot(2, 2, pal.hi); dot(3, 2, pal.hi);
  for (let r = 0; r < 6; r++) for (let q = 0; q < 7; q++) {
    if (HEART_MAP[r][q] !== '1') continue;
    const n = (rr2, qq) => rr2 >= 0 && rr2 < 6 && qq >= 0 && qq < 7 && HEART_MAP[rr2][qq] === '1';
    if (!n(r - 1, q)) dot(q + 1, r, pal.line);
    if (!n(r + 1, q)) dot(q + 1, r + 2, pal.line);
    if (!n(r, q - 1)) dot(q, r + 1, pal.line);
    if (!n(r, q + 1)) dot(q + 2, r + 1, pal.line);
  }
}

/* ---------- tiny cached pixel icons, scaled up crisp on the HUD ---------- */
const ICONS = {};
function pixIcon(key, w, h, paint) {
  let cv = ICONS[key];
  if (!cv) { cv = ICONS[key] = mkCanvas(w, h); spr(cv.getContext('2d'), 0, 0, 1); paint(); }
  return cv;
}
function drawIcon(c, cv, x, y, scale) {
  c.imageSmoothingEnabled = false;
  c.drawImage(cv, Math.round(x - (cv.width * scale) / 2), Math.round(y - (cv.height * scale) / 2), cv.width * scale, cv.height * scale);
}
