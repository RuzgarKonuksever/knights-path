/* story/knight.js: the knight of the films: he can sit, eat, bow his head, walk (part of Film) */

  /* ---------- the knight of the films: the game's own armour on a body that can sit, bow his head and use both hands ---------- */
  const K0 = { hy: 20, hx: 0, ln: 0, sl: 0, hdx: 0, hdy: 0, hr: 0, nx: 3, ny: 0, fx: -3, fy: 0, ax: 1.5, ay: 11, bx: 0, by: 11.5, wind: 0.1, spread: 0 };
  /* moves: [start, length, { what changes }], each eases in from wherever the body is then */
  function act(keys, t, base) { const p = Object.assign({}, K0, base); for (const k of keys) if (t > k[0]) { const u = smooth(t, k[0], k[0] + k[1]); for (const i in k[2]) p[i] += (k[2][i] - p[i]) * u; } return p; }
  function cloak(K, sh, hip, ln, p, t) {   // the cape: six bits of cloth, blown back by the wind, folding onto the ground when he sits
    const C = K.cape, f = p.wind, n = 6, L = (hip - sh + 11) / n, out = [], inn = []; let x = -3 + ln, y = sh + 1, ix = 1 + ln, iy = sh;
    out.push(x, y); inn.push(ix, iy);
    for (let i = 1; i <= n; i++) {
      const a = Math.PI / 2 + 0.16 + f * (0.3 + i * 0.09) + Math.sin(t * (3 + f * 4.5) - i * 0.95) * (0.05 + f * 0.2) * (i / n) * 1.3; x += Math.cos(a) * L - p.spread * 0.8; y += Math.sin(a) * L;
      const b = Math.PI / 2 + f * (0.16 + i * 0.05) + Math.sin(t * (3 + f * 4.5) - i * 0.95 - 0.5) * (0.04 + f * 0.13) * (i / n); ix += Math.cos(b) * L * 0.98 - 0.25; iy += Math.sin(b) * L * 0.96;
      if (y > -1) { x -= (y + 1) * 0.7; y = -1; } if (iy > -1) iy = -1;
      out.push(x, y); inn.push(ix, iy);
    }
    const pts = out.slice(); for (let i = n; i >= 0; i--) pts.push(inn[i * 2], inn[i * 2 + 1]); poly(pts, C[0]);
    for (let i = 1; i <= n; i++) { line(out[i * 2 - 2] + 1.5, out[i * 2 - 1], out[i * 2] + 2, out[i * 2 + 1], C[1]); line(out[i * 2 - 2], out[i * 2 - 1], out[i * 2], out[i * 2 + 1], C[2]); }
    for (let i = 2; i <= n; i++) line((out[i * 2 - 2] + inn[i * 2 - 2] * 1.4) / 2.4, out[i * 2 - 1], (out[i * 2] + inn[i * 2] * 1.4) / 2.4, out[i * 2 + 1], C[1]);
    if (K.cloth) capeLife(K.cloth, out, inn);   // stars, embers or a golden shine
  }
  function man(c, x, y, face, p, kit, t, o) {   // o: { sword: at the hip, hold(hand x, y): something in his near hand, before(): behind him }
    o = o || {}; const K = kit.K, X = x + face * Math.round(p.hx), hip = -Math.round(p.hy), sh = hip - 14 + Math.round(p.sl), ln = Math.round(p.ln);
    spr(c, X, y, face);
    const nx = 1 + ln, fx = -2 + ln, ay = sh + 2, hx = p.nx - p.hx, fx2 = p.fx - p.hx;
    cloak(K, sh, hip, ln, p, t);
    if (o.shield !== false && K.shield) shieldBack(K.shield, -5 + Math.round(ln * 0.5), sh + 8);
    armDraw(fx, ay, fx + p.bx, ay + p.by, K, true); if (o.far) o.far(fx + p.bx, ay + p.by);
    legDraw(-1.5, hip, fx2, p.fy, K, true); legDraw(1.5, hip, hx, p.ny, K, false);
    torsoDraw(K, sh, hip, ln);
    if (kit.sword && o.sword !== false) { const a = 2.55 + p.wind * 0.12 - clamp((20 - p.hy) / 20, 0, 1) * -0.42; swordDraw(1, hip + 0.5, a, kit.sword, false); fxHeld(c, kit.sword, 0, null); spr(c, X, y, face); rect(-1, hip - 1, 3, 2, K.belt); }
    const hd = ln + Math.round(p.hdx), hyy = sh + Math.round(p.hdy);
    if (Math.abs(p.hr) > 0.04) { spr(c, X, y, face, { rot: p.hr, px: hd, py: hyy - 1 }); headDraw(K, { cape: p.wind }, hd, hyy); spr(c, X, y, face); } else headDraw(K, { cape: p.wind }, hd, hyy);
    if (o.hold) o.hold(nx + p.ax, ay + p.ay);
    armDraw(nx, ay, nx + p.ax, ay + p.ay, K, false); if (K.plate) { limb(7, -4, hip); plateLife(c, K, p.wind, face, 1); }   // what lives on a special armour
  }
  /* walking: d = distance walked. A foot stands still on the ground, then swings forward; steps() counts the footfalls */
  const ST = 0.62, STEP = 7, CYC = 2 * STEP / ST;
  function foot(d, off, lift) { let p = d / CYC + off; p -= Math.floor(p); if (p < ST) return [Math.floor(d + STEP - 2 * STEP * p / ST) - Math.floor(d), 0]; const u = (p - ST) / (1 - ST); return [-STEP + 2 * STEP * u * u * (3 - 2 * u), -Math.sin(Math.PI * u) * lift]; }
  function walk(d, k, o) { // k: 0 standing .. 1 walking; o: { heavy }
    const a = foot(d, 0, o.lift || 4), b = foot(d, 0.5, o.lift || 4), ph = d / CYC * Math.PI * 4, s = Math.sin(d / CYC * Math.PI * 2);
    return Object.assign({}, K0, { nx: lerp(3, a[0], k), ny: a[1] * k, fx: lerp(-3, b[0], k), fy: b[1] * k, hy: 20 - k * (0.6 + 0.8 * Math.cos(ph - 0.6)) - (o.heavy || 0) * k * 0.8, ln: k * (1 + (o.heavy || 0) * 2), ax: lerp(1.5, 1 - s * 4, k), ay: lerp(11, 10.6 - Math.abs(s), k), bx: lerp(0, 1 + s * 4, k), by: 10.8 });
  }

  const at = (x, y, fn) => { const X = SP.x, Y = SP.y; SP.x += Math.round(x) * SP.f; SP.y += Math.round(y); fn(); SP.x = X; SP.y = Y; };   // draw something with its own middle at a point of the figure being drawn
