/* game/projectiles.js: arrows, fireballs and orbs in flight */

/* ---------- projectiles ---------- */
function updateProjs(dt) {
  const h = pwHidden() ? NOBODY : G.hero;   // (whatever flies goes past somebody who cannot be seen)
  for (const p of G.projs) {
    p.life -= dt; if (p.life <= 0) { p.dead = true; continue; }
    if (typeof p.update === 'function') { p.update(p, dt); continue; }
    if (p.stuck) continue;
    if (p.grav) p.vy += p.grav * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.kind === 'harrow') {
      if (!p.spent) for (const e of G.enemies) {
        if (e.gone || e.hidden || e.phased || (p.hits && p.hits.includes(e))) continue;
        const r = eRect(e);
        if (p.x > r.x0 - 4 && p.x < r.x1 + 4 && p.y > r.y0 - 4 && p.y < r.y1 + 4) {
          const res = damageEnemy(e, p.dmg, Math.sign(p.vx) || 1, 'arrow', p.x, p.y, { power: p.power, crit: Math.random() < (p.power ? 0.3 : 0.08), fx: p.fx }); if (res !== 'blocked' && res !== false) { tally('arrows'); dayCount('arrows'); }
          if (res === 'blocked') { p.dead = true; G.projs.push({ kind: 'harrow', x: p.x, y: p.y, vx: -p.vx * 0.2, vy: -200, grav: 900, life: 0.6, dmg: 0, spent: true }); break; }
          if (p.power && p.pierce > 0 && res) { p.pierce--; p.hits.push(e); continue; }
          if (res) { p.dead = true; break; }
        }
      }
      if (p.power && Math.random() < 0.8) part({ kind: 'ember', x: p.x - p.vx * 0.012, y: p.y - p.vy * 0.012, vx: rand(-10, 10), vy: rand(-10, 10), life: rand(0.15, 0.3), size: 1, color: pick(['#cdeeff', '#9fd8ff', '#ffffff']) });
      if (p.y >= GROUND - 1) { p.y = GROUND - 1; p.stuck = true; p.life = Math.min(p.life, 1.2); dust(p.x, GROUND, 2); }
      if (p.x < -40 || p.x > WORLD_W + 40) p.dead = true;
    } else if (p.kind === 'earrow' || p.kind === 'fireball' || p.kind === 'flame' || p.kind === 'orb') {
      if (p.kind === 'orb' && p.home && !h.dead) {   // bends a little toward the knight
        const cur = Math.atan2(p.vy, p.vx), sp = Math.hypot(p.vx, p.vy); let d = Math.atan2(h.y - 24 - p.y, h.x - p.x) - cur; d = Math.atan2(Math.sin(d), Math.cos(d));
        const na = cur + clamp(d, -p.home * dt, p.home * dt); p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp;
      }
      if (!h.dead) {
        const r = hRect(h), pad = p.kind === 'fireball' ? 6 : p.kind === 'orb' ? 5 : 2;
        if (p.x > r.x0 - pad && p.x < r.x1 + pad && p.y > r.y0 - pad && p.y < r.y1 + pad) { hurtHero(p.dmg, p.x - Math.sign(p.vx || 1) * 60, {}); if (p.kind === 'fireball') boom(p.x, p.y, p.small); else if (p.kind === 'orb') orbPop(p.x, p.y); p.dead = true; continue; }
      }
      if (p.y >= GROUND - 2) {
        if (p.kind === 'earrow') { p.y = GROUND - 1; p.stuck = true; p.life = 1.2; }
        else if (p.kind === 'fireball') { boom(p.x, GROUND - 4, p.small); p.dead = true; }
        else if (p.kind === 'orb') { orbPop(p.x, GROUND - 4); p.dead = true; }
        else { p.y = GROUND - 2; p.vy = -Math.abs(p.vy) * 0.2; }
      }
      if (p.kind === 'fireball' && Math.random() < (p.small ? 0.4 : 0.7)) part({ kind: 'ember', x: p.x + rand(-3, 3), y: p.y + rand(-3, 3), vx: rand(-20, 20), vy: rand(-30, 10), life: rand(0.25, 0.45), size: p.small ? 1 : 2, color: pick(['#f2c66a', '#e8863a', '#fff1c0']) });
      if (p.kind === 'orb' && Math.random() < 0.6) part({ kind: 'ember', x: p.x + rand(-3, 3), y: p.y + rand(-3, 3), vx: rand(-15, 15), vy: rand(-25, 5), life: rand(0.25, 0.5), size: 1, color: pick(['#b88ad8', '#6a3a8a', '#e0c8f0']) });
      if (p.x < -60 || p.x > WORLD_W + 60) p.dead = true;
    } else if (p.kind === 'shock' || p.kind === 'dwave') {
      if (!h.dead && !p.hitHero && Math.abs(h.x - p.x) < 14 && h.y > GROUND - (p.h || 24) + 4) { p.hitHero = true; hurtHero(p.dmg, p.x - Math.sign(p.vx) * 50, { heavy: true }); }
      if (Math.random() < 0.5) part(p.kind === 'dwave' ? { kind: 'ember', x: p.x, y: GROUND - rand(2, p.h || 30), vx: rand(-30, 30), vy: rand(-60, -10), life: 0.4, size: 2, color: pick(['#a8382c', '#e0907a', '#3a1a1a']) }
        : { kind: 'puff', x: p.x, y: GROUND - 2, vx: rand(-30, 30), vy: rand(-60, -20), life: 0.4, size: rand(1.5, 3), grow: 6, color: G.th.dust, grav: 100, drag: 2 });
      if (p.x < -30 || p.x > WORLD_W + 30) p.dead = true;
    } else if (p.kind === 'bk') bossProj(p, dt, h);   // the Northern Journey bosses' projectiles and hazards (game/bosses/projectiles.js)
  }
  G.projs = G.projs.filter((p) => !p.dead);
}
