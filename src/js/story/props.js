/* story/props.js: the roast, the food pouch and the camp fire (part of Film) */

  /* ---------- props ---------- */
  function meat(n) { // a roast on the bone, around (0, 0): n bites are gone
    line(-6, 1, 6, 0, '#e9e0ca', 2); rect(-8, -1, 2, 2, '#f6efdc'); rect(-8, 1, 2, 2, '#d8cbb0'); if (n > 3) { rect(5, -1, 2, 3, '#f0e6cf'); return; }
    const r = 5.2 - n * 0.9, x = 1.6 - n * 0.9, h = 4 - n * 0.35; oval(x, 0, r + 0.6, h + 0.5, '#43180f'); oval(x, 0, r - 0.2, h - 0.3, '#8f3f2a'); oval(x - 0.4, -0.8, r * 0.76, h * 0.62, '#b9603c'); oval(x - 1, -1.6, r * 0.4, 1.1, '#e39a68');
    if (n) { rect(x + r - 1.4, -2, 2, 1, '#efb890'); rect(x + r - 0.8, 0, 2, 1, '#efb890'); }
  }
  function pouch(m) { // his food pouch: 1 closed, -1 held by its bottom with the mouth open, 0 lying empty on the ground
    if (!m) { oval(0, 0, 4.5, 1.6, '#5a4029'); oval(-0.6, -0.6, 3.2, 1, '#7d5c3c'); rect(3, -1, 2, 2, '#2f2016'); return; }
    if (m > 0) { poly([-2, 0, 2, 0, 3.6, 4, 2.6, 7, -2.6, 7, -3.6, 4], '#6d4f35'); poly([-2, 0, 0, 0, -0.6, 7, -2.6, 7, -3.6, 4], '#8a6846'); rect(-2.4, 0, 5, 1, '#3f2c1e'); rect(-1, -2, 1, 2, '#c8a870'); return; }
    poly([-1, -1, 1.4, -1, 3, 4, 4, 8, -4, 8, -3, 4], '#6d4f35'); poly([-1, -1, 0.2, -1, -0.8, 8, -4, 8, -3, 4], '#8a6846'); rect(-4, 7, 9, 1, '#2f2016'); dot(4, 8, '#c8a870'); dot(5, 9, '#c8a870');
  }
  /* a little camp fire; k: how high it burns */
  function fire(b, x, y, t, k) {
    spr(b, x, y, 1); for (const [sx, h] of [[-8, 2], [-5, 3], [6, 3], [9, 2], [0, 2]]) oval(sx, 0.4, 2.4, h * 0.7, '#4e4a4c'); line(-6, -1, 5, -3, '#4a3020', 2); line(6, -1, -5, -3, '#6a4630', 2); rect(-3, -2, 6, 1, '#ff9c40');
    if (k <= 0.02) return;
    const tongue = (dx, h, w, col, s) => { const q = Math.sin(t * 7.3 + s) * 1.3 + Math.sin(t * 12.7 + s * 2) * 0.7, hh = h * k * (0.85 + 0.2 * Math.sin(t * 9.1 + s * 3)); poly([dx - w, -2, dx - w * 0.9, -2 - hh * 0.35, dx - w * 0.3 + q * 0.4, -2 - hh * 0.7, dx + q, -2 - hh, dx + w * 0.5 + q * 0.3, -2 - hh * 0.6, dx + w, -2 - hh * 0.3, dx + w * 0.8, -2], col); };
    tongue(-3, 9, 2.6, '#c4482a', 1); tongue(3, 10, 2.6, '#c4482a', 2.4); tongue(0, 15, 4, '#e0702e', 0.3); tongue(-1, 11, 3, '#f6a63e', 1.8); tongue(1, 8, 2, '#ffd668', 3.1); tongue(0, 5, 1.5, '#fff4c0', 4.2);
    for (let i = 0; i < 7; i++) { const u = fr(t * (0.32 + hash(i) * 0.25) + hash(i + 3)); b.fillStyle = rgba(u < 0.5 ? '#ffc860' : '#e8683a', (1 - u) * 0.9 * k); b.fillRect(Math.round(x + (hash(i + 7) - 0.5) * 8 + Math.sin(u * 7 + i) * 4), Math.round(y - 10 - u * 42), 1, 1); }
  }
