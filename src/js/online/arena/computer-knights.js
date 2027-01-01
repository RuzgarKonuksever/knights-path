/* online/arena/computer-knights.js: the computer knights who stroll about */

/* ---------- the computer knights: stroll, stop, look around ---------- */
function arThink(b, dt) {
  b.a = clamp(b.a + (b.fade ? -dt * 1.6 : dt * 1.6), 0, 1); b.wait -= dt; const ox = b.x, oy = b.y, held = AR.card && AR.card.p === b;
  if (held) { b.dx = b.dy = 0; arLook(b, AR.me.x, AR.me.y); }
  else if (b.way && b.way.length) {
    const [tx, ty] = b.way[0], ex = tx - b.x, ey = (ty - b.y) / AR_UP, d = Math.hypot(ex, ey), v = b.out ? 0.78 : b.pace;
    if (d < 4) b.way.shift(); else { b.dx = (ex / d) * v; b.dy = (ey / d) * v; arStep(b, b.dx, b.dy, Math.min(dt, d / (AR_SPEED * v))); }
    if (Math.hypot(b.x - ox, b.y - oy) < 0.2 && d >= 4) { if ((b.stuck = (b.stuck || 0) + dt) > 0.6) { b.way = null; b.stuck = 0; b.wait = 0.4; } } else b.stuck = 0;
    if (!b.way || !b.way.length) { b.dx = b.dy = 0; b.way = null; if (b.out) b.fade = true; else { b.wait = rand(1.6, 6); b.turn = rand(0.5, 2); } }
  } else if (b.out) b.fade = true;
  else {
    b.dx = b.dy = 0; b.turn -= dt;
    if (b.turn < 0) { b.turn = rand(1.2, 3.4); const n = arPeople().filter((q) => q !== b && Math.hypot(q.x - b.x, q.y - b.y) < 95); if (n.length) arLook(b, n[0].x, n[0].y); else if (Math.random() < 0.3) arLook(b, ArenaArt.SX, ArenaArt.SY); else { b.view = pick([0, 0, 3, 3, 4]); b.f = pick([-1, 1]); } }
    if (b.wait < 0) { const s = arSpot(); if (Math.hypot(s[0] - b.x, s[1] - b.y) < 420) b.way = arWay(b.x, b.y, s[0], s[1]); b.wait = 1; }
  }
  arGait(b, (b.x - ox) / dt, (b.y - oy) / dt, dt);
}
/* they leave quietly when real players arrive, and come back through the gate when the place is empty */
function arKeepBots(dt) {
  const real = [...AR.men.values()].some((q) => !q.out);
  if (real) { AR.empty = 0; for (const b of AR.bots) if (!b.out && !(AR.card && AR.card.p === b)) { b.out = true; const up = b.y < 352; b.way = arWay(b.x, b.y, 500 + rand(-14, 14), up ? 207 : AR_LOW) || []; } }
  else if (AR.net !== 'wait' && (AR.empty = (AR.empty || 0) + dt) > (AR.bots.length ? 2 : 0.6) && AR.bots.filter((b) => !b.out).length < AR_BOTS.length) {
    const o = AR_BOTS.find((q) => !AR.bots.some((b) => b.n === q.n)); if (o) { AR.bots.push(arBot(o, 500 + rand(-12, 12), 208)); AR.empty = -rand(0.6, 2); }
  }
  AR.bots = AR.bots.filter((b) => !(b.fade && b.a <= 0));
}
const arBot = (o, x, y) => arMan(Object.assign({ x, y, a: 0, pace: rand(0.42, 0.6), wait: rand(0, 1), turn: 1, way: null, fade: false, k: 0 }, o));
function arFillBots() { if (AR.bots.length || [...AR.men.values()].length) return; for (const o of AR_BOTS) { const s = arSpot(70), b = arBot(o, s[0], s[1]); b.a = 1; b.wait = rand(0, 4); b.view = pick([0, 3]); b.f = pick([-1, 1]); AR.bots.push(b); } }
