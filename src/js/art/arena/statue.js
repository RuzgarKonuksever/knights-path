/* art/arena/statue.js: the statue of the week's best player (part of ArenaArt) */

  /* ---------- the statue of the week's best player: that player's own look and sword, turned to stone pixel by pixel ---------- */
  const MARBLE = ['#393843', '#55535c', '#74727a', '#95928f', '#b7b3a8', '#d9d3c1'];
  const MEM = { willReadFrequently: true };       // a picture that stays in ordinary memory: much quicker for small ones that are copied and painted over all the time
  function inked(src, col, mem) {                 // a dark line around a painted figure, like the fighters have
    const w = src.width, h = src.height, sil = mkCanvas(w, h), s = sil.getContext('2d'), cv = mkCanvas(w, h), c = cv.getContext('2d', mem);
    s.drawImage(src, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = col; s.fillRect(0, 0, w, h);
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.drawImage(sil, x, y); c.drawImage(src, 0, 0); return cv;
  }
  function toStone(cv) {
    const w = cv.width, h = cv.height, c = cv.getContext('2d'), im = c.getImageData(0, 0, w, h), d = im.data, a = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 100 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, p = i * 4; if (!a[i]) { d[p + 3] = 0; continue; }
      const l = (d[p] * 0.3 + d[p + 1] * 0.55 + d[p + 2] * 0.15) / 255, lit = (x && !a[i - 1] ? 1 : 0) + (y && !a[i - w] ? 1 : 0), dim = (x < w - 1 && !a[i + 1] ? 1 : 0) + (y < h - 1 && !a[i + w] ? 1 : 0);
      const v = rgbOf(MARBLE[clamp(Math.round(0.2 + l * 5.2 + lit * 0.9 - dim * 1.2 + (hash(i * 3 + 1) - 0.5) * 0.4), 0, 5)]); d[p] = v[0]; d[p + 1] = v[1]; d[p + 2] = v[2]; d[p + 3] = 255;
    }
    c.putImageData(im, 0, 0); return inked(cv, 'rgba(26,22,32,0.86)');
  }
  /* the golden plate on the pedestal. k: 0 as it is painted, about 0.25 a quiet shimmer (something is here for you), 1 it shines on the pedestal and the stones around it */
  let plate = 0; const setPlate = (k) => { plate = clamp(+k || 0, 0, 1); };
  function paintStatue(look) {
    const kit = lookKit(look || { armor: 'steel', cape: 'snow', sword: 'iron', bow: 'b1' }), t = statue, c = t.cv.getContext('2d'), r = rng(77), x = SX;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, t.cv.width, t.cv.height); spr(c, -t.x, -t.y, 1);
    const step = (y, RX, h) => {                  // a round step: its side, then its top
      const RY = RX * FLAT; for (let dx = -RX; dx < RX; dx++) { const n = (dx + 0.5) / RX, a = Math.asin(n), d = Math.cos(a) * RY, lit = 0.16 + 0.6 * Math.max(0, Math.cos(a + 0.75)); for (let yy = Math.round(y - h + d); yy < y + d; yy++) dot(x + dx, yy, tone(STONE, ((a * RX + 200) % 15) < 1 ? lit * 0.5 : lit - (yy > y + d - 2 ? 0.1 : 0), x + dx, yy)); }
      oval(x, y - h, RX, RY, STONE[5]); oval(x + 0.6, y - h + 0.9, RX - 1, RY - 1, STONE[4]); for (let k = 0; k < RX * 3; k++) { const a = r() * R2, d = Math.sqrt(r()); rect(x + Math.cos(a) * d * (RX - 3), y - h + Math.sin(a) * d * (RY - 2), 1 + r() * 2, 1, r() < 0.6 ? STONE[3] : STONE[5]); }
      for (let k = 0; k < 14; k++) { const a = (k / 14) * R2 + RX, e = RX * 0.72; line(x + Math.cos(a) * e, y - h + Math.sin(a) * e * FLAT, x + Math.cos(a) * (RX - 1), y - h + Math.sin(a) * (RX - 1) * FLAT, STONE[2]); }
    };
    step(SY, 48, 6); step(SY - 6, 37, 6);
    /* the pedestal: a block with a moulded foot and top and a bronze plate on its front */
    const py = SY - 2; oval(x + 3, py + 3, 24, 6, 'rgba(30,20,38,0.35)');
    rect(x - 22, py - 6, 44, 11, STONE[4]); rect(x - 22, py - 6, 44, 1, STONE[5]); rect(x + 15, py - 5, 7, 10, STONE[2]); rect(x - 22, py + 4, 44, 1, STONE[1]); rect(x - 22, py - 6, 1, 10, STONE[5]);
    rect(x - 18, py - 34, 36, 28, STONE[3]); rect(x - 18, py - 34, 4, 28, STONE[4]); rect(x + 11, py - 34, 7, 28, STONE[1]); for (let i = 0; i < 26; i++) rect(x - 13 + r() * 23, py - 33 + r() * 26, 1 + r() * 2, 1, r() < 0.5 ? STONE[2] : STONE[4]);
    rect(x - 12, py - 28, 22, 17, STONE[0]); rect(x - 11, py - 27, 20, 15, '#6d5128'); rect(x - 11, py - 27, 20, 1, '#c49d57'); rect(x - 11, py - 27, 1, 15, '#a07d42'); poly([x - 5, py - 24, x + 3, py - 24, x + 3, py - 19, x - 1, py - 14, x - 5, py - 19], '#c9a558'); rect(x - 1, py - 24, 1, 9, '#6d5128'); rect(x - 5, py - 21, 8, 1, '#6d5128');
    rect(x - 21, py - 46, 42, 13, STONE[4]); rect(x - 21, py - 46, 42, 1, STONE[5]); rect(x - 21, py - 37, 42, 4, STONE[2]); rect(x - 21, py - 37, 42, 1, STONE[5]); rect(x + 14, py - 37, 7, 4, STONE[1]); rect(x - 19, py - 33, 38, 2, 'rgba(30,20,38,0.45)');
    /* the knight himself */
    const f = mkCanvas(110, 100), T0 = T; T = 0.4;
    drawHuman(f.getContext('2d'), 50, 94, 1, { still: true, feet: [5, 0, -5, 0], arm: 0.42, wpn: -1.28, reach: 0.86, weapon: 'sword', off: 'down', cape: 0.5, lean: 0 }, Object.assign({}, kit.K, { s: 1.32 }), kit.sword); T = T0;
    /* but a special sword lives even in his stone hand: a short loop that is shown like the cloth of the stalls (t.live at t.val) */
    const q = HELD.p, id = kit.sword.fx; t.val = t.live = null; if (id) { const x0 = Math.min(q[0], q[2]) - 14, y0 = Math.min(q[1], q[3]) - 16, w = Math.abs(q[2] - q[0]) + 28, h = Math.abs(q[3] - q[1]) + 32, B = [q[0] - x0, q[1] - y0, q[2] - x0, q[3] - y0]; t.live = Array.from({ length: 24 }, (_, i) => { const cv = mkCanvas(w, h); T = 3 + i / 7; try { fxBlade(cv.getContext('2d'), id, B[0], B[1], B[2], B[3], 0.35); } finally { T = T0; } return cv; }); t.val = { x: x - 50 + Math.floor(x0), y: py - 40 - 94 + Math.floor(y0) }; }
    spr(c, -t.x, -t.y, 1); oval(x + 6, py - 40, 14, 3, 'rgba(30,20,38,0.4)'); c.drawImage(toStone(f), x - 50 - t.x, py - 40 - 94 - t.y);
    c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 80; i++) { const a = r() * 3.14, k = r() < 0.5 ? 48 : 37; dot(x + Math.cos(a) * k * (0.94 + r() * 0.06), SY - (k > 40 ? 3 : 9) + Math.sin(a) * k * FLAT - r() * 4, r() < 0.6 ? '#56603a' : '#6f7646'); }
    c.globalCompositeOperation = 'source-over'; grade(c, t.x, t.y, t.cv.width, t.cv.height);
  }
