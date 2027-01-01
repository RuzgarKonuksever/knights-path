/* game/bosses/ice-troll.js: what the Ice Troll does */

/* ---------- the Ice Troll (Frozen Pass): club, thrown ice boulders, stomps that shake icicles down; rolls up into a snowball at half health ---------- */
function aiTroll(e, dt) {
  const h = G.hero, dist = Math.abs(h.x - e.x), p2 = e.phase2, k = p2 ? 0.75 : 1;
  const wasAir = !e.onGround; physics(e, dt, false); const landed = wasAir && e.onGround;
  e.throwT -= dt; e.stompT -= dt; e.ballT -= dt;
  if ((e.state === 'roar' || e.state === 'rage') && Math.random() < 0.5) frostBreath(e);
  if (nbHold(e, dt, 'walk', 0.5)) return;
  switch (e.state) {
    case 'enter':   // one great leap down from the mountainside
      e.arm = lerp(e.arm, -2.2, 0.1);
      if (landed) {
        e.vx = 0; G.shake = 16; G.ky += 6; buzz(130); sfx('slam', 1.2); sfx('iceCrack', 'big'); snowBurst(e.x, 30); ringFx(e.x, GROUND - 2, 8, 56, '#e8f6fc', 0.4);
        for (let i = 0; i < 8; i++) part({ kind: 'px', x: e.x + rand(-220, 220), y: VIEW_Y0 + rand(0, 30), vx: 0, vy: rand(60, 140), life: 2, size: 2, color: '#e6f4fa', grav: 300 });
        e.state = 'roar'; e.t = 1.7; e.arm = -2.0; sfx('troll'); bossBanner(e); sayBossLine();
      }
      break;
    case 'walk':
      nbFace(e); e.arm = lerp(e.arm, 0.95 + Math.sin(e.anim * 4) * 0.12, 0.1); e.hold = 0; e.foot = 0; e.curl = Math.max(0, (e.curl || 0) - dt * 2);
      if (e.rageQ) { e.rageQ = false; e.state = 'rage'; e.t = 1.4; e.vx = 0; sfx('troll'); G.shake = 10; icicles(6, false); break; }
      if (dist < 92 && Math.abs(h.y - e.y) < 80) { e.state = 'clubWind'; e.t = 0.7 * k; e.vx = 0; break; }
      if (p2 && e.ballT <= 0 && dist > 150) { e.state = 'ballWind'; e.t = 0.75; e.vx = 0; sfx('troll'); break; }
      if (e.throwT <= 0 && dist > 140) { e.state = 'throwWind'; e.t = 0.85 * k; e.vx = 0; break; }
      if (e.stompT <= 0) { e.state = 'stompWind'; e.t = 0.6 * k; e.vx = 0; break; }
      e.vx = approach(e.vx, e.face * (p2 ? 72 : 56), 260 * dt); e.stepT -= dt;
      if (e.stepT <= 0) { e.stepT = 0.5; sfx('stomp', 0.45); dust(e.x, e.y, 2); }
      touchHero(e, 6 * G.L.dm);
      break;
    case 'rage': e.vx = 0; e.arm = lerp(e.arm, -2.2, 0.1); e.t -= dt; if (e.t <= 0) { e.state = 'walk'; e.ballT = 1; } break;   // half health: a roar that brings the roof's icicles down
    case 'clubWind': e.vx = 0; e.arm = lerp(e.arm, -2.4, 1 - Math.exp(-dt * 8)); e.t -= dt; if (e.t <= 0) { e.state = 'club'; e.t = 0.2; e.hitDone = false; sfx('swing', -2, 2); slashFx(e, 8, -58, -2.4, 1.4, 62, 10, '#dff4ff', 0.18, 0.14, 0.5); } break;
    case 'club':
      e.arm = lerp(e.arm, 1.4, 1 - Math.exp(-dt * 28)); nbHit(e, frontBox(e, 100, 100), e.dmg, { heavy: true }); e.t -= dt;
      if (e.t <= 0) { e.state = 'recover'; e.t = 0.85 * k; kick(e.face, 5); sfx('slam', 0.55); dust(e.x + e.face * 80, e.y, 10, true); snowBurst(e.x + e.face * 80, 8); }
      break;
    case 'throwWind':   // it scoops up a block of ice and lifts it overhead (twice at half health)
      e.vx = 0; nbFace(e); e.hold = Math.min(1, (e.hold || 0) + dt * 2.2); e.t -= dt;
      if (e.t <= 0) { throwBoulder(e); e.hold = 0; if (p2 && !e.second) { e.second = true; e.t = 0.55; } else { e.second = false; e.state = 'recover'; e.t = 0.6; e.throwT = rand(3.5, 5) * k; } }
      break;
    case 'stompWind': e.vx = 0; e.foot = Math.min(1, (e.foot || 0) + dt * 3); e.t -= dt; if (e.t <= 0) { e.foot = 0; stompIce(e); } break;
    case 'ballWind': e.vx = 0; nbFace(e); e.curl = Math.min(1, (e.curl || 0) + dt * 1.6); e.t -= dt; if (e.t <= 0) { e.state = 'ball'; e.t = 2.4; e.vx = e.face * 380; e.hitDone = false; e.curl = 1; sfx('dash'); } break;
    case 'ball': {   // a giant snowball across the ice: jump over it
      e.curl = 1; e.spin = (e.spin || 0) + (e.vx / 22) * dt; e.t -= dt;
      nbHit(e, { x0: e.x - 22, x1: e.x + 22, y0: e.y - 44, y1: e.y }, e.dmg, { heavy: true });
      if (Math.random() < 0.6) part({ kind: 'px', x: e.x - Math.sign(e.vx) * 18, y: GROUND - 2, vx: -e.vx * 0.2 + rand(-30, 30), vy: rand(-120, -40), life: 0.5, size: 2, color: '#eef6fa', grav: 500 });
      e.rollS = (e.rollS || 0) - dt; if (e.rollS <= 0) { e.rollS = 0.24; sfx('stomp', 0.3); }
      const wall = (e.vx < 0 && e.x <= e.w / 2 + 2) || (e.vx > 0 && e.x >= WORLD_W - e.w / 2 - 2);
      if (wall || e.t <= 0) { if (wall) { G.shake = 12; sfx('boulder'); snowBurst(e.x + Math.sign(e.vx) * 20, 16); icicles(3, false); } e.vx = 0; e.state = 'uncurl'; e.t = 1.0; }
      break;
    }
    case 'uncurl': e.vx = approach(e.vx, 0, 600 * dt); e.curl = Math.max(0, e.curl - dt * 1.3); e.t -= dt; if (e.t <= 0) { e.curl = 0; e.state = 'walk'; e.ballT = rand(7, 9); } break;
    case 'recover': e.vx = approach(e.vx, 0, 600 * dt); e.arm = lerp(e.arm, 1.1, 0.06); e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;
  }
}
function throwBoulder(e) {   // aimed where the knight is heading; its landing spot shows as a shadow
  const h = G.hero, x0 = e.x + e.face * 4, y0 = e.y - 100, tx = clamp(h.x + h.vx * 0.35, 20, WORLD_W - 20), Tf = 0.95, g = 900;
  bp('boulder', { x: x0, y: y0, vx: (tx - x0) / Tf, vy: (GROUND - 9 - y0 - 0.5 * g * Tf * Tf) / Tf, grav: g, r: 9, dmg: e.dmg, life: 3, tx, spin: 0 });
  sfx('swing', -2, 2);
}
function stompIce(e) {
  const h = G.hero, p2 = e.phase2;
  G.shake = 12; G.ky += 4; sfx('slam', 0.9); sfx('iceCrack', 'big'); buzz(80); dust(e.x + e.face * 8, e.y, 14, true); snowBurst(e.x + e.face * 10, 12); ringFx(e.x + e.face * 10, GROUND - 2, 6, 40, '#e8f6fc', 0.35);
  icicles(p2 ? 7 : 5, p2);
  if (rectsHit({ x0: e.x - 50, x1: e.x + 50, y0: e.y - 30, y1: e.y }, hRect(h))) hurtHero(e.dmg * 0.6, e.x, { heavy: true });
  e.state = 'recover'; e.t = 0.7; e.stompT = rand(5, 7) * (p2 ? 0.75 : 1);
}
function icicles(n, aimed) {   // they glint on the roof and their shadows grow on the ground before they fall (aimed: one right over the knight)
  const h = G.hero, xs = aimed ? [h.x] : [];
  for (let i = 0; xs.length < n && i < 60; i++) { const x = clamp(h.x + rand(-240, 240), 16, WORLD_W - 16); if (xs.every((v) => Math.abs(v - x) > 34)) xs.push(x); }
  xs.forEach((x, i) => bp('icicle', { x, y: ICE_TOP, wait: 0.6 + i * 0.12, w0: 0.6 + i * 0.12, dmg: 11 * G.L.dm, life: 4, len: Math.round(rand(12, 18)) }));
}
