/* online/duel/arrows.js: arrows in the air, and arrows that drop from the sky */

/* ---------- arrows in the air and arrows that drop from the sky ---------- */
function dlTell(D, p) { p.id = ++D.arrN; dlSend(D, 'arr', [p.id, Math.round(p.x * 10), Math.round(p.y * 10), Math.round(p.vx), Math.round(p.vy), Math.round(p.grav), p.power ? 1 : 0, dlFxNo(p.fx)]); }
/* the rival's arrow on my screen. Over the line it is only to be seen (and to be struck down), the hit is reported by his side; a computer knight's arrow (hurt > 0) hits right here */
function dlShot(R, x, y, vx, vy, grav, power, id, hurt, fx) {
  R.bow = null; R.bowRel = 0.2; R.lastAng = Math.atan2(vy, Math.abs(vx)); sfx('bow'); if (power && !(R.unseen > 0)) { sfx('powerShot'); burst(x, y, 10, '#cdeeff', 0.2); ringFx(x, y, 2, 12, '#bfe6fa', 0.2); }
  const p = { kind: 'earrow', x, y, vx, vy, grav, power, life: 2.4, id, hurt, fx: fx || '', update: dlArrowFly }; G.projs.push(p); return p;
}
function dlArrowFly(p, dt) {
  const D = G && (G.duel || G.watch), h = G && G.hero; if (!D) return;
  if (p.dead) { if (!p.told) { p.told = p.cut = true; D.parried.add(p.id); dlSend(D, 'par', p.id); } return; }   // my blade struck it out of the air
  if (p.stuck) return; p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  if (p.power && Math.random() < 0.8) part({ kind: 'ember', x: p.x - p.vx * 0.012, y: p.y - p.vy * 0.012, vx: rand(-10, 10), vy: rand(-10, 10), life: rand(0.15, 0.3), size: 1, color: pick(['#cdeeff', '#9fd8ff', '#ffffff']) });
  if (p.hurt && !h.dead && !pwHidden()) {
    const r = hRect(h); if (p.x > r.x0 - 4 && p.x < r.x1 + 4 && p.y > r.y0 - 4 && p.y < r.y1 + 4) { const s = Math.sign(p.vx) || 1, a = dlSuffer(D, p.hurt, s, false); if (a[0]) { dlTold(D, true, a, s, 4 | (p.power ? 8 : 0), p.x - h.x, p.y - h.y, T); p.told = p.dead = true; if (a[0] === 2) dlBounce(p); if (h.dead) dlFell(D); return; } }
  }
  if (p.y >= GROUND - 1) { p.y = GROUND - 1; p.stuck = true; p.life = Math.min(p.life, 1.2); dust(p.x, GROUND, 2); }
  if (p.x < -40 || p.x > WORLD_W + 40) p.told = p.dead = true;
}
const dlBounce = (p) => G.projs.push({ kind: 'harrow', x: p.x, y: p.y, vx: -p.vx * 0.2, vy: -200, grav: 900, life: 0.6, dmg: 0, spent: true });   // off the shield
function dlSupply(D, dt) {   // the left side (the one who made the code) decides where and when a few arrows drop, for whoever is quicker
  D.dropT -= dt; if (D.dropT > 0 || D.drops.size) return; D.dropT = rand(12, 16);
  const i = ++D.dropN, x = Math.round(clamp((G.hero.x + D.R.x) / 2 + rand(-170, 170), 60, WORLD_W - 60)); dlDrops(D, i, x); dlSend(D, 'drop', [i, x]);
}
function dlDrops(D, i, x) { const p = { kind: 'arrows', x, y: -20, vx: 0, vy: 0, t: 0, spin: 0 }; D.drops.set(i, p); G.pickups.push(p); }
function dlPicked(R) { R.arrows = Math.min(30, R.arrows + 5); sfx('arrowsPick'); floatText(R.x, R.y - 56, '+5 arrows', '#efe3c4'); }
