/* story/drawing.js: layers, fades, glow, and actors with the light of the scene on them (part of Film) */

  /* ---------- drawing helpers ---------- */
  const SH = {};   // scratch canvases of the film: A and B two shots, E the actors, S their silhouette, U enlarged for zooms
  function sheet(k, w, h) { let o = SH[k]; if (!o || o.canvas.width !== w || o.canvas.height !== h) o = SH[k] = mkCanvas(w, h).getContext('2d'); return o; }
  const smooth = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };   // 0..1 while t goes from a to b
  const put = (b, a, cx, cy, f, g) => b.drawImage(a.cv, Math.round(CX + a.x - cx * f), Math.round(a.y - cy * (g == null ? f : g)));
  const fade = (b, k, fn) => { if (k <= 0.004) return; b.globalAlpha = k; fn(); b.globalAlpha = 1; };
  function two(b, S, k, light, cx, cy, f, g) { put(b, S[k + 0], cx, cy, f, g); fade(b, light, () => put(b, S[k + 1], cx, cy, f, g)); }   // a layer in two lights: fades from the first to the second
  function drift(b, a, off, cy, f) { const P = a.P, y = Math.round(a.y - cy * f); for (let x = -((((Math.round(off) - CX) % P) + P) % P); x < W; x += P) b.drawImage(a.cv, x, y); }
  function glow(b, x, y, r, col, a) { const g = b.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.4, rgba(col, a * 0.4)); g.addColorStop(1, rgba(col, 0)); b.globalCompositeOperation = 'lighter'; b.fillStyle = g; b.fillRect(x - r, y - r, r * 2, r * 2); b.globalCompositeOperation = 'source-over'; }

  /* actors: painted apart, then the light of the scene on them, a thin bright rim on the sun's side, and a dark outline */
  function cast(b, fn, o) {
    const e = sheet('E', W, FH), s = sheet('S', W, FH), E = e.canvas, Z = s.canvas;
    e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, W, FH); lateFor = e; try { fn(e); } finally { lateFor = null; }
    const sil = (col) => { s.globalCompositeOperation = 'copy'; s.drawImage(E, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = col; s.fillRect(0, 0, W, FH); };
    if (o.sh) { // a long shadow on the ground, away from the sun: [ground y, sideways per height, squash, strength]
      sil(o.sh[4] || '#0c0a12'); const [gy, k, m, a] = o.sh; b.save(); b.beginPath(); b.rect(0, Math.min(gy - 1, gy - 1 + m * 60), W, FH); b.clip(); b.imageSmoothingEnabled = false; b.globalAlpha = a;
      b.setTransform(1, 0, -k, -m, k * gy, gy * (1 + m)); b.drawImage(Z, 0, 0); b.restore();
    }
    e.globalCompositeOperation = 'source-atop';
    if (o.tint) { e.fillStyle = o.tint; e.fillRect(0, 0, W, FH); }
    for (const r of [o.rim, o.rim2]) if (r && r[3] > 0.01) { e.globalCompositeOperation = 'source-atop'; sil(r[0]); s.globalCompositeOperation = 'destination-out'; s.drawImage(E, -r[1], -r[2]); e.globalAlpha = r[3]; e.drawImage(Z, 0, 0); e.globalAlpha = 1; }
    sil(o.line || 'rgba(16,13,16,.8)'); b.drawImage(Z, 1, 0); b.drawImage(Z, -1, 0); b.drawImage(Z, 0, 1); b.drawImage(Z, 0, -1);
    b.drawImage(E, 0, 0); lateOut(b);   // fire and lightning have no dark line around them
  }
