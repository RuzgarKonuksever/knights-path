/* game/bosses/swamp-witch.js: what the Swamp Witch does */

/* ---------- the Swamp Witch (Misty Swamp): poison potions, a cackling hex, a crow flock that crosses the arena; her crows join at half health ---------- */
function crowTarget(e) { const h = G.hero, d = Math.sign(h.x - e.x) || 1; let tx = h.x + d * rand(170, 230); if (tx < 50 || tx > WORLD_W - 50) tx = h.x - d * rand(170, 230); return clamp(tx, 50, WORLD_W - 50); }
function crowOut(e) { e.state = 'crowOut'; e.t = 0.35; e.vx = 0; e.pot = 0; e.cackle = 1; sfx('transform'); }
function crowsJoin() { for (const x of [40, WORLD_W - 40]) { const c = makeEnemy('crow', x); c.y = 150; G.enemies.push(c); puff(x, 150, 6, '#3a3436'); } sfx('caw'); }
function feathers(x, y, n) { for (let i = 0; i < n; i++) part({ kind: 'px', x: x + rand(-10, 10), y: y + rand(-10, 10), vx: rand(-80, 80), vy: rand(-90, -10), life: rand(0.6, 1.1), size: 2, color: pick(['#2e2d33', '#1b1a1e', '#5a6072']), grav: 120, drag: 1.5 }); }
function aiWitch(e, dt) {
  const h = G.hero, dist = Math.abs(h.x - e.x), p2 = e.phase2;
  e.potT -= dt; e.crowT -= dt; e.hexT -= dt; e.minT -= dt;
  if (!e.crows) e.x += e.vx * dt;
  if (nbHold(e, dt, 'walk', 0.5)) return;
  switch (e.state) {
    case 'enter': {   // her flock sweeps in and becomes the witch, cackling
      e.t += dt;
      if (e.t < 1.3) { const s = e.t / 1.3; e.crows = true; e.fx = lerp(e.fx0, e.tx, easeInOut(s)); e.fy = GROUND - 40 - Math.sin(s * Math.PI) * 50; e.x = e.fx; e.flyDir = Math.sign(e.tx - e.fx0) || 1; if (!e.cawed) { e.cawed = true; sfx('caw'); } }
      else if (!e.formed) { e.formed = true; e.crows = false; e.x = e.tx; e.alpha = 1; sfx('transform'); puff(e.x, e.y - 24, 12, '#2a2630', true); feathers(e.x, e.y - 30, 10); nbFace(e); }
      if (e.t >= 1.6 && !e.cackled) { e.cackled = true; e.cackle = 1; sfx('witch'); bossBanner(e); sayBossLine(); }
      if (e.t >= 2.9) { e.cackle = 0; e.phased = false; e.state = 'walk'; bossReady(e); }
      break;
    }
    case 'walk': {   // keeps her distance; too close for too long and she scatters into crows
      nbFace(e); e.cackle = 0;
      let want = dist < 150 ? -1 : dist > 260 ? 1 : 0;
      if ((e.x < 60 || e.x > WORLD_W - 60) && want * e.face * (e.x < 60 ? -1 : 1) > 0) want = 0;
      e.vx = approach(e.vx, e.face * want * (p2 ? 80 : 64), 300 * dt);
      e.close = dist < 64 ? (e.close || 0) + dt : 0;
      if (e.close > 0.9 || (e.crowT <= 0 && dist < 220)) { crowOut(e); break; }
      if (p2 && e.minT <= 0 && !G.enemies.some((m) => m.type === 'crow' && !m.gone)) { e.minT = 16; crowsJoin(); }
      if (e.potT <= 0) { e.state = 'potWind'; e.t = 0.55; e.vx = 0; break; }
      if (e.hexT <= 0) { e.state = 'cackle'; e.t = 1.0; e.vx = 0; sfx('witch'); break; }
      break;
    }
    case 'potWind': e.vx = 0; nbFace(e); e.pot = Math.min(1, (e.pot || 0) + dt * 2.4); e.t -= dt;   // a glowing bottle is raised behind her head
      if (e.t <= 0) { throwPotions(e, p2 ? 3 : 1); e.pot = 0; e.state = 'recover'; e.t = 0.5; e.potT = rand(1.9, 2.7); }
      break;
    case 'cackle':   // she throws her head back and cackles; three hexed wisps gather and fly at the knight one by one
      e.vx = 0; e.cackle = 1; e.t -= dt;
      if (e.t <= 0.6 && !e.hexed) { e.hexed = true; for (let i = 0; i < 3; i++) bp('wisp', { x: e.x - e.face * 8 + (i - 1) * 14, y: e.y - 60 - (i % 2) * 8, delay: 0.25 + i * 0.3, life: 6, dmg: 9 * G.L.dm, r: 4, glow: true, parry: true, home: 1.3 }); }
      if (e.t <= 0) { e.hexed = false; e.cackle = 0; e.state = 'recover'; e.t = 0.4; e.hexT = rand(6, 8); }
      break;
    case 'crowOut': e.t -= dt; e.vx = 0;
      if (e.t <= 0) { e.crows = true; e.phased = true; e.cackle = 0; e.fx = e.cx0 = e.x; e.fy = e.y - 28; e.tx = crowTarget(e); e.flyDir = Math.sign(e.tx - e.x) || 1; e.s = 0; e.state = 'crows'; e.hitDone = false; e.dip = clamp((h.x - e.cx0) / ((e.tx - e.cx0) || 1), 0.2, 0.8); puff(e.x, e.y - 26, 10, '#2a2630', true); feathers(e.x, e.y - 30, 8); }
      break;
    case 'crows': {   // the flock swoops across, down to chest height where the knight stood: jump, roll or block
      e.s += dt / (p2 ? 1.0 : 1.2); const s = Math.min(1, e.s), u = Math.abs(s - e.dip) / Math.max(e.dip, 1 - e.dip);
      e.fx = lerp(e.cx0, e.tx, easeInOut(s)); e.fy = GROUND - 26 - u * u * 80; e.x = e.fx;
      if (!e.hitDone && !h.dead && Math.abs(h.x - e.fx) < 22) { const r = hRect(h); if (r.y0 < e.fy + 10 && r.y1 > e.fy - 12) { e.hitDone = true; hurtHero(e.dmg * 0.8, e.fx - e.flyDir * 30, {}); } }
      e.cawS = (e.cawS || 0) - dt; if (e.cawS <= 0) { e.cawS = 0.4; sfx('caw'); }
      if (s >= 1) { e.state = 'crowIn'; e.t = 0.35; e.x = e.tx; sfx('transform'); puff(e.x, e.y - 24, 10, '#2a2630', true); }
      break;
    }
    case 'crowIn': e.t -= dt; if (e.t <= 0.2) { e.crows = false; nbFace(e); } if (e.t <= 0) { e.phased = false; e.state = 'walk'; e.crowT = rand(5, 7); e.close = 0; } break;
    case 'recover': e.vx = approach(e.vx, 0, 600 * dt); e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;
  }
}
function throwPotions(e, n) {   // lobbed at the knight; where they burst, a poison puddle bubbles for a moment
  const h = G.hero, x0 = e.x + e.face * 6, y0 = e.y - 48, Tf = 0.85, g = 900;
  for (let i = 0; i < n; i++) { const tx = clamp(h.x + h.vx * 0.3 + (i - (n - 1) / 2) * 70, 16, WORLD_W - 16); bp('potion', { x: x0, y: y0, vx: (tx - x0) / Tf, vy: (GROUND - 4 - y0 - 0.5 * g * Tf * Tf) / Tf, grav: g, dmg: 8 * G.L.dm, life: 3, spin: rand(0, 6), p2: e.phase2 }); }
  sfx('swing', -1, 0);
}
