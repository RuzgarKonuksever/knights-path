/* game/bosses/ogre.js: what Grumbold the Ogre does */

/* ---------- Grumbold the Ogre ---------- */
function aiOgre(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx), enr = e.phase2, spd = enr ? 80 : 60;
  const wasAir = !e.onGround; physics(e, dt, false); const landed = wasAir && e.onGround;
  switch (e.state) {
    case 'ready': e.vx = 0; e.face = Math.sign(dx) || e.face; break;   // continued fight: already in the arena, waiting to roar
    case 'enter':
      e.face = e.enterDir; e.vx = e.enterDir * 62; e.stepT -= dt;
      if (e.stepT <= 0) { e.stepT = 0.42; sfx('stomp'); G.shake = Math.max(G.shake, 3); dust(e.x, e.y, 5, true); }
      if ((e.enterDir < 0 && e.x <= WORLD_W - 170) || (e.enterDir > 0 && e.x >= 170)) { e.vx = 0; e.state = 'roar'; e.t = 1.4; sfx('roar', 'ogre'); G.shake = 10; buzz(100); bossBanner(e); }
      break;
    case 'roar': e.vx = 0; e.roarFx = true; e.arm = lerp(e.arm, -2.0, 0.1); e.t -= dt; if (Math.random() < 0.3) dust(e.x + rand(-30, 30), e.y, 1, true); if (e.t <= 0) { e.roarFx = false; e.state = 'walk'; bossReady(e); } break;
    case 'walk':
      e.face = Math.sign(dx) || e.face; e.arm = lerp(e.arm, 1.1 + Math.sin(e.anim * 5) * 0.1, 0.1); e.slamT -= dt;
      if (e.slamT <= 0 && dist > 120) { e.state = 'crouch'; e.t = enr ? 0.45 : 0.6; e.vx = 0; e.squat = true; break; }
      if (dist < 82) { e.state = 'windup'; e.t = enr ? 0.55 : 0.75; e.vx = 0; }
      else { e.vx = approach(e.vx, e.face * spd, 300 * dt); e.stepT -= dt; if (e.stepT <= 0) { e.stepT = 0.5; sfx('stomp', 0.4); dust(e.x, e.y, 2); } }
      touchHero(e, 6 * G.L.dm);
      break;
    case 'windup': e.vx = 0; e.arm = lerp(e.arm, -2.3, 1 - Math.exp(-dt * 8)); e.t -= dt; if (e.t <= 0) { e.state = 'smash'; e.t = 0.2; e.hitDone = false; sfx('swing', -2, 2); slashFx(e, 8, -61, -2.3, 1.45, 60, 10, '#c9b896', 0.18, 0.14, 0.5); } break;
    case 'smash':
      e.arm = lerp(e.arm, 1.45, 1 - Math.exp(-dt * 28));
      if (!e.hitDone && rectsHit(frontBox(e, 100, 120), hRect(h))) { hurtHero(e.dmg, e.x, { heavy: true }); e.hitDone = true; }
      e.t -= dt; if (e.t <= 0) { e.state = 'recover'; e.t = enr ? 0.7 : 0.95; kick(e.face, 6); sfx('slam', 0.6); dust(e.x + e.face * 80, e.y, 12, true); }
      break;
    case 'recover': e.vx = approach(e.vx, 0, 600 * dt); e.arm = lerp(e.arm, 1.3, 0.05); e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;
    case 'crouch': e.t -= dt; if (e.t <= 0) { e.squat = false; e.state = 'jump'; e.vy = -560; e.vx = clamp(dx, -220, 220); e.onGround = false; sfx('swing', -2, 2); dust(e.x, e.y, 8, true); } break;
    case 'jump':
      e.arm = lerp(e.arm, -2.4, 0.15);
      if (landed) {
        e.state = 'recover'; e.t = enr ? 0.8 : 1.1; e.slamT = enr ? rand(3.5, 5) : rand(5, 7); e.vx = 0; e.arm = 1.4;
        G.shake = 12; G.ky += 4; sfx('slam', 1); buzz(80); dust(e.x, e.y, 20, true); ringFx(e.x, GROUND - 2, 6, 40, '#d8cbb0', 0.35);
        for (const d of [-1, 1]) G.projs.push({ kind: 'shock', x: e.x + d * 30, y: GROUND, vx: d * (enr ? 300 : 250), vy: 0, dmg: 13 * G.L.dm, life: 4, h: enr ? 30 : 24 });
        if (rectsHit({ x0: e.x - 60, x1: e.x + 60, y0: e.y - 50, y1: e.y }, hRect(h))) hurtHero(e.dmg, e.x, { heavy: true });
      }
      break;
  }
}
