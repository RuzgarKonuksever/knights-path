/* art/colosseum/scene.js: Stands ends here: flames and flags, the seats, and the colosseum as a land of its own */

  /* ---------- what moves: short loops ---------- */
  const L = {};
  function torch(c, x, y, seed) { const f = Math.floor(T * 11 + seed * 0.37); c.globalAlpha = 0.82 + 0.18 * h2(f, 1, 7); c.drawImage(L.glow, x - 36, y - 40); c.globalAlpha = 1; c.drawImage(L.flame[Math.floor(h2(f, 2, 7) * 12)], x - 4, y - 13); }
  function loops() {
    const loop = (n, w, h, x, y, paint) => Array.from({ length: n }, (_, i) => { const cv = mkCanvas(w, h); spr(cv.getContext('2d'), x, y, 1); paint((i / n) * Math.PI * 2, i); return cv; });
    L.flag = loop(12, 24, 16, 0, 5, (p) => { for (let x = 0; x < 22; x++) { const o = Math.round(Math.sin(p - x * 0.36) * 2.2 * (x / 22)), w = Math.cos(p - x * 0.36), h = Math.max(1, Math.round((1 - x / 23) * 10)), y = o + ((10 - h) >> 1); rect(x, y, 1, h, w > 0.35 ? '#c4553f' : w < -0.4 ? '#7a2a2c' : '#a03c34'); if (h > 2) rect(x, o + 4, 1, h > 6 ? 2 : 1, w > 0.35 ? '#f6cf74' : w < -0.4 ? '#a87a38' : '#dcae56'); } });
    L.banner = loop(10, 15, 34, 7, 2, (p) => {     // red with a gold cross, like those in the town; the lower end swings a little
      rect(-6, -2, 13, 2, '#3a2a28'); rect(-6, -2, 13, 1, '#6e5344');
      for (let y = 0; y < 27; y++) { const g = y / 27, o = Math.round(Math.sin(p - y * 0.13) * g * 1.3); for (let x = -4; x < 5; x++) { if (y > 23 + Math.abs(x)) continue; const k = Math.sin(p + x * 0.5 - y * 0.05) * 0.4 * g + (x < -2 ? 0.2 : x > 2 ? -0.22 : 0), au = Math.abs(x) === 4 || y === 0 || y > 21 + Math.abs(x) || (x === 0 && y > 5 && y < 17) || (Math.abs(x) < 3 && y > 7 && y < 10); rect(x + o, y, 1, 1, au ? (k > 0.12 ? '#e0b765' : k < -0.14 ? '#93703a' : '#bd954c') : k > 0.12 ? '#a0433a' : k < -0.14 ? '#62272a' : '#823430'); } }
    });
    L.flame = Array.from({ length: 12 }, (_, i) => {
      const cv = mkCanvas(9, 15), r = rng(300 + i * 7); spr(cv.getContext('2d'), 4, 13, 1); const h = 7 + Math.floor(r() * 4), sw = r() < 0.33 ? -1 : r() > 0.66 ? 1 : 0;
      rect(-2, -h + 4, 5, h - 4, '#c4502a'); rect(-1, -h + 1, 3, h - 1, '#ec8636'); dot(sw, -h, '#ec8636'); dot(sw, -h - 1, '#c4502a'); rect(-1, -3, 3, 3, '#ffc45e'); rect(0, -h + 4, 1, h - 4, '#ffd77e'); rect(0, -2, 1, 2, '#fff4cc'); if (r() < 0.6) dot(Math.round(r() * 5 - 2), -h - 2 - Math.floor(r() * 2), '#f0a04a'); return cv;
    });
    L.glow = mkCanvas(72, 72); { const c = L.glow.getContext('2d'), g = c.createRadialGradient(36, 36, 0, 36, 36, 36); g.addColorStop(0, 'rgba(255,176,92,0.46)'); g.addColorStop(0.35, 'rgba(250,146,72,0.2)'); g.addColorStop(1, 'rgba(240,120,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 72, 72); }
  }

  /* every part is painted once: either all of them when the fight begins, or one after the other beforehand (standsPrep) */
  const PARTS = { loops, sky, sun, clouds, castle, upper, haze, lower }, ready = {};
  const part = (k) => ready[k] || (ready[k] = PARTS[k]() || true), clear = () => { for (const k in ready) if (k !== 'loops') delete ready[k]; };
  function step() { for (const k in PARTS) if (!ready[k]) { part(k); return true; } return false; }   // paints the next one; false: nothing is left to do
  return { part, step, clear, Board, SAND, sandAt, seats, sitters };
})();
/* the seats in the order in which they fill up: [x, y], x in the front rows' own picture, y the height of the floor in front of the seat */
const standsSeats = Stands.seats;
/* the people who watch, painted onto the finished background (c: the world buffer WB.c, right after drawSceneBack). list: by seat, [{ n, l, at, out }] or holes; t: the clock (T) */
function drawSitters(c, list, t) { if (list) Stands.sitters(c, list, t); }

THEMES.stands = {
  sky: ['#262650', '#9c5f7c', '#f8c981'], skyTop: 46, skyBot: 200, cel: null, mote: '#ffdca0', leaf: ['#a8613a', '#8a4a30'],
  gnd: {}, amb: [['mote', 12]], dust: '#c29f78', tint: 'rgba(240,150,90,0.08)', outline: 'rgba(22,14,18,0.86)', vig: 0.28
};
BUILD.stands = () => {
  const S = Stands, th = THEMES.stands; S.part('loops'); th.skyCv = S.part('sky'); th.cloudL = S.part('sun');
  const L = ['clouds', 'castle', 'upper', 'haze', 'lower'].map(S.part); S.clear(); return L;
};
/* paints the place beforehand, a small piece every quarter of a second. Call it once when the arena opens: then nothing stands still for a moment when the first fight begins */
function standsPrep() { if (!THEMES.stands.L && Stands.step()) setTimeout(standsPrep, 250); }
NEW_GROUND.stands = (L, q, r, P, y1) => {
  const S = Stands, b = new S.Board(P, GROUND - 1, y1);
  for (let y = GROUND - 1; y < y1; y++) for (let x = 0; x < P; x++) b.set(x, y, S.SAND[clamp(Math.floor(S.sandAt(x, y, 8) + bay(x, y)), 0, 12)]);
  const put = (x, y, k, l) => b.set(((Math.round(x) % P) + P) % P, Math.round(y), S.SAND[k + (l || 0)]);
  for (let i = 0; i < 9; i++) { let x = r() * P, y = GROUND + 7 + r() * 26; const d = r() < 0.5 ? -1 : 1; for (let k = 0; k < 4; k++) { for (let q = 0; q < 4; q++) { put(x + q, y, 4); put(x + q, y + 1, 5); } put(x + (d > 0 ? 4 : -1), y, 4); put(x, y + 2, 9); put(x + 1, y + 2, 9); put(x + 2, y + 2, 8); x += d * (13 + r() * 3); y += k % 2 ? -3 : 3; } }   // where somebody has walked
  for (let i = 0; i < 26; i++) { const x = r() * P, y = GROUND + 4 + r() * 38, w = 1 + ((r() * 3) | 0); for (let q = 0; q < w; q++) { put(x + q, y, 10); put(x + q, y + 1, 3); } put(x + w, y + 1, 4); }   // pebbles
  L.c.drawImage(b.cv(), 0, 11);
};
NEW_FORE.stands = (x, y1, r) => {   // a little dry grass and a few stones at the very front
  if (r() < 0.45) { const w = 7 + r() * 7; oval(x, y1 - 11, w, 7 + r() * 3, '#4a3638'); oval(x - 1, y1 - 12.5, w - 1.5, 6 + r() * 2, '#6b5150'); oval(x - 2.5, y1 - 15, w * 0.45, 2, '#8a6d62'); return; }
  for (let k = 0; k < 8; k++) { const tx = x + (k - 3.5) * 2.7 + r() * 2, ty = y1 - 18 - r() * 9; line(x + k * 1.2 - 4, y1, tx, ty, k % 2 ? '#6d5638' : '#8d7346'); if (k % 3 === 0) dot(tx, ty, '#d2b06a'); }
};
