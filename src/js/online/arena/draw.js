/* online/arena/draw.js: draws the square and its people */

/* ---------- drawing: the square and the people in whole pixels, then names, words and buttons sharp on top ---------- */
function renderArena(c) {
  const A = ArenaArt, me = AR.me; if (!me || !A.ground) { c.fillStyle = '#2a2420'; c.fillRect(0, 0, VW, H); return; }
  arCam(0); const z = AR.z, w = Math.ceil(VW / z) + 1, h = Math.ceil(H / z) + 1, ix = Math.floor(AR.cam.x), iy = Math.floor(AR.cam.y), ox = -ix, oy = -iy;
  if (!AR.buf || AR.buf.width !== w || AR.buf.height !== h) { AR.buf = mkCanvas(w, h); AR.b = AR.buf.getContext('2d', { alpha: false }); }
  const b = AR.b, folk = arPeople().filter((q) => q.a > 0.02 && q.x + ox > -44 && q.x + ox < w + 44 && q.y + oy > -10 && q.y + oy < h + 70).sort((p, q) => p.y - q.y);
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.imageSmoothingEnabled = false; A.setPlate(plateGlow());
  b.drawImage(A.ground, ox, oy); if (iy < 165) A.drawWall(b, ox, oy);
  arPrintsDraw(b, ox, oy); rainDraw(b, ox, oy, false);
  for (const q of folk) { b.globalAlpha = 0.36 * q.a; b.drawImage(A.Lv.cast, Math.round(q.x) + ox - 12, Math.round(q.y) + oy - 9); } b.globalAlpha = 1;
  if (AR.near && !AR.page) arRing(b, AR.near, ox, oy);
  arDrawBirds(b, ox, oy, false);
  const show = (t) => { const x = t.x + ox, y = t.y + oy; if (x > w || y > h || x + t.w < 0 || y + t.h < 0) return; if (t.a < 0.99) b.globalAlpha = t.a; b.drawImage(t.cv, x, y); if (t.live) b.drawImage(t.live[Math.floor(T * 7 + t.base) % t.live.length], t.val.x + ox, t.val.y + oy); b.globalAlpha = 1; };
  let i = 0; for (const q of folk) { while (i < A.things.length && A.things[i].base <= q.y) show(A.things[i++]); arDrawMan(b, q, ox, oy); } while (i < A.things.length) show(A.things[i++]);
  A.drawSmokes(b, ox, oy); arDrawBirds(b, ox, oy, true); A.drawLight(b, ox, oy, w, h);
  b.globalCompositeOperation = 'lighter'; for (const q of folk) { const g = A.Lv.blade[q.blade || (q.blade = unpackLook(q.l).sword)]; if (g) { b.globalAlpha = 0.5 * q.a; b.drawImage(g, Math.round(q.x) + ox - 24 + (q.view === 3 ? -13 : q.view === 4 ? 13 : 14 * q.f), Math.round(q.y) + oy - 64); } } b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; rainDraw(b, ox, oy, true); arShowsDraw(b, ox, oy, w, h);
  c.imageSmoothingEnabled = false; c.drawImage(AR.buf, (ix - AR.cam.x) * z, (iy - AR.cam.y) * z, w * z, h * z);
  arShade(c); arWords(c, folk, z); arButtons(c);
}
function arDrawMan(b, q, ox, oy) {
  const A = ArenaArt, v = q.go || q.view > 2 ? q.view : 0, f = q.go ? Math.floor((q.ph / AR_TAU) * 8) & 7 : 8 + (Math.sin(T * 2.2 + q.seed) > 0.6 ? 1 : 0), pic = A.frame(q.l, v, f), X = Math.round(q.x) + ox, Y = Math.round(q.y) + oy - A.CY;
  if (q.a < 0.99) b.globalAlpha = q.a;
  if (q.f < 0 && v < 3) { b.setTransform(-1, 0, 0, 1, X + A.CX, Y); b.drawImage(pic, 0, 0); b.setTransform(1, 0, 0, 1, 0, 0); } else b.drawImage(pic, X - A.CX, Y);
  b.globalAlpha = 1;
}
function arRing(b, q, ox, oy) {   // a brass ring on the ground around the knight you could ask
  const cv = pixIcon('ar-ring', 46, 24, () => { for (let k = 0; k < 150; k++) { const a = (k / 150) * AR_TAU; dot(22.5 + Math.cos(a) * 20, 12 + Math.sin(a) * 10, '#3a2410'); dot(22.5 + Math.cos(a) * 20, 11 + Math.sin(a) * 10, Math.sin(a) < 0 ? '#f0d890' : '#d4a94a'); } });
  b.globalAlpha = 0.75 + Math.sin(T * 5) * 0.2; b.drawImage(cv, Math.round(q.x) + ox - 23, Math.round(q.y) + oy - 12); b.globalAlpha = 1;
}
function arShade(c) {   // darker corners, painted once in small
  if (!AR.vig) { AR.vig = mkCanvas(96, 54); const x = AR.vig.getContext('2d'), g = x.createRadialGradient(48, 28, 20, 48, 28, 58); g.addColorStop(0, 'rgba(14,8,16,0)'); g.addColorStop(1, 'rgba(14,8,16,0.42)'); x.fillStyle = g; x.fillRect(0, 0, 96, 54); }
  c.imageSmoothingEnabled = true; c.drawImage(AR.vig, 0, 0, VW, H);
}
