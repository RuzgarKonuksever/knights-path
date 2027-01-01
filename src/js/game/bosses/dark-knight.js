/* game/bosses/dark-knight.js: what the Dark Knight does */

/* ---------- The Dark Knight ---------- */
function dkHit(e, reach, dmg) { if (!e.hitDone && rectsHit(frontBox(e, reach, e.h + 10), hRect(G.hero))) { hurtHero(dmg, e.x); e.hitDone = true; } }
function aiDK(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx), p2 = e.phase2;
  const wasAir = !e.onGround; physics(e, dt, false); const landed = wasAir && e.onGround;
  e.dashT -= dt; e.leapT -= dt; e.waveT -= dt;
  switch (e.state) {
    case 'ready': case 'roar':   // continued fight: already out of the smoke, one laugh, then it fights
      e.vx = 0; e.face = Math.sign(dx) || e.face;
      if (e.state === 'roar' && (e.t -= dt) <= 0) { e.state = 'walk'; bossReady(e); }
      break;
    case 'appear':
      e.t += dt; e.face = Math.sign(dx) || -1;
      if (e.t < 1.0 && Math.random() < 0.8) smoke(e.x, e.y, 1);
      if (e.t >= 1.0 && e.hidden) { e.hidden = false; puff(e.x, e.y - 30, 16, '#2e292b', true); for (let i = 0; i < 14; i++) smoke(e.x, e.y, 1); sfx('teleport'); G.flash = 0.35; ringFx(e.x, e.y - 34, 6, 40, '#a8483e', 0.4); }
      if (e.t >= 1.5 && !e.laughed) { e.laughed = true; sfx('laugh'); bossBanner(e); }
      if (e.t >= 2.9) { e.state = 'walk'; bossReady(e); }
      break;
    case 'walk':
      e.face = Math.sign(dx) || e.face; e.arm = lerp(e.arm, 0.55, 0.15);
      if (dist < 64 && Math.abs(h.y - e.y) < 70) { e.state = 'windup'; e.t = p2 ? 0.32 : 0.42; e.vx = 0; }
      else if (dist > 200 && e.dashT <= 0) { e.state = 'dashWind'; e.t = p2 ? 0.45 : 0.6; e.vx = 0; }
      else if (e.leapT <= 0 && dist > 100) { e.state = 'leapWind'; e.t = 0.4; e.vx = 0; }
      else if (p2 && e.waveT <= 0 && dist > 140) { e.state = 'waveWind'; e.t = 0.45; e.vx = 0; }
      else e.vx = approach(e.vx, e.face * (p2 ? 135 : 115), 700 * dt);
      break;
    case 'guard': e.vx = approach(e.vx, 0, 900 * dt); e.face = Math.sign(dx) || e.face; e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;
    case 'windup': e.arm = lerp(e.arm, -2.1, 1 - Math.exp(-dt * 14)); e.t -= dt; if (e.t <= 0) { e.state = 'slash'; e.t = 0.17; e.hitDone = false; sfx('swing', -1, 1); e.vx = e.face * 120; slashFx(e, 1.3, -41.6, -2.1, 1.3, 58, 10, toHex(DK_SWORD.trail), 0.15, 0.16, 0.8); } break;
    case 'slash':
      e.arm = lerp(e.arm, 1.3, 1 - Math.exp(-dt * 30)); e.vx = approach(e.vx, 0, 800 * dt); dkHit(e, 74, e.dmg); e.t -= dt;
      if (e.t <= 0) { if (Math.random() < 0.6) { e.state = 'windup2'; e.t = 0.22; } else { e.state = 'recover'; e.t = 0.7; } }
      break;
    case 'windup2': e.arm = lerp(e.arm, 1.6, 0.3); e.t -= dt; if (e.t <= 0) { e.state = 'slash2'; e.t = 0.17; e.hitDone = false; sfx('swing', -1, 1); e.vx = e.face * 140; slashFx(e, 1.3, -41.6, 1.6, -1.7, 58, 10, toHex(DK_SWORD.trail), 0.15, 0.16, 0.8); } break;
    case 'slash2':
      e.arm = lerp(e.arm, -1.7, 1 - Math.exp(-dt * 30)); e.vx = approach(e.vx, 0, 800 * dt); dkHit(e, 74, e.dmg); e.t -= dt;
      if (e.t <= 0) { e.state = 'hop'; e.vx = -e.face * 230; e.vy = -260; e.onGround = false; }
      break;
    case 'hop': if (landed) { e.state = 'walk'; e.vx = 0; dust(e.x, e.y, 4); } break;
    case 'dashWind': e.crouch = true; e.face = Math.sign(dx) || e.face; e.t -= dt; if (e.t <= 0) { e.crouch = false; e.state = 'dash'; e.t = 0.42; e.vx = e.face * (p2 ? 600 : 540); e.hitDone = false; e.arm = 0; sfx('dash'); dust(e.x, e.y, 6, true); } break;
    case 'dash':
      dkHit(e, 50, e.dmg * 1.15); e.t -= dt;
      if (Math.random() < 0.6) part({ kind: 'puff', x: e.x - e.face * 10, y: e.y - rand(10, 60), vx: -e.face * 40, vy: 0, life: 0.35, size: rand(2, 4), grow: 6, color: '#2e292b', drag: 2 });
      if (e.t <= 0 || e.x < 24 || e.x > WORLD_W - 24) { e.state = 'recover'; e.t = 0.9; e.vx *= 0.3; e.dashT = rand(3, 5); }
      break;
    case 'leapWind': e.crouch = true; e.t -= dt; if (e.t <= 0) { e.crouch = false; e.state = 'leap'; e.vy = -600; e.vx = clamp(dx / 0.8, -380, 380); e.onGround = false; e.arm = -2.2; sfx('jump'); dust(e.x, e.y, 6, true); } break;
    case 'leap':
      e.arm = lerp(e.arm, -2.4, 0.1);
      if (landed) {
        e.arm = 1.4; e.vx = 0; G.shake = 8; G.ky += 3; sfx('slam', 0.7); dust(e.x, e.y, 14, true); ringFx(e.x, GROUND - 2, 5, 32, '#a8483e', 0.3);
        if (rectsHit({ x0: e.x - 50, x1: e.x + 50, y0: e.y - 60, y1: e.y }, hRect(h))) hurtHero(e.dmg * 1.2, e.x, { heavy: true });
        if (p2) for (const d of [-1, 1]) G.projs.push({ kind: 'shock', x: e.x + d * 20, y: GROUND, vx: d * 260, vy: 0, dmg: 10 * G.L.dm, life: 3, h: 20 });
        e.state = 'recover'; e.t = 0.8; e.leapT = rand(4, 6);
      }
      break;
    case 'waveWind':
      e.arm = lerp(e.arm, -2.0, 0.2); e.t -= dt;
      if (e.t <= 0) { e.arm = 1.3; G.projs.push({ kind: 'dwave', x: e.x + e.face * 30, y: GROUND, vx: e.face * 360, vy: 0, dmg: 12 * G.L.dm, life: 3, h: 42 }); sfx('swing', -2, 2); e.state = 'recover'; e.t = 0.6; e.waveT = rand(3.5, 5); }
      break;
    case 'recover': e.vx = approach(e.vx, 0, 900 * dt); e.arm = lerp(e.arm, 0.9, 0.08); e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;
  }
}
