/* online/arena/birds.js: pigeons on the stones and flocks above */

/* ---------- birds: a few pigeons on the stones that fly up when you come near, and now and then a flock high above ---------- */
function arBirds(dt) {
  if (!AR.doves.length) for (const [x, y] of [[612, 470], [628, 478], [600, 486], [644, 468], [372, 300], [388, 308], [360, 314]]) AR.doves.push({ x, y, h: 0, st: 0, t: rand(0, 2), f: pick([-1, 1]), pose: 0, vx: 0, vy: 0 });
  const folk = arPeople();
  for (const d of AR.doves) {
    d.t -= dt;
    if (d.st === 0) {
      if (d.t < 0) { d.t = rand(0.3, 1.5); d.pose = (Math.random() * 3) | 0; if (Math.random() < 0.4) { d.f = pick([-1, 1]); const x = d.x + d.f * rand(2, 6); if (!arIn(x, d.y)) d.x = x; } }
      const q = folk.find((p) => Math.hypot(p.x - d.x, (p.y - d.y) * 1.3) < 42); if (q) { d.st = 1; d.t = 3; d.f = d.x < q.x ? -1 : 1; d.vx = d.f * rand(55, 115); d.vy = rand(-46, 6); }
    } else if (d.st === 1) { d.x += d.vx * dt; d.y += d.vy * dt; d.h += rand(60, 90) * dt; if (d.t < 0) { d.st = 2; d.t = rand(8, 18); } }
    else if (d.st === 2) { if (d.t < 0) { const s = arSpot(120); d.f = pick([-1, 1]); d.x = s[0] - d.f * 150; d.y = s[1]; d.h = 150; d.st = 3; d.t = 2.4; } }
    else { d.x += (d.f * 150 * dt) / 2.4; d.h -= (150 * dt) / 2.4; if (d.h <= 0) { d.h = 0; d.st = 0; d.t = 0.6; if (arIn(d.x, d.y)) { d.st = 1; d.t = 3; d.vx = d.f * 80; d.vy = -20; } } }
  }
  const F = AR.flock; if (!F) { AR.flock = { wait: rand(5, 12) }; return; }
  if (F.wait > 0) { F.wait -= dt; if (F.wait <= 0) { const f = pick([-1, 1]); AR.flock = { wait: 0, f, x: f > 0 ? -90 : 1090, y: rand(120, 330), vy: rand(-9, 5) }; } }
  else { F.x += F.f * 92 * dt; F.y += F.vy * dt; if (F.x < -160 || F.x > 1160) AR.flock = { wait: rand(14, 30) }; }
}
function arDrawBirds(b, ox, oy, high) {
  const L = ArenaArt.Lv, bird = (x, y, f, i) => { b.setTransform(f, 0, 0, 1, Math.round(x) + ox, Math.round(y) + oy); b.drawImage(L.bird[Math.floor(T * 11 + i) & 3], -8, -6); };
  for (const d of AR.doves) {
    if (d.st === 2 || (d.st === 0) === high) continue; const i = d.x * 0.1;
    if (!high) { b.setTransform(d.f, 0, 0, 1, Math.round(d.x) + ox, Math.round(d.y) + oy); b.drawImage(L.dove[d.pose], -6, -10); }
    else { b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 0.2; b.fillStyle = '#26162f'; b.fillRect(Math.round(d.x + d.h * 0.4) + ox - 3, Math.round(d.y) + oy, 6, 2); b.globalAlpha = 1; bird(d.x, d.y - d.h, d.f, i); }
  }
  const F = AR.flock; if (high && F && !(F.wait > 0)) for (let i = 0; i < 5; i++) { const n = (i + 1) >> 1, x = F.x - F.f * n * 15 + Math.sin(T * 1.3 + i) * 2, y = F.y + (i % 2 ? -1 : 1) * n * 9; b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 0.15; b.fillStyle = '#26162f'; b.fillRect(Math.round(x + 62) + ox - 4, Math.round(y + 96) + oy, 8, 2); b.globalAlpha = 1; bird(x, y, F.f, i * 1.7); }
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1;
}
