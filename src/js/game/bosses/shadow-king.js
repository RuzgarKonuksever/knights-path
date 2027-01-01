/* game/bosses/shadow-king.js: what the Shadow King does, first as a king, then as a shadow */

/* ---------- the Shadow King (Shadow Castle): a sword duel (combos, parries, a lunge); at half health he becomes a giant shadow,
   the castle goes dark, and he fights with shadow orbs, hands that sweep up out of the floor and a dash ---------- */
function aiKing(e, dt) {
  if (e.giant) { aiShadow(e, dt); return; }
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx);
  physics(e, dt, false); e.lungeT -= dt;
  if ((e.alpha == null || e.alpha > 0.5) && Math.random() < 0.12) part({ kind: 'puff', x: e.x + rand(-10, 10), y: e.y - rand(0, 20), vx: rand(-10, 10), vy: rand(-30, -10), life: 0.7, size: 1.5, grow: 5, color: '#1e1428', drag: 1, grav: -10 });   // shadow seeps from his armour
  if (nbHold(e, dt, 'walk', 0.4)) return;
  switch (e.state) {
    case 'enter':   // lightning, a pillar of shadow, and the King steps out of it with his line and his laugh
      e.t += dt; e.alpha = clamp((e.t - 0.9) / 0.7, 0, 1); e.phased = true;
      if (!e.f1 && e.t > 0.1) { e.f1 = true; G.flash = 0.8; sfx('thunder', 1); G.shake = 6; }
      if (e.t < 1.4 && Math.random() < 0.9) part({ kind: 'puff', x: e.x + rand(-12, 12), y: e.y - rand(0, 30), vx: rand(-20, 20), vy: rand(-160, -60), life: rand(0.5, 0.9), size: rand(2, 4), grow: 8, color: pick(['#1a1024', '#2a1838', '#120a18']), drag: 1, grav: -30 });
      if (!e.f2 && e.t > 0.9) { e.f2 = true; sfx('teleport'); ringFx(e.x, e.y - 34, 6, 50, '#b48ad8', 0.45); puff(e.x, e.y - 30, 14, '#24163a', true); }
      if (!e.f3 && e.t > 1.6) { e.f3 = true; sayBossLine(); sfx('king'); bossBanner(e); }
      e.draw = clamp((e.t - 2.0) / 1.2, 0, 1);
      if (e.t >= 4.0) { e.alpha = 1; e.draw = 1; e.phased = false; e.state = 'walk'; bossReady(e); }
      break;
    case 'walk':
      nbFace(e); e.arm = lerp(e.arm, 0.5, 0.15);
      if (dist < 66 && Math.abs(h.y - e.y) < 70) { e.state = 'windup'; e.t = 0.42; e.vx = 0; break; }
      if (dist > 130 && e.lungeT <= 0) { e.state = 'lungeWind'; e.t = 0.55; e.vx = 0; e.crouch = true; break; }
      e.vx = approach(e.vx, e.face * (dist > 200 ? 125 : 95), 700 * dt);
      break;
    case 'block':   // a parry (set by damageEnemy): blade across, then he answers with a quick thrust
      e.vx = approach(e.vx, 0, 900 * dt); nbFace(e); e.t -= dt; if (e.t <= 0) { e.state = 'riposteWind'; e.t = 0.3; } break;
    case 'riposteWind': e.vx = 0; nbFace(e); e.arm = lerp(e.arm, 2.8, 0.3); e.t -= dt; if (e.t <= 0) { e.state = 'riposte'; e.t = 0.16; e.hitDone = false; e.vx = e.face * 320; e.arm = 0; sfx('swing', -1, 1); burst(e.x + e.face * 50, e.y - 44, 9, '#e8d0ff', 0.18); } break;
    case 'riposte': e.vx = approach(e.vx, 0, 1400 * dt); nbHit(e, frontBox(e, 86, e.h), e.dmg); e.t -= dt; if (e.t <= 0) { e.state = 'recover'; e.t = 0.55; } break;
    case 'windup': e.arm = lerp(e.arm, -2.2, 1 - Math.exp(-dt * 14)); e.t -= dt; if (e.t <= 0) kingSlash(e, 1); break;
    case 'windup2': e.arm = lerp(e.arm, 1.7, 0.3); e.t -= dt; if (e.t <= 0) kingSlash(e, 2); break;
    case 'windup3': e.arm = lerp(e.arm, -2.8, 0.2); e.t -= dt; if (e.t <= 0) kingSlash(e, 3); break;   // the overhead finisher (heavy): its blade glows first
    case 'slash':
      e.arm = lerp(e.arm, e.to, 1 - Math.exp(-dt * 30)); e.vx = approach(e.vx, 0, 800 * dt);
      nbHit(e, frontBox(e, 82, e.h + 10), e.dmg * (e.cut === 3 ? 1.3 : 1), e.cut === 3 ? { heavy: true } : null); e.t -= dt;
      if (e.t <= 0) {
        if (e.cut === 1 && Math.random() < 0.7) { e.state = 'windup2'; e.t = 0.24; }
        else if (e.cut === 2 && Math.random() < 0.55) { e.state = 'windup3'; e.t = 0.4; burst(e.x + e.face * 8, e.y - 96, 9, '#f4e2ff', 0.25); }
        else { e.state = 'recover'; e.t = e.cut === 3 ? 0.85 : 0.65; if (e.cut === 3) { kick(e.face, 4); dust(e.x + e.face * 60, e.y, 8, true); sfx('slam', 0.4); } }
      }
      break;
    case 'lungeWind': e.vx = 0; nbFace(e); e.arm = lerp(e.arm, 2.9, 0.2); e.t -= dt; if (e.t <= 0) { e.crouch = false; e.state = 'lunge'; e.t = 0.34; e.vx = e.face * 600; e.hitDone = false; e.arm = 0; sfx('dash'); } break;
    case 'lunge':
      nbHit(e, frontBox(e, 72, e.h), e.dmg * 1.2, { heavy: true }); e.t -= dt;
      if (Math.random() < 0.7) part({ kind: 'puff', x: e.x - e.face * 10, y: e.y - rand(10, 60), vx: -e.face * 40, vy: 0, life: 0.35, size: rand(2, 4), grow: 6, color: '#2a1838', drag: 2 });
      if (e.t <= 0 || e.x < 30 || e.x > WORLD_W - 30) { e.state = 'recover'; e.t = 0.8; e.vx *= 0.3; e.lungeT = rand(3.5, 5); }
      break;
    case 'recover': e.vx = approach(e.vx, 0, 900 * dt); e.arm = lerp(e.arm, 0.8, 0.08); e.crouch = false; e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;
    case 'transform': kingTransform(e, dt); break;
  }
}
function kingSlash(e, n) {
  const A = [[-2.2, 1.3], [1.7, -1.8], [-2.8, 1.5]][n - 1];
  e.state = 'slash'; e.cut = n; e.to = A[1]; e.t = n === 3 ? 0.2 : 0.17; e.hitDone = false; e.vx = e.face * (n === 3 ? 200 : 130 + n * 10);
  sfx('swing', -1, n === 3 ? 2 : 1); slashFx(e, 1.5, -50, A[0], A[1], n === 3 ? 72 : 66, n === 3 ? 13 : 11, n === 3 ? '#d8b0ff' : '#b48ad8', 0.15, 0.17, 0.85);
}
function kingTransform(e, dt) {   // he sinks to one knee, shadow pours out of the cracked armour, a column of darkness, then the giant
  e.t += dt; e.vx = 0; e.kneel = Math.min(1, e.t * 2.5);
  if (Math.random() < 0.8) part({ kind: 'puff', x: e.x + rand(-14, 14), y: e.y - rand(0, 60), vx: rand(-30, 30), vy: rand(-90, -30), life: rand(0.5, 0.9), size: rand(2, 4), grow: 8, color: pick(['#120a18', '#24163a', '#1a1024']), drag: 1, grav: -20 });
  if (e.t > 0.9 && !e.f4) { e.f4 = true; sfx('shadow'); }
  e.grow = clamp((e.t - 0.9) / 1.0, 0, 1);
  if (e.t >= 1.9) {
    e.giant = true; e.grow = 0; e.form = 0.2; e.w = 64; e.h = 128; e.y = GROUND - 12; e.onGround = false; e.state = 'pform'; e.t = 1.0; e.vx = 0;
    G.flash = 0.9; G.shake = 18; buzz(180); sfx('king'); sfx('explode'); ringFx(e.x, e.y - 60, 10, 110, '#b48ad8', 0.6); puff(e.x, e.y - 60, 20, '#1a1024', true);
  }
}
function aiShadow(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx), low = e.hp < e.maxHp * 0.25;
  e.handT -= dt; e.sdashT -= dt; e.y = GROUND - 12;
  if (Math.random() < 0.5) part({ kind: 'puff', x: e.x + rand(-30, 30), y: e.y - rand(0, 40), vx: rand(-15, 15), vy: rand(-50, -20), life: rand(0.5, 0.9), size: rand(2, 3.5), grow: 6, color: pick(['#120a18', '#1e1428', '#2a1838']), drag: 1, grav: -10 });
  e.boltT = (e.boltT == null ? 4 : e.boltT) - dt; if (e.boltT <= 0) { e.boltT = rand(4, 7); G.flash = Math.max(G.flash, 0.22); sfx('thunder', 0.8); }   // lightning over the dark castle
  switch (e.state) {
    case 'pform': e.form = Math.min(1, (e.form || 0.2) + dt * 1.2); nbFace(e); e.t -= dt; if (e.t <= 0) { e.form = 1; e.invuln = false; e.state = 'float'; e.t = 0.6; } break;
    case 'float': {   // hovers at arm's length from the knight
      nbFace(e); const tx = clamp(h.x + (e.x < h.x ? -150 : 150), 70, WORLD_W - 70);
      e.vx = approach(e.vx, clamp((tx - e.x) * 1.5, -110, 110), 300 * dt); e.x += e.vx * dt; e.t -= dt;
      if (e.t <= 0) {
        if (e.sdashT <= 0 && dist > 110) { e.state = 'dashWind'; e.t = 0.75; e.vx = 0; sfx('shadow'); }
        else if (e.handT <= 0) { e.state = 'handsWind'; e.t = 0.8; e.slamK = 0; e.vx = 0; }
        else { e.state = 'orbWind'; e.t = 0.7; e.vx = 0; e.cast = 0; }
      }
      break;
    }
    case 'orbWind': e.cast = Math.min(1, (e.cast || 0) + dt * 1.6); nbFace(e); e.t -= dt; if (e.t <= 0) { shadowOrbs(e, low ? 5 : 3); e.cast = 0; e.state = 'float'; e.t = 1.3; } break;
    case 'handsWind':   // arms raised high, then slammed into the floor: hands burst up in a line toward the knight (jump or roll)
      e.t -= dt; e.slamK = e.t > 0.2 ? 0 : clamp(1 - e.t / 0.2, 0, 1);
      if (e.t <= 0) {
        const d = Math.sign(dx) || e.face; bp('hands', { x: e.x + d * 34, y: GROUND, vx: d * 300, last: e.x, life: 3.5, dmg: e.dmg });
        if (low) bp('hands', { x: e.x - d * 34, y: GROUND, vx: -d * 300, last: e.x, life: 3.5, dmg: e.dmg });
        sfx('shadow'); sfx('slam', 0.9); G.shake = 12; dust(e.x, GROUND, 16, true); e.slamK = 0; e.state = 'float'; e.t = 1.5; e.handT = rand(5, 7);
      }
      break;
    case 'dashWind': nbFace(e); e.vx = 0; e.t -= dt; if (e.t <= 0) { e.state = 'sdash'; e.t = 0.8; e.vx = e.face * 620; e.hitDone = false; sfx('dash'); } break;   // eyes flare, arms swept back
    case 'sdash':   // a low rush across the hall: roll through it, jump it, or take it on the shield
      e.x += e.vx * dt; nbHit(e, { x0: e.x - 30, x1: e.x + 30, y0: GROUND - 64, y1: GROUND }, e.dmg * 1.2, { heavy: true }); e.t -= dt;
      if (Math.random() < 0.9) part({ kind: 'puff', x: e.x - e.face * 20, y: e.y - rand(10, 100), vx: -e.face * 60, vy: 0, life: 0.45, size: rand(3, 5), grow: 8, color: pick(['#120a18', '#2a1838']), drag: 2 });
      if (e.t <= 0 || e.x < 50 || e.x > WORLD_W - 50) { e.state = 'tired'; e.t = 1.1; e.vx = 0; e.sdashT = rand(5, 7); }
      break;
    case 'tired': e.vx = 0; e.t -= dt; if (e.t <= 0) { e.state = 'float'; e.t = 0.7; } break;   // sunk low after the dash: hit him now
  }
}
function shadowOrbs(e, n) {
  const h = G.hero, sx = e.x + e.face * 34, sy = e.y - 90, a0 = Math.atan2(h.y - 24 - sy, h.x - sx);
  for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.32; G.projs.push({ kind: 'orb', x: sx, y: sy, vx: Math.cos(a) * 165, vy: Math.sin(a) * 165, dmg: 12 * G.L.dm, life: 5, r: 6, home: 0.9 }); }
  if (!sfx('orb')) sfx('fireball'); burst(sx, sy, 12, '#d8b8f0', 0.25);
}
