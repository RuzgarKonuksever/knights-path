/* game/bosses/minotaur.js: what the Minotaur does */

/* ---------- the Minotaur (Burning Forest): a hoof-scrape charge (stunned when it hits the arena's edge), axe swing, ground pound;
   at half health his axe catches fire and every blow sends a wave of flame along the ground ---------- */
function fwave(x, d) { bp('fwave', { x, y: GROUND, vx: d * 280, life: 3.4, h: 30, dmg: 12 * G.L.dm, glow: true }); }
function aiMinotaur(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx), p2 = e.phase2, k = p2 ? 0.78 : 1;
  const wasAir = !e.onGround; if (e.state !== 'enter') physics(e, dt, false); else e.x += e.vx * dt; const landed = wasAir && e.onGround;
  e.chargeT -= dt; e.poundT -= dt;
  if (nbHold(e, dt, 'walk', 0.5)) return;
  switch (e.state) {
    case 'enter':   // out of the burning trees at full gallop, then he skids to a halt
      e.face = e.enterDir; e.lower = 1; e.vx = e.enterDir * 460; e.stepT -= dt;
      if (!e.snd) { e.snd = true; sfx('charge'); }
      if (e.stepT <= 0) { e.stepT = 0.11; dust(e.x, e.y, 3, true); G.shake = Math.max(G.shake, 3); }
      if ((e.enterDir < 0 && e.x <= WORLD_W - 200) || (e.enterDir > 0 && e.x >= 200)) e.state = 'skidIn';
      break;
    case 'skidIn':
      e.vx = approach(e.vx, 0, 1300 * dt); if (Math.random() < 0.7) { dust(e.x + e.face * 8, e.y, 2, true); sparks(e.x + e.face * 6, e.y - 2, 1, '#f6d27a'); }
      if (Math.abs(e.vx) < 5) { e.vx = 0; e.lower = 0; e.state = 'roar'; e.t = 1.7; e.arm = -2.2; sfx('minotaur'); G.shake = 10; buzz(100); bossBanner(e); sayBossLine(); }
      break;
    case 'walk':
      nbFace(e); e.lower = Math.max(0, (e.lower || 0) - dt * 3); e.arm = lerp(e.arm, 0.7 + Math.sin(e.anim * 5) * 0.1, 0.1); e.crouch = false;
      if (e.rageQ) { e.rageQ = false; e.state = 'rage'; e.t = 1.5; e.vx = 0; e.fire = true; sfx('minotaur'); G.shake = 10; burst(e.x + e.face * 30, e.y - 80, 16, '#ffb050', 0.3); break; }
      if (dist < 90 && Math.abs(h.y - e.y) < 80) { e.state = 'swingWind'; e.t = 0.6 * k; e.vx = 0; break; }
      if (e.chargeT <= 0 && dist > 150) { e.state = 'scrape'; e.t = 1.1 * k; e.vx = 0; e.scr = 0; sfx('minotaur'); break; }
      if (e.poundT <= 0 && dist < 230) { e.state = 'poundWind'; e.t = 0.7 * k; e.vx = 0; break; }
      e.vx = approach(e.vx, e.face * (p2 ? 92 : 74), 400 * dt); e.stepT -= dt;
      if (e.stepT <= 0) { e.stepT = 0.4; sfx('stomp', 0.4); dust(e.x, e.y, 2); }
      touchHero(e, 6 * G.L.dm);
      break;
    case 'rage': e.vx = 0; e.arm = lerp(e.arm, -2.4, 0.1); e.t -= dt; if (e.t <= 0) { e.state = 'walk'; e.chargeT = 0.5; } break;
    case 'scrape':   // the tell: head down, a hoof scrapes the ground again and again
      e.vx = 0; nbFace(e); e.lower = Math.min(1, (e.lower || 0) + dt * 3); e.t -= dt; e.scr += dt;
      if (e.scr > 0.33) { e.scr = 0; sfx('stomp', 0.35); dust(e.x - e.face * 14, e.y, 6); bits(e.x - e.face * 10, e.y, 3, ['#5a3a28', '#3a2418'], 0.4); }
      if (e.t <= 0) { e.state = 'charge'; e.vx = e.face * (p2 ? 520 : 440); e.hitDone = false; sfx('charge'); sfx('dash'); }
      break;
    case 'charge': {   // jump over him or roll through; if he runs into the edge of the arena he is stunned
      e.lower = 1; e.stepT -= dt; if (e.stepT <= 0) { e.stepT = 0.1; dust(e.x - e.face * 10, e.y, 3, true); G.shake = Math.max(G.shake, 2); }
      if (!e.hitDone && !h.dead && rectsHit({ x0: e.x - 22, x1: e.x + 22, y0: e.y - 70, y1: e.y }, hRect(h))) { e.hitDone = true; if (hurtHero(e.dmg * 1.3, e.x, { heavy: true })) { e.state = 'skid'; e.t = 0.5; break; } }
      if ((e.vx < 0 && e.x <= e.w / 2 + 4) || (e.vx > 0 && e.x >= WORLD_W - e.w / 2 - 4)) {
        e.vx = 0; G.shake = 16; G.ky += 6; buzz(120); sfx('slam', 1.2); sfx('crack', 3); dust(e.x + e.face * 20, e.y, 22, true); bits(e.x + e.face * 24, e.y - 30, 14, ['#5a3a28', '#3a2418', '#e0702a', '#f6d27a']);
        e.state = 'stunned'; e.t = p2 ? 2.0 : 2.4; e.chargeT = rand(4.5, 6) * k; e.lower = 0.3;
      }
      break;
    }
    case 'skid': e.vx = approach(e.vx, 0, 1500 * dt); if (Math.random() < 0.5) dust(e.x, e.y, 2, true); e.t -= dt; if (e.t <= 0 && Math.abs(e.vx) < 10) { e.state = 'recover'; e.t = 0.5; e.chargeT = rand(4, 6) * k; } break;
    case 'stunned': e.vx = 0; e.dizzy = true; e.t -= dt; if (e.t <= 0) { e.dizzy = false; e.state = 'recover'; e.t = 0.35; } break;   // the opening: strike now
    case 'swingWind': e.vx = 0; e.arm = lerp(e.arm, -2.5, 1 - Math.exp(-dt * 9)); e.t -= dt; if (e.t <= 0) { e.state = 'swing'; e.t = 0.2; e.hitDone = false; e.vx = e.face * 120; sfx('swing', -2, 2); slashFx(e, 6, -56, -2.5, 1.3, 66, 11, e.fire ? '#ffb060' : '#d8dcdc', 0.18, 0.15, 0.6); } break;
    case 'swing':
      e.arm = lerp(e.arm, 1.3, 1 - Math.exp(-dt * 26)); e.vx = approach(e.vx, 0, 800 * dt); nbHit(e, frontBox(e, 104, 96), e.dmg, { heavy: true }); e.t -= dt;
      if (e.t <= 0) { sfx('slam', 0.5); dust(e.x + e.face * 70, e.y, 8, true); if (e.fire) fwave(e.x + e.face * 60, e.face); e.state = 'recover'; e.t = 0.8 * k; }
      break;
    case 'poundWind': e.vx = 0; e.crouch = true; e.arm = lerp(e.arm, -2.9, 0.12); e.t -= dt; if (e.t <= 0) { e.crouch = false; e.state = 'pound'; e.vy = -340; e.onGround = false; e.vx = clamp(dx * 0.8, -150, 150); sfx('jump'); } break;
    case 'pound':
      e.arm = lerp(e.arm, -3.0, 0.1);
      if (landed) {
        e.arm = 1.4; e.vx = 0; G.shake = 14; G.ky += 5; sfx('slam', 1.1); buzz(90); dust(e.x, e.y, 20, true); ringFx(e.x, GROUND - 2, 6, 50, e.fire ? '#ffb060' : '#d8cbb0', 0.4);
        for (const d of [-1, 1]) { if (e.fire) fwave(e.x + d * 26, d); else G.projs.push({ kind: 'shock', x: e.x + d * 26, y: GROUND, vx: d * 260, vy: 0, dmg: 12 * G.L.dm, life: 4, h: 26 }); }
        if (rectsHit({ x0: e.x - 56, x1: e.x + 56, y0: e.y - 50, y1: e.y }, hRect(h))) hurtHero(e.dmg, e.x, { heavy: true });
        e.state = 'recover'; e.t = 0.9 * k; e.poundT = rand(5, 7) * k;
      }
      break;
    case 'recover': e.vx = approach(e.vx, 0, 900 * dt); e.arm = lerp(e.arm, 0.8, 0.08); e.lower = Math.max(0, (e.lower || 0) - dt * 2); e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;
  }
}
