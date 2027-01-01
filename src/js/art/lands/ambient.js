/* art/lands/ambient.js: leaves, mist, fireflies and snow in the air */

/* ---------- ambient life: leaves, mist motes, fireflies, snow (never butterflies) ---------- */
function ambNew(kind, anywhere) {
  const W = WB.w || 640, p = { kind, x: rand(-8, W + 8), y: 0, ph: rand(0, 20), d: rand(0.55, 1.15), v: Math.random() };
  if (kind === 'leaf' || kind === 'snow') p.y = anywhere ? rand(VIEW_Y0 - 10, GROUND) : VIEW_Y0 - rand(6, 40);
  else if (kind === 'firefly') p.y = rand(190, GROUND - 6);
  else p.y = rand(160, GROUND - 4);
  return p;
}
function makeAmbient(th) { const a = []; for (const [k, n] of th.amb) for (let i = 0; i < n; i++) a.push(ambNew(k, true)); return a; }
function updateAmbient(list, dt, dcam) {
  const W = WB.w || 640;
  for (let i = 0; i < list.length; i++) {
    const p = list[i]; p.ph += dt; p.x -= dcam * p.d;
    if (p.kind === 'leaf') { p.y += (13 + p.v * 12) * p.d * dt; p.x += (Math.sin(p.ph * 1.7 + p.v * 6) * 18 + 7) * dt; }
    else if (p.kind === 'snow') { p.y += (12 + p.v * 16) * p.d * dt; p.x += (Math.sin(p.ph * 1.3 + p.v * 6) * 6 + 4) * dt; }
    else if (p.kind === 'firefly') { p.x += Math.sin(p.ph * 0.9 + p.v * 9) * 11 * dt; p.y += Math.cos(p.ph * 1.3 + p.v * 5) * 8 * dt; }
    else { p.x += (3 + Math.sin(p.ph * 0.5 + p.v * 4) * 4) * dt; p.y += Math.sin(p.ph * 0.8 + p.v * 7) * 2 * dt; }
    if (p.x < -12) p.x += W + 24; else if (p.x > W + 12) p.x -= W + 24;
    if (p.kind === 'leaf' || p.kind === 'snow') { if (p.y > GROUND + 3) list[i] = ambNew(p.kind, false); }
    else p.y = clamp(p.y, 150, GROUND - 2);
  }
}
function drawAmbient(b, list, Y, th) {
  for (const p of list) {
    const x = Math.round(p.x), y = Math.round(p.y - Y);
    if (p.kind === 'leaf') {
      const fl = Math.sin(p.ph * 5 + p.v * 9); b.fillStyle = th.leaf[(p.v * th.leaf.length) | 0];
      if (fl > 0.3) b.fillRect(x, y, 2, 1); else if (fl < -0.3) b.fillRect(x, y, 1, 2); else { b.fillRect(x, y, 1, 1); b.fillRect(x + 1, y + 1, 1, 1); }
    } else if (p.kind === 'snow') { const big = p.d > 1.02; b.fillStyle = big ? 'rgba(232,236,242,.95)' : 'rgba(200,208,222,.75)'; b.fillRect(x, y, big ? 2 : 1, big ? 2 : 1); }
    else if (p.kind === 'firefly') {
      const a = 0.5 + 0.5 * Math.sin(p.ph * 2.6 + p.v * 10); if (a < 0.2) continue;
      b.fillStyle = rgba('#f2e9a8', 0.45 + a * 0.55); b.fillRect(x, y, 1, 1); light(x + 0.5, y + 0.5, 5 + a * 4, '#dcd88e', 0.32 * a);
    } else { const a = 0.22 + 0.28 * Math.sin(p.ph * 1.5 + p.v * 8); if (a <= 0.06) continue; b.fillStyle = rgba(th.mote, a); b.fillRect(x, y, 1, 1); }
  }
}
