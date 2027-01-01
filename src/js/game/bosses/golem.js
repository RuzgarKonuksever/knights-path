/* game/bosses/golem.js: what the Iron Golem does */

/* ---------- the Iron Golem (Stone Keep): a slow punch, a ground slam with shockwaves, a steam vent; overheats at half health ---------- */
function aiGolem(e, dt) {
  const h = G.hero, dist = Math.abs(h.x - e.x), p2 = e.phase2, k = p2 ? 0.7 : 1;
  if (e.state !== 'enter') physics(e, dt, false);
  e.slamT -= dt; e.steamT -= dt; e.shedT = (e.shedT || 3) - dt;
  if (e.state !== 'punchWind' && e.state !== 'punch') e.fist = Math.max(0, (e.fist || 0) - dt * 3);
  if (e.heat && Math.random() < 0.25) part({ kind: 'ember', x: e.x + rand(-22, 22), y: e.y - rand(20, 80), vx: rand(-20, 20), vy: rand(-60, -20), life: rand(0.4, 0.8), size: 1, color: pick(['#ffd27a', '#f0a046', '#fff4d2']) });
  if (nbHold(e, dt, 'walk', 0.6)) return;
  switch (e.state) {
    case 'enter':   // it drops from the battlements: first its shadow on the ground, then the crash
      e.t += dt;
      if (Math.random() < 0.5) part({ kind: 'px', x: e.x + rand(-30, 30), y: VIEW_Y0 + rand(0, 20), vx: 0, vy: rand(80, 160), life: 1.2, size: 1, color: pick(['#8a8076', '#6a625a']), grav: 400 });
      if (e.t > 0.55) { if (!e.whoosh) { e.whoosh = true; sfx('swing', -2, 2); } e.vy += 1500 * dt; e.y += e.vy * dt; }
      if (e.y >= GROUND) {
        e.y = GROUND; e.vy = 0; e.onGround = true; e.state = 'land'; e.t = 0.7;
        G.shake = 18; G.ky += 6; buzz(140); sfx('slam', 1.3); sfx('explode'); dust(e.x, e.y, 26, true); ringFx(e.x, GROUND - 2, 8, 64, '#d8cbb0', 0.45);
        bits(e.x, GROUND, 16, ['#6a6460', '#857d74', '#4e4844', '#a09488']);
        if (Math.abs(h.x - e.x) < 70) { h.vx = (Math.sign(h.x - e.x) || 1) * 240; h.vy = -200; h.onGround = false; }   // the knight is thrown back (no harm done)
      }
      break;
    case 'land': e.t -= dt; if (e.t <= 0) { e.state = 'wake'; e.t = 0; sfx('golem'); } break;
    case 'wake':   // the seams light up from the feet to the head, the eye opens, it stands and clangs its fists together
      e.t += dt; e.wake = clamp(e.t / 1.2, 0, 1); e.crouch = lerp(0.8, 0, clamp((e.t - 0.8) / 0.6, 0, 1));
      if (Math.random() < 0.3) steam(e.x + rand(-20, 20), e.y - rand(30, 80), 1);
      if (e.t > 1.0 && !e.eyeOn) { e.eyeOn = true; burst(e.x + e.face * 11, e.y - 83, 12, '#ffd27a', 0.3); }
      if (e.t > 1.4) { e.arm = lerp(e.arm, -0.2, 0.25); e.armB = lerp(e.armB, -0.1, 0.25); }
      if (e.t > 1.75 && !e.clanged) { e.clanged = true; clang(e.x + e.face * 30, e.y - 70, '#ffc66e'); G.shake = 8; sfx('golem'); steam(e.x, e.y - 74, 10); bossBanner(e); sayBossLine(); }
      if (e.t >= 2.7) { e.state = 'walk'; e.t = 0; bossReady(e); }
      break;
    case 'walk':
      nbFace(e); e.arm = lerp(e.arm, 1.3 + Math.sin(e.anim * 4) * 0.08, 0.1); e.armB = lerp(e.armB, 1.4, 0.1); e.crouch = lerp(e.crouch || 0, 0, 0.1); e.reach = lerp(e.reach || 1, 1, 0.2); e.vent = Math.max(0, (e.vent || 0) - dt * 2);
      if (e.rageQ) { e.rageQ = false; e.state = 'overheat'; e.t = 1.5; e.vx = 0; e.burst = false; sfx('golem'); break; }
      if (dist < 96 && Math.abs(h.y - e.y) < 80) { e.state = 'punchWind'; e.t = 0.75 * k; e.vx = 0; break; }
      if (e.steamT <= 0 && dist < 150) { e.state = 'steamWind'; e.t = 0.75 * k; e.vx = 0; sfx('golem'); break; }
      if (e.slamT <= 0 && dist > 110) { e.state = 'slamWind'; e.t = 0.9 * k; e.vx = 0; break; }
      if (p2 && e.shedT <= 0) { e.shedT = rand(3.5, 5); rivets(e, 3); }
      e.vx = approach(e.vx, e.face * (p2 ? 60 : 44), 200 * dt); e.stepT -= dt;
      if (e.stepT <= 0) { e.stepT = p2 ? 0.42 : 0.56; sfx('stomp', 0.55); G.shake = Math.max(G.shake, 2); dust(e.x + e.face * 8, e.y, 3); }
      touchHero(e, 6 * G.L.dm);
      break;
    case 'punchWind':   // the fist is drawn back and glows white-hot
      e.vx = 0; e.arm = lerp(e.arm, 2.7, 1 - Math.exp(-dt * 7)); e.reach = lerp(e.reach || 1, 0.75, 0.15); e.fist = Math.min(1, (e.fist || 0) + dt * 2); e.t -= dt;
      if (e.t <= 0) { e.state = 'punch'; e.t = 0.2; e.hitDone = false; e.vx = e.face * 180; sfx('swing', -2, 2); }
      break;
    case 'punch':
      e.arm = lerp(e.arm, 0.05, 1 - Math.exp(-dt * 30)); e.reach = lerp(e.reach, 1.3, 0.35); e.vx = approach(e.vx, 0, 900 * dt);
      nbHit(e, frontBox(e, 98, 76), e.dmg, { heavy: true }); e.t -= dt;
      if (e.t <= 0) { e.state = 'recover'; e.t = 0.75 * k; kick(e.face, 5); sfx('slam', 0.45); dust(e.x + e.face * 62, e.y, 6, true); }
      break;
    case 'slamWind':   // both fists rise overhead, the vents hiss
      e.vx = 0; e.arm = lerp(e.arm, -2.3, 1 - Math.exp(-dt * 6)); e.armB = lerp(e.armB, -2.5, 1 - Math.exp(-dt * 6)); e.vent = Math.min(1, (e.vent || 0) + dt * 2); e.t -= dt;
      if (Math.random() < 0.3) steam(e.x - e.face * 18, e.y - 70, 1);
      if (e.t <= 0) { e.state = 'slam'; e.t = 0.13; sfx('swing', -2, 2); }
      break;
    case 'slam':
      e.arm = lerp(e.arm, 0.9, 1 - Math.exp(-dt * 30)); e.armB = lerp(e.armB, 1.0, 1 - Math.exp(-dt * 30)); e.t -= dt;
      if (e.t <= 0) {
        const sx = e.x + e.face * 36;
        G.shake = 14; G.ky += 5; sfx('slam', 1.1); buzz(90); dust(sx, e.y, 22, true); ringFx(sx, GROUND - 2, 6, 52, '#e8b070', 0.4);
        for (const d of [-1, 1]) G.projs.push({ kind: 'shock', x: sx + d * 24, y: GROUND, vx: d * (p2 ? 300 : 250), vy: 0, dmg: 12 * G.L.dm, life: 4, h: p2 ? 30 : 26 });
        if (rectsHit({ x0: sx - 46, x1: sx + 46, y0: e.y - 50, y1: e.y }, hRect(h))) hurtHero(e.dmg, e.x, { heavy: true });
        if (p2) rivets(e, 4);
        e.state = 'recover'; e.t = p2 ? 0.8 : 1.1; e.slamT = p2 ? rand(3.5, 5) : rand(5, 7); e.vent = 0;
      }
      break;
    case 'steamWind':   // the chest grille glows and leaks steam
      e.vx = 0; nbFace(e); e.vent = Math.min(1, (e.vent || 0) + dt * 1.8); e.t -= dt;
      if (Math.random() < 0.4) steam(e.x + e.face * 12, e.y - 64, 1, e.face * 30);
      if (e.t <= 0) { e.state = 'steam'; e.t = 0.85; e.hitDone = false; sfx('dash'); sfx('breath'); }
      break;
    case 'steam': {   // a short cone of scalding steam (it passes over a knight crouched behind his shield close in)
      e.vent = 1; e.t -= dt;
      for (let i = 0; i < 3; i++) { const sp = rand(220, 330), a = rand(-0.45, 0.5); part({ kind: 'puff', x: e.x + e.face * 18, y: e.y - 63, vx: e.face * Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.3, 0.45), size: rand(2, 3), grow: 14, color: pick(['#eef2f2', '#d6dcde', '#c2cacc']), drag: 3, grav: -40 }); }
      const d = (h.x - e.x) * e.face, cy = e.y - 63, spd = 12 + Math.max(0, d) * 0.5, r = hRect(h);
      if (!e.hitDone && !h.dead && d > 8 && d < 128 && r.y0 < cy + spd && r.y1 > cy - spd) { e.hitDone = true; hurtHero(e.dmg * 0.8, e.x, { heavy: true }); }
      if (e.t <= 0) { e.state = 'recover'; e.t = 0.6; e.steamT = p2 ? rand(4, 6) : rand(6, 8); }
      break;
    }
    case 'recover': e.vx = approach(e.vx, 0, 600 * dt); e.arm = lerp(e.arm, 1.3, 0.06); e.armB = lerp(e.armB, 1.4, 0.06); e.reach = lerp(e.reach || 1, 1, 0.1); e.vent = Math.max(0, (e.vent || 0) - dt * 2); e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;
    case 'overheat':   // half health: it shudders, the seams go white-hot and the rivets burst out
      e.vx = 0; e.t -= dt; e.heat = Math.min(1, (e.heat || 0) + dt * 0.9); e.vent = 1; e.arm = lerp(e.arm, -0.6, 0.05); e.armB = lerp(e.armB, -0.5, 0.05);
      if (Math.random() < 0.6) steam(e.x + rand(-24, 24), e.y - rand(20, 84), 1);
      if (e.t <= 0.7 && !e.burst) { e.burst = true; rivets(e, 7); sfx('explode'); G.shake = 12; G.flash = 0.3; ringFx(e.x, e.y - 50, 8, 60, '#ffd27a', 0.4); }
      if (e.t <= 0) { e.heat = 1; e.state = 'walk'; e.slamT = 1.5; }
      break;
  }
}
function rivets(e, n) {   // glowing rivets pop out of the overheated plates and arc down around it
  const h = G.hero;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rand(-1.1, 1.1), sp = rand(160, 260); bp('rivet', { x: e.x + rand(-18, 18), y: e.y - rand(40, 80), vx: Math.cos(a) * sp + clamp(h.x - e.x, -200, 200) * 0.3, vy: -Math.abs(Math.sin(a)) * sp - 200, grav: 900, dmg: 7 * G.L.dm, life: 3, glow: true }); }
  sfx('hit', true, false); sparks(e.x, e.y - 60, 8, '#ffd27a');
}
