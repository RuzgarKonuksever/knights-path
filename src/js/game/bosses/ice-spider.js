/* game/bosses/ice-spider.js: what the Giant Ice Spider does */

/* ---------- the Giant Ice Spider (Ice Caves): leg sweeps, webs that slow the knight, climbs to the roof and drops; spiderlings at half health ---------- */
function webSlow(dt) {   // a webbed knight wades (the strands are a 'webbed' projectile drawn over him)
  const h = G.hero; if (!(h.webT > 0)) return;
  h.webT -= dt; if (!h.roll && !h.dead) h.x = clamp(h.x - h.vx * dt * 0.55, 12, WORLD_W - 12);
}
function aiSpider(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx), p2 = e.phase2, k = p2 ? 0.8 : 1;
  e.webT -= dt; e.climbT -= dt; e.broodT -= dt;
  webSlow(dt);
  e.x += e.vx * dt;
  if (nbHold(e, dt, 'walk', 0.5)) { e.rear = Math.max(0, (e.rear || 0) - dt); return; }
  switch (e.state) {
    case 'enter':   // frost trickles from the roof, then it lowers itself on a thread, lands and rears up
      e.t += dt; e.dangle = true;
      if (e.t < 0.7) { if (Math.random() < 0.6) part({ kind: 'px', x: e.x + rand(-8, 8), y: VIEW_Y0 + 4, vx: 0, vy: rand(80, 140), life: 2, size: 1, color: '#e8f6fc', grav: 120 }); }
      else e.y = Math.min(GROUND, e.y + 150 * dt);
      if (e.y >= GROUND) { e.dangle = false; e.state = 'roar'; e.t = 1.5; e.rear = 1; sfx('stomp', 0.8); sfx('spider'); G.shake = 6; dust(e.x, e.y, 12, true); bossBanner(e); sayBossLine(); }
      break;
    case 'walk':
      e.ceil = false; e.dangle = false; e.rear = Math.max(0, (e.rear || 0) - dt * 3); nbFace(e);
      if (p2 && e.broodT <= 0 && G.enemies.filter((m) => m.type === 'spiderling' && !m.gone).length < 2) { e.state = 'brood'; e.t = 0.8; e.vx = 0; sfx('spider'); break; }
      if (dist < 84 && Math.abs(h.y - e.y) < 70) { e.state = 'sweepWind'; e.t = 0.55 * k; e.vx = 0; sfx('spider'); break; }
      if (e.climbT <= 0) { e.state = 'climb'; e.t = 0; e.vx = 0; sfx('web'); break; }
      if (e.webT <= 0 && dist > 130) { e.state = 'webWind'; e.t = 0.5; e.vx = 0; break; }
      e.vx = approach(e.vx, e.face * (dist > 140 ? (p2 ? 130 : 105) : 55), 420 * dt);
      touchHero(e, 6 * G.L.dm);
      break;
    case 'sweepWind': e.vx = 0; e.rear = Math.min(1, (e.rear || 0) + dt * 4); e.t -= dt; if (e.t <= 0) { e.state = 'sweep'; e.t = 0.22; e.hitDone = false; sfx('swing', -1, 1); slashFx(e, 16, -36, -0.9, 0.55, 64, 8, '#dff4ff', 0.16, 0.12, 0.6); } break;
    case 'sweep':   // the front legs sweep low across the ground: jump it or take it on the shield
      e.sweep = clamp(1 - e.t / 0.22, 0, 1); e.rear = Math.max(0, e.rear - dt * 6);
      nbHit(e, { x0: e.face > 0 ? e.x - 10 : e.x - 98, x1: e.face > 0 ? e.x + 98 : e.x + 10, y0: GROUND - 30, y1: GROUND }, e.dmg); e.t -= dt;
      if (e.t <= 0) { e.sweep = 0; e.state = 'recover'; e.t = 0.6 * k; }
      break;
    case 'webWind': e.vx = 0; nbFace(e); e.abd = Math.min(1, (e.abd || 0) + dt * 3); e.t -= dt; if (e.t <= 0) { shootWeb(e, p2 ? 3 : 1); e.abd = 0; e.state = 'recover'; e.t = 0.45; e.webT = rand(2.5, 3.5) * k; } break;
    case 'climb':   // a thread shot up into the roof, then it hauls itself up
      e.vx = 0; e.t += dt; e.dangle = true;
      if (e.t > 0.3) e.y = Math.max(CEIL_Y + e.h, e.y - 340 * dt);
      if (e.y <= CEIL_Y + e.h) { e.state = 'ceil'; e.t = 0; e.dangle = false; e.ceil = true; e.dropT = rand(1.6, 2.4); e.webT = 0.8; sfx('spider'); }
      break;
    case 'ceil':   // it crawls along the roof over the knight, spitting webs down at him
      e.ceil = true; e.y = CEIL_Y + e.h; nbFace(e); e.t += dt; e.dropT -= dt;
      e.vx = approach(e.vx, clamp(dx * 2.2, -160, 160), 420 * dt);
      if (e.webT <= 0 && e.dropT > 0.5) { shootWeb(e, p2 ? 2 : 1); e.webT = rand(1.6, 2.2) * k; }
      if (e.dropT <= 0 && (dist < 26 || e.t > 5)) { e.state = 'dropWind'; e.t = e.tw = 0.75 * k; e.vx = 0; sfx('spider'); }
      break;
    case 'dropWind':   // it shivers and its shadow on the ground spreads: get out from under it
      e.vx = 0; e.t -= dt;
      if (Math.random() < 0.6) part({ kind: 'px', x: e.x + rand(-14, 14), y: CEIL_Y + 4, vx: 0, vy: rand(40, 90), life: 1.2, size: 1, color: '#e8f6fc', grav: 300 });
      if (e.t <= 0) { e.state = 'drop'; e.ceil = false; e.vy = 0; }
      break;
    case 'drop':
      e.vy += 2600 * dt; e.y = Math.min(GROUND, e.y + e.vy * dt);
      if (e.y >= GROUND) {
        e.vy = 0; G.shake = 12; G.ky += 4; sfx('slam', 0.8); buzz(70); dust(e.x, e.y, 18, true); ringFx(e.x, GROUND - 2, 6, 50, '#dff4ff', 0.35); bits(e.x, GROUND, 10, ['#e8f6fc', '#bad9e7', '#ffffff']);
        if (rectsHit({ x0: e.x - 46, x1: e.x + 46, y0: e.y - 50, y1: e.y }, hRect(h))) hurtHero(e.dmg * 1.2, e.x, { heavy: true });
        e.state = 'stun'; e.t = 1.1 * k; e.climbT = rand(6, 8) * k;
      }
      break;
    case 'stun': e.vx = 0; e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;   // dazed after the drop: the moment to strike
    case 'brood': e.vx = 0; e.abd = Math.min(1, (e.abd || 0) + dt * 2); e.t -= dt; if (e.t <= 0) { brood(e, 3 - G.enemies.filter((m) => m.type === 'spiderling' && !m.gone).length); e.abd = 0; e.state = 'recover'; e.t = 0.5; e.broodT = rand(11, 14); } break;
    case 'recover': e.vx = approach(e.vx, 0, 800 * dt); e.rear = Math.max(0, (e.rear || 0) - dt * 3); e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;
  }
}
function shootWeb(e, n) {
  const h = G.hero, sx = e.x + e.face * (e.ceil ? 6 : 26), sy = e.ceil ? e.y - 8 : e.y - 18, a0 = Math.atan2(h.y - 22 - sy, h.x - sx), sp = 240;
  for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.22; bp('web', { x: sx, y: sy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, grav: 60, dmg: 4 * G.L.dm, life: 3, parry: true }); }
  sfx('web'); burst(sx, sy, 6, '#f4fbff', 0.15);
}
function brood(e, n) {   // an egg sac bursts and spiderlings scatter
  const x = clamp(e.x - e.face * 18, 20, WORLD_W - 20);
  burst(x, e.y - 24, 12, '#e8f6fc', 0.25); bits(x, e.y - 20, 12, ['#f2f8ec', '#dcecd4', '#e8f6fc']);
  for (let i = 0; i < n; i++) { const s = makeEnemy('spiderling', x); s.y = e.y - 24; s.vx = rand(-160, 160); s.vy = -rand(180, 280); s.onGround = false; s.state = 'stagger'; s.t = 0.6; G.enemies.push(s); }
}
