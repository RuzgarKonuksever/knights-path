/* art/pixel/buffers.js: the small pictures the world is painted into, the dark outline, light */

/* ---------- world buffers: B = scene, E = characters (colour-graded) ---------- */
const WB = { M: 8, w: 0, h: 0, cv: null, c: null, ecv: null, ec: null, scv: null, sc: null };
const VIEW = { ox: 0, oy: 0 };          // world -> buffer offset for this frame
function worldBuffers(vw) {
  const w = Math.ceil(vw) + WB.M * 2, h = Math.ceil(H / ZOOM) + WB.M * 2;
  if (!WB.cv) { WB.cv = mkCanvas(w, h); WB.c = WB.cv.getContext('2d'); WB.ecv = mkCanvas(w, h); WB.ec = WB.ecv.getContext('2d'); WB.scv = mkCanvas(w, h); WB.sc = WB.scv.getContext('2d'); }
  if (WB.cv.width !== w || WB.cv.height !== h) { WB.cv.width = WB.ecv.width = WB.scv.width = w; WB.cv.height = WB.ecv.height = WB.scv.height = h; }
  WB.w = w; WB.h = h;
}
/* fire, lightning and smoke that belong to a figure wait here until the dark outline is made: light has no line around it. In every other buffer they are painted at once */
const LATE = []; let lateFor = null;   // lateFor: another buffer that gets such an outline (the films)
function late(c, paint, ...a) { if (c === WB.ec || c === lateFor) LATE.push([paint, c.globalAlpha, a]); else paint(c, ...a); }
function lateOut(c) { for (const q of LATE) { c.globalAlpha = q[1]; q[0](c, ...q[2]); } LATE.length = 0; c.globalAlpha = 1; }
function paintLate(e) {
  e.setTransform(1, 0, 0, 1, VIEW.ox, VIEW.oy); lateOut(e); fxKept(e); e.globalAlpha = 1; e.setTransform(1, 0, 0, 1, 0, 0);
}
/* 1px dark "sel-out" outline around every sprite in E, so characters read clearly on any backdrop */
function makeOutline(col) {
  const s = WB.sc; s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, WB.w, WB.h);
  s.drawImage(WB.ecv, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = col; s.fillRect(0, 0, WB.w, WB.h); s.globalCompositeOperation = 'source-over';
  if (LATE.length || FXK.length) paintLate(WB.ec);   // (FXK: art/effects/struck.js)
}
function drawOutline(b) { b.drawImage(WB.scv, 1, 0); b.drawImage(WB.scv, -1, 0); b.drawImage(WB.scv, 0, 1); b.drawImage(WB.scv, 0, -1); }
const toHex = (a) => '#' + (16777216 + (a[0] << 16) + (a[1] << 8) + a[2]).toString(16).slice(1);
/* draw the finished buffer onto the main canvas (sub-pixel camera + shake in world units) */
function blitWorld(c, camX, sx, sy) {
  const fx = camX - Math.floor(camX);
  c.imageSmoothingEnabled = false;
  c.drawImage(WB.cv, (-WB.M - fx + sx) * ZOOM, (-WB.M + sy) * ZOOM, WB.w * ZOOM, WB.h * ZOOM);
}
/* soft additive lights (torches, glowing blade, fire), in buffer coords */
const LIGHTS = [];
function light(x, y, r, col, a) { if (LIGHTS.length < 180) LIGHTS.push(x, y, r, col, a); }
function lightW(x, y, r, col, a) { light(x + VIEW.ox, y + VIEW.oy, r, col, a); }
function drawLights(b) {
  b.globalCompositeOperation = 'lighter';
  for (let i = 0; i < LIGHTS.length; i += 5) {
    const x = Math.round(LIGHTS[i]), y = Math.round(LIGHTS[i + 1]), r = LIGHTS[i + 2], col = LIGHTS[i + 3], a = LIGHTS[i + 4];
    const g = b.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(0.45, rgba(col, a * 0.35)); g.addColorStop(1, rgba(col, 0));
    b.fillStyle = g; b.fillRect(x - r, y - r, r * 2, r * 2);
  }
  b.globalCompositeOperation = 'source-over'; LIGHTS.length = 0;
}
