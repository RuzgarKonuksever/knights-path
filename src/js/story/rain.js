/* story/rain.js: rain, drops on the ground, rings on puddles, leaves on the wind (part of Film) */

  /* ---------- rain ---------- */
  /* slanted streaks in three depths; k: how hard, wx: how far the wind carries a drop while it falls the whole height */
  function rain(b, t, k, wx) {
    if (k <= 0.01) return;
    for (const [n, v, len, a, col, s] of [[70, 1.35, 5, 0.26, '#a9b9c8', 1], [46, 1.75, 8, 0.4, '#bccad6', 5], [15, 2.3, 13, 0.5, '#d8e2ea', 9]]) { b.fillStyle = rgba(col, a);
      for (let i = 0; i < n * k; i++) { const u = fr(t * v * (0.92 + hash(i * 3 + s) * 0.16) + hash(i + s)), lap = Math.floor(t * v * (0.92 + hash(i * 3 + s) * 0.16) + hash(i + s)), x = hash(i * 7.1 + lap * 3.3 + s) * (W + Math.abs(wx) + 20) - 10 - (wx < 0 ? 0 : wx), y = u * (FH + 20) - 14; for (let j = 0; j < len; j += 2) b.fillRect(Math.round(x + wx * (y + j) / FH), Math.round(y + j), 1, 2); } }
  }
  /* where the drops land: little crowns on the ground between y0 and y1, cx = camera */
  function splashes(b, t, k, y0, y1, n, cx) {
    for (let i = 0; i < n * k; i++) { const p = 0.42, q = t / p + hash(i + 0.7), lap = Math.floor(q), u = q - lap, X = hash(i * 5.3 + lap * 1.9) * (W + 40), x = Math.round(((X - cx) % (W + 40) + W + 40) % (W + 40) - 20), y = Math.round(lerp(y0, y1, hash(i * 2.9 + lap))); b.fillStyle = rgba('#c2d0dc', 0.62 * (1 - u)); if (u < 0.35) { b.fillRect(x, y - 1, 1, 1); b.fillRect(x - 1, y, 3, 1); } else { const s = u < 0.65 ? 1 : 2; b.fillRect(x - s, y - s, 1, 1); b.fillRect(x + s, y - s, 1, 1); if (s === 1) b.fillRect(x, y - 2, 1, 1); } }
  }
  /* rings on the puddles */
  function ripples(b, t, k, cx, col) {
    PUDDLES.forEach(([px, py, rw, rh], j) => { for (let i = 0; i < 4; i++) { if (hash(i + j * 9) > k) continue; const p = 0.9, q = t / p + hash(i * 3 + j), lap = Math.floor(q), u = q - lap, x = CX + px - cx + (hash(i + j * 5 + lap) - 0.5) * rw * 1.2, y = py + (hash(i * 2 + j + lap * 3) - 0.5) * rh * 0.9, r = 1 + u * 5; b.fillStyle = rgba(col, 0.6 * (1 - u)); const h = Math.max(1, r * 0.3); b.fillRect(Math.round(x - r), Math.round(y), 1, 1); b.fillRect(Math.round(x + r), Math.round(y), 1, 1); b.fillRect(Math.round(x - r * 0.6), Math.round(y - h), Math.max(1, Math.round(r * 1.2)), 1); b.fillRect(Math.round(x - r * 0.6), Math.round(y + h), Math.max(1, Math.round(r * 1.2)), 1); } });
  }
  /* leaves on the wind, tumbling; dir < 0: against him */
  function leaves(b, t, n, y0, y1, v, cols, k) {
    for (let i = 0; i < n; i++) { if (hash(i + 0.4) > k) continue; const s = 0.7 + hash(i + 2) * 0.7, x = (((hash(i) * (W + 40) + v * s * t) % (W + 40)) + W + 40) % (W + 40) - 20, y = lerp(y0, y1, hash(i + 5)) + Math.sin(t * (2 + hash(i + 8) * 2) + i) * 7, a = Math.sin(t * (6 + hash(i) * 5) + i * 2); b.fillStyle = cols[i % cols.length]; const w = a > 0.3 ? 3 : a > -0.4 ? 2 : 1; b.fillRect(Math.round(x), Math.round(y), w, a > 0.3 ? 1 : 2); }
  }
