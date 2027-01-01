/* story/weather.js: stars, sun, sunbeams, birds, breath in the cold (part of Film) */

  /* ---------- weather, light and small life ---------- */
  const fr = (v) => v - Math.floor(v);
  function stars(b, t, k, cy, n) { // they twinkle; k fades them out at dawn
    if (k <= 0.01) return;
    for (let i = 0; i < n; i++) { const a = k * (0.35 + 0.65 * hash(i + 0.3)) * (0.75 + 0.25 * Math.sin(t * (1.2 + hash(i) * 2) + i)); b.fillStyle = rgba(i % 5 ? '#c8cede' : '#fff4dc', a); const x = Math.round(CX + (hash(i * 1.7) - 0.5) * (W + 20)), y = Math.round(-60 + hash(i * 3.1) * 150 - cy); b.fillRect(x, y, 1, 1); if (i % 13 === 0) { b.fillStyle = rgba('#c8cede', a * 0.45); b.fillRect(x - 1, y, 3, 1); b.fillRect(x, y - 1, 1, 3); } }
  }
  function sun(b, x, y, r, k, cols) { spr(b, x, y, 1); b.globalAlpha = Math.min(1, k * 1.6); disc(0, 0, r + 1, cols[0]); disc(0, 0, r, cols[2]); b.globalAlpha = 1; glow(b, x, y, r * 8, cols[1], 0.42 * k); glow(b, x, y, r * 2.6, cols[0], 0.42 * k); }
  /* sunbeams from (x, y): soft wedges between the angles a0 and a1 that breathe slowly */
  function rays(b, x, y, len, a0, a1, n, t, col, k) {
    if (k <= 0.01) return; b.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const a = lerp(a0, a1, (i + 0.5 + 0.3 * Math.sin(t * 0.13 + i * 2.1)) / n), w = (a1 - a0) / n * (0.16 + 0.26 * hash(i + 5)), v = k * (0.35 + 0.65 * Math.sin(t * (0.35 + hash(i) * 0.3) + i * 1.9) ** 2) / 3, g = b.createRadialGradient(x, y, 4, x, y, len * (0.7 + 0.3 * hash(i + 11)));
      g.addColorStop(0, rgba(col, v)); g.addColorStop(0.45, rgba(col, v * 0.6)); g.addColorStop(1, rgba(col, 0)); b.fillStyle = g;
      for (const m of [1, 0.62, 0.28]) { b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a - w * m) * len, y + Math.sin(a - w * m) * len); b.lineTo(x + Math.cos(a + w * m) * len, y + Math.sin(a + w * m) * len); b.fill(); }   // three nested wedges: a soft edge
    }
    b.globalCompositeOperation = 'source-over';
  }
  function birds(b, t, x, y, n, v, col, seed) { // a loose flock far away, wings beating and gliding
    b.fillStyle = col;
    for (let i = 0; i < n; i++) { const h = hash(i + seed), px = Math.round(x + v * t - ((i + 1) >> 1) * 9 * Math.sign(v) - h * 5 + Math.sin(t * 0.7 + i) * 2), py = Math.round(y + (i % 2 ? 1 : -1) * ((i + 1) >> 1) * 4.5 + h * 3 + Math.sin(t * 1.1 + i * 2) * 1.5), w = fr(t * 0.3 + h) < 0.45 ? 1 : Math.round(Math.sin(t * 8 + i * 2.3) * 1.6); b.fillRect(px, py, 1, 1); b.fillRect(px - 1, py - (w > 1 ? 1 : 0), 1, 1); b.fillRect(px + 1, py - (w > 1 ? 1 : 0), 1, 1); b.fillRect(px - 2, py - w, 1, 1); b.fillRect(px + 2, py - w, 1, 1); }
  }
  function motes(b, t, n, y0, y1, col, k, vx) { for (let i = 0; i < n; i++) { const x = fr(hash(i) + t * (vx || 0.006) * (0.5 + hash(i + 9)) + Math.sin(t * 0.5 + i) * 0.008) * (W + 10) - 5, y = lerp(y0, y1, fr(hash(i + 40) - t * 0.012 * (1 + hash(i + 3)))) + Math.sin(t * 0.8 + i * 3) * 3, a = k * (0.3 + 0.7 * Math.sin(t * 1.3 + i * 4) ** 2); if (a < 0.05) continue; b.fillStyle = rgba(col, a); b.fillRect(Math.round(x), Math.round(y), 1, 1); } }
  function breath(b, x, y, dir, age, k) { if (age < 0 || age > 1.1) return; const u = age / 1.1; for (let i = 0; i < 5; i++) { b.fillStyle = rgba('#e8ecf2', k * (1 - u) * (0.5 - i * 0.06)); const s = 1 + Math.round(u * 2.4 * hash(i + 2)); b.fillRect(Math.round(x + dir * (1 + u * (5 + i * 2.2))), Math.round(y - u * (2 + i * 0.9) + (i % 2)), s, s); } }
