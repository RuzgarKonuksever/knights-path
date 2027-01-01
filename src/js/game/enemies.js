/* game/enemies.js: the small foes: what they see, decide and do */

/* ---------- small enemy brains ---------- */
function aiWolf(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx);
  switch (e.state) {
    case 'walk': {
      e.face = Math.sign(dx) || e.face;
      const want = dist > 115 ? 1 : dist < 55 ? -0.7 : 0;
      e.vx = approach(e.vx, e.face * want * e.speed, 520 * dt); e.t -= dt;
      if (e.t <= 0 && dist < 180 && dist > 28 && Math.abs(h.y - e.y) < 70 && e.onGround) { e.state = 'crouch'; e.t = e.def.crouch || 0.5; e.vx = 0; if (!sfx(e.def.cry || 'wolf')) sfx('slime'); burst(e.x + e.face * 16, e.y - 16, 4, '#fff2c8', 0.16); }
      break;
    }
    case 'crouch':
      e.vx = approach(e.vx, 0, 900 * dt); e.face = Math.sign(dx) || e.face; e.t -= dt;
      if (e.t <= 0) { e.state = 'pounce'; e.vx = e.face * clamp(dist * 2.4, 200, e.def.lunge || 380); e.vy = e.def.leap || -320; e.onGround = false; e.hitDone = false; dust(e.x, e.y, 4); }
      break;
    case 'pounce':
      if (!e.hitDone && rectsHit(eRect(e), hRect(h))) { e.hitDone = true; if (hurtHero(e.dmg, e.x) === 'blocked') { e.vx = -e.face * 160; e.vy = -150; } }
      if (e.onGround) { e.state = 'land'; e.t = 0.55; dust(e.x, e.y, 4); }
      break;
    case 'land': e.vx = approach(e.vx, 0, 700 * dt); e.t -= dt; if (e.t <= 0) { e.state = 'walk'; e.t = rand(0.7, 1.5); } break;
    default: e.t -= dt; e.vx = approach(e.vx, 0, 500 * dt); if (e.t <= 0 && e.onGround) { e.state = 'walk'; e.t = rand(0.5, 1.1); }
  }
  physics(e, dt, false);
}
function aiMelee(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx);
  switch (e.state) {
    case 'walk':
      e.face = Math.sign(dx) || e.face; e.arm = lerp(e.arm, 0.8 + Math.sin(e.anim * 8) * 0.15, 0.2);
      if (dist > e.reach * 0.85 || Math.abs(h.y - e.y) > 50) e.vx = approach(e.vx, e.face * e.speed, 600 * dt);
      else { e.vx = 0; e.state = 'windup'; e.t = e.wind; if (e.type === 'bandit') { if (!sfx('shout')) sfx('goblin'); } else if (e.def.cry && Math.random() < 0.5) sfx(e.def.cry); }
      break;
    case 'windup':
      e.vx = approach(e.vx, 0, 900 * dt); e.arm = lerp(e.arm, -2.2, 1 - Math.exp(-dt * 14)); e.t -= dt;
      if (e.t <= 0) {
        e.state = 'swing'; e.t = 0.16; e.hitDone = false; sfx('swing', -1, 0);
        const sl = e.def.slash || [0.96, 25, '#c9cdcf'], s = sl[0]; slashFx(e, s, -31 * s, -2.2, 1.3, sl[1] * s, 7, sl[2], 0.15, 0.12, 0.55);
      }
      break;
    case 'swing':
      e.arm = lerp(e.arm, 1.3, 1 - Math.exp(-dt * 30));
      if (!e.hitDone && rectsHit(frontBox(e, e.reach + 6, e.h + 8), hRect(h))) { hurtHero(e.dmg, e.x); e.hitDone = true; }
      e.t -= dt; if (e.t <= 0) { e.state = 'rest'; e.t = rand(0.6, 0.9); }
      break;
    case 'rest': e.vx = approach(e.vx, 0, 900 * dt); e.arm = lerp(e.arm, 0.9, 0.1); e.t -= dt; if (e.t <= 0) e.state = 'walk'; break;
    case 'block': e.vx = approach(e.vx, 0, 900 * dt); e.face = Math.sign(dx) || e.face; e.t -= dt; if (e.t <= 0) { e.state = 'windup'; e.t = e.wind * 0.6; } break;
    default: e.t -= dt; e.vx = approach(e.vx, 0, 500 * dt); if (e.t <= 0) e.state = 'walk';
  }
  physics(e, dt, false);
}
function aiArcher(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx);
  if (e.state !== 'stagger') e.face = Math.sign(dx) || e.face;
  if (e.state === 'walk') {
    let want = dist < 160 ? -e.face : dist > 300 ? e.face : 0;
    if ((e.x < 30 && want < 0) || (e.x > WORLD_W - 30 && want > 0)) want = 0;
    e.vx = approach(e.vx, want * 70, 500 * dt);
    e.shootT -= dt; if (e.shootT <= 0 && dist < 460) { e.state = 'draw'; e.t = e.type === 'cultist' ? 0.7 : 0.65; e.vx = 0; sfx(e.type === 'cultist' ? 'cultist' : 'draw'); }
  } else if (e.state === 'draw') {
    e.vx = approach(e.vx, 0, 800 * dt); e.t -= dt; e.aim = clamp(Math.atan2(h.y - 26 - (e.y - 30), Math.max(20, dist)) - dist / 1400, -0.7, 0.3);
    if (e.t <= 0) { if (e.type === 'cultist') castOrb(e); else shootEnemyArrow(e); e.state = 'walk'; e.shootT = rand(2.0, 2.8) * (e.type === 'cultist' ? 1.2 : 1); }
  } else { e.t -= dt; e.vx = approach(e.vx, 0, 500 * dt); if (e.t <= 0) e.state = 'walk'; }
  physics(e, dt, false);
}
function shootEnemyArrow(e) {
  const h = G.hero, sx = e.x + e.face * 12, sy = e.y - 30, sp = 340, g = 320;
  const time = Math.max(0.3, Math.abs(h.x - sx) / sp), vy = (h.y - 24 - sy) / time - 0.5 * g * time;
  G.projs.push({ kind: 'earrow', x: sx, y: sy, vx: e.face * sp, vy, grav: g, dmg: e.dmg, life: 3 }); sfx('bow');
}
function aiCrow(e, dt) {
  const h = G.hero; e.flap += dt * (e.state === 'dive' ? 4 : 13);
  if (e.state === 'walk') {
    const side = e.x < h.x ? -1 : 1, tx = h.x + side * 110, ty = 160 + Math.sin(e.anim * 2) * 18;
    e.vx = clamp(approach(e.vx, (tx - e.x) * 2, 400 * dt), -150, 150); e.vy = approach(e.vy, (ty - e.y) * 2, 400 * dt);
    e.face = Math.sign(h.x - e.x) || 1; e.diveT -= dt;
    if (e.diveT <= 0) { e.state = 'dive'; e.t = 0.9; const dx = h.x - e.x, dy = h.y - 20 - e.y, d = Math.hypot(dx, dy) || 1; e.vx = (dx / d) * 300; e.vy = (dy / d) * 300; if (!sfx(e.def.cry || 'caw')) sfx('bat'); }
  } else if (e.state === 'dive') { e.t -= dt; if (e.y > GROUND - 12) e.vy = -Math.abs(e.vy); if (e.t <= 0) { e.state = 'rise'; e.t = 0.8; } }
  else if (e.state === 'rise') { e.vy = approach(e.vy, -160, 600 * dt); e.vx *= 0.98; e.t -= dt; if (e.t <= 0 || e.y < 130) { e.state = 'walk'; e.diveT = rand(1.8, 3.2); } }
  else { e.t -= dt; e.vx *= 0.95; e.vy *= 0.95; if (e.t <= 0) { e.state = 'rise'; e.t = 0.5; } }
  e.x += e.vx * dt; e.y = clamp(e.y + e.vy * dt, 80, GROUND - 6);
  if (e.state !== 'stagger') touchHero(e, e.dmg);
}
/* cultist: a slow dark orb that bends a little toward the knight (block it, parry it with the sword, roll or jump) */
function castOrb(e) {
  const h = G.hero, sx = e.x + e.face * 10, sy = e.y - 38, a = Math.atan2(h.y - 24 - sy, h.x - sx), sp = 160;
  G.projs.push({ kind: 'orb', x: sx, y: sy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: e.dmg, life: 4.5, r: 4.5, home: 0.8 });
  if (!sfx('orb')) sfx('fireball');
  burst(sx, sy, 8, '#c8a0e8', 0.18);
}
/* ghost: floats at the knight's chest height, fades out and back in (it can only be hit while it shows), then rushes at him */
function aiGhost(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx);
  e.fadeT -= dt;
  if (e.fadeT <= 0 && e.state !== 'rush' && e.state !== 'wind') {
    e.ghostOn = !e.ghostOn; e.fadeT = e.ghostOn ? rand(2.6, 3.4) : rand(1.3, 1.9);
    if (!e.ghostOn) e.side = -(e.side || Math.sign(e.x - h.x) || 1);   // unseen, it drifts round to the other side
    else sfx('ghost');
  }
  e.alpha = approach(e.alpha, e.ghostOn ? 1 : 0, dt * 2.4); e.phased = e.alpha < 0.5;
  const hoverY = GROUND - 24 + Math.sin(e.anim * 2.2) * 5;
  switch (e.state) {
    case 'walk': {
      const tx = h.x + (e.side || (e.x < h.x ? -1 : 1)) * (e.ghostOn ? 70 : 115);
      e.vx = approach(e.vx, clamp((tx - e.x) * 1.6, -95, 95), 240 * dt); e.vy = (hoverY - e.y) * 3;
      e.face = Math.sign(dx) || e.face; e.t -= dt;
      if (e.ghostOn && !e.phased && e.t <= 0 && dist < 150) { e.state = 'wind'; e.t = 0.5; e.vx = -e.face * 30; }
      break;
    }
    case 'wind': e.vx = approach(e.vx, 0, 200 * dt); e.vy = (hoverY - 4 - e.y) * 3; e.t -= dt; if (e.t <= 0) { e.state = 'rush'; e.t = 0.6; e.vx = e.face * 250; e.hitDone = false; sfx('dash'); } break;
    case 'rush':
      e.vy = (h.y - 22 - e.y) * 2; e.t -= dt; if (!e.hitDone && touchHero(e, e.dmg)) e.hitDone = true;
      if (e.t <= 0) { e.state = 'walk'; e.t = rand(1.4, 2.2); e.side = Math.sign(e.x - h.x) || 1; }
      break;
    default: e.vx = approach(e.vx, 0, 300 * dt); e.vy *= 0.9; e.t -= dt; if (e.t <= 0) { e.state = 'walk'; e.t = rand(0.8, 1.4); }   // stagger
  }
  e.x += e.vx * dt; e.y = clamp(e.y + e.vy * dt, 200, GROUND - 14);
}
/* fire imp: flutters above the field at a distance and throws small fireballs (jump or shoot it down) */
function aiImp(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx); e.flap += dt * 16;
  if (e.state === 'walk' || e.state === 'draw') {
    const side = e.x < h.x ? -1 : 1, tx = h.x + side * 140, ty = 186 + Math.sin(e.anim * 1.3) * 18, k = e.state === 'draw' ? 0.3 : 1;
    e.vx = clamp(approach(e.vx, (tx - e.x) * 1.8 * k, 380 * dt), -140, 140); e.vy = approach(e.vy, (ty - e.y) * 2 * k, 380 * dt);
    e.face = Math.sign(dx) || 1;
    if (e.state === 'walk') { e.shootT -= dt; if (e.shootT <= 0 && dist < 420) { e.state = 'draw'; e.t = 0.6; sfx('imp'); } }
    else { e.t -= dt; if (e.t <= 0) { impThrow(e); e.state = 'walk'; e.shootT = rand(2.2, 3.2); } }
  } else { e.t -= dt; e.vx *= 0.94; e.vy *= 0.94; if (e.t <= 0) e.state = 'walk'; }
  e.x += e.vx * dt; e.y = clamp(e.y + e.vy * dt, 90, GROUND - 30);
  if (e.state !== 'stagger') touchHero(e, e.dmg * 0.6);
}
function impThrow(e) {
  const h = G.hero, sx = e.x + e.face * 8, sy = e.y - 12, tx = h.x, ty = h.y - 22, d = Math.hypot(tx - sx, ty - sy) || 1, sp = 210;
  G.projs.push({ kind: 'fireball', x: sx, y: sy, vx: (tx - sx) / d * sp, vy: (ty - sy) / d * sp, dmg: e.dmg, life: 3.5, r: 3.5, small: true });
  sfx('fireball'); burst(sx, sy, 6, '#f6d27a', 0.15);
}
function updateEnemy(e, dt) {
  e.flash = Math.max(0, e.flash - dt); e.hpShow = Math.max(0, e.hpShow - dt); e.anim += dt;
  if (typeof e.update === 'function') { e.update(e, dt); return; }
  if (e.state === 'dying') { updateBossDying(e, dt); return; }
  switch (e.type) {   // the AI switch (new bosses: see the notes at the top of game/waves.js)
    case 'wolf': case 'icewolf': case 'leech': aiWolf(e, dt); break;
    case 'archer': case 'cultist': aiArcher(e, dt); break;
    case 'crow': case 'icebat': aiCrow(e, dt); break;
    case 'ghost': aiGhost(e, dt); break;
    case 'imp': aiImp(e, dt); break;
    case 'ogre': aiOgre(e, dt); break; case 'darkknight': aiDK(e, dt); break; case 'dragon': aiDragon(e, dt); break;
    case 'golem': aiGolem(e, dt); break; case 'icetroll': aiTroll(e, dt); break; case 'icespider': aiSpider(e, dt); break; case 'spiderling': aiWolf(e, dt); break;
    case 'necromancer': aiNecro(e, dt); break; case 'witch': aiWitch(e, dt); break; case 'minotaur': aiMinotaur(e, dt); break; case 'shadowking': aiKing(e, dt); break;
    default: aiMelee(e, dt);   // bandit, guard, skeleton, goblin, shadow knight
  }
  if (!(e.boss && (e.state === 'enter' || e.type === 'dragon'))) e.x = clamp(e.x, e.w / 2, WORLD_W - e.w / 2);
}
function separate() {
  const es = G.enemies;
  for (let i = 0; i < es.length; i++) {
    const a = es[i]; if (a.boss || a.fly || a.gone) continue;
    for (let j = i + 1; j < es.length; j++) {
      const b = es[j]; if (b.boss || b.fly || b.gone) continue;
      const d = b.x - a.x, min = (a.w + b.w) * 0.45;
      if (Math.abs(d) < min) { const push = (min - Math.abs(d)) * 0.5 * (d >= 0 ? 1 : -1); a.x -= push; b.x += push; }
    }
  }
}
