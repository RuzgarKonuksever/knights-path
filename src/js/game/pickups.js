/* game/pickups.js: coins, hearts and arrows on the ground */

/* ---------- pickups ---------- */
function dropPickup(kind, x, y, vx, vy) { G.pickups.push({ kind, x, y, vx: vx == null ? rand(-80, 80) : vx, vy: vy == null ? rand(-260, -160) : vy, t: 0, spin: rand(0, 6), onGround: false }); }
function updatePickups(dt) {
  const h = G.hero;
  for (const p of G.pickups) {
    p.t += dt; p.spin += dt * 5;
    if (p.kind === 'coin' && !h.dead && p.t > 0.35) {
      const dx = h.x - p.x, dy = h.y - 22 - p.y, d = Math.hypot(dx, dy) || 1;
      if (d < 70 || G.phase === 'victory') p.magnet = true;
      if (p.magnet) { p.x += (dx / d) * 380 * dt; p.y += (dy / d) * 380 * dt; }
    }
    if (!p.magnet) {
      const py = p.y; p.vy = Math.min(p.vy + 900 * dt, 700); p.x = clamp(p.x + p.vx * dt, 10, WORLD_W - 10); p.y += p.vy * dt; p.onGround = false;
      let floor = GROUND - 6; for (const pl of G.L.plats) if (py <= pl.y - 5.5 && p.y >= pl.y - 6 && p.x > pl.x && p.x < pl.x + pl.w) { floor = pl.y - 6; break; }
      if (p.y >= floor) { p.y = floor; if (p.vy > 60) { p.vy = -p.vy * 0.35; p.vx *= 0.6; } else { p.vy = 0; p.vx *= 0.8; p.onGround = true; } }
    }
    if (!h.dead && p.t > 0.25 && Math.abs(h.x - p.x) < 18 && p.y > h.y - 52 && p.y < h.y + 8) collect(p);
  }
  G.pickups = G.pickups.filter((p) => !p.gone);
}
function collect(p) {
  const h = G.hero; p.gone = true;
  if (p.kind === 'coin') { G.coins += G.coinV || 1; sfx('coin'); part({ kind: 'star', x: p.x, y: p.y, life: 0.25, size: 4, color: '#f0d890' }); }
  else if (p.kind === 'heart') { h.hp = Math.min(h.maxHp, h.hp + HEART_HP); sfx('heart'); floatText(h.x, h.y - 56, '+1 heart', '#e8a0a0'); if (h.hp > h.maxHp * 0.6) G.said.struggle = false; }
  else { h.arrows = Math.min(30, h.arrows + 5); sfx('arrowsPick'); floatText(h.x, h.y - 56, '+5 arrows', '#efe3c4'); }
}
function supplies() {
  const h = G.hero, x = clamp(h.x + rand(-120, 120), 60, WORLD_W - 60);
  if (h.hp < h.maxHp * 0.8) G.pickups.push({ kind: 'heart', x, y: -20, vx: 0, vy: 0, t: 0, spin: 0 });
  if (h.arrows < 10) G.pickups.push({ kind: 'arrows', x: clamp(x + 60, 60, WORLD_W - 60), y: -40, vx: 0, vy: 0, t: 0, spin: 0 });
}
