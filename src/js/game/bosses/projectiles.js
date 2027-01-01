/* game/bosses/projectiles.js: what the bosses throw: boulders, webs, potions, waves, spikes */

/* ---------- the bosses' projectiles and hazards (kind 'bk'), stepped by updateProjs after it has moved them ---------- */
function bossProj(p, dt, h) {
  const r = h.dead ? null : hRect(h), near = (pad) => !!r && p.x > r.x0 - pad && p.x < r.x1 + pad && p.y > r.y0 - pad && p.y < r.y1 + pad, from = (k) => p.x - (Math.sign(p.vx) || 1) * k;
  switch (p.bk) {
    case 'boulder':
      p.spin += dt * 7 * (Math.sign(p.vx) || 1);
      if (near(p.r)) { hurtHero(p.dmg, from(40), { heavy: true }); breakBoulder(p); }
      else if (p.y >= GROUND - p.r) { p.y = GROUND - p.r; breakBoulder(p); }
      break;
    case 'shard': if (near(3)) { hurtHero(p.dmg, from(30), {}); p.dead = true; } else if (p.y >= GROUND - 1) { p.dead = true; bits(p.x, GROUND - 1, 2, ['#e6f4fa', '#b8e6f6'], 0.4); } break;
    case 'icicle':
      if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) p.grav = 1600; break; }
      if (r && p.x > r.x0 - 3 && p.x < r.x1 + 3 && p.y > r.y0 && p.y - p.len < r.y1) { hurtHero(p.dmg, p.x, { unblockable: true }); iceBreak(p.x, p.y); p.dead = true; }
      else if (p.y >= GROUND) { iceBreak(p.x, GROUND - 2); p.dead = true; }
      break;
    case 'web':
      if (near(5)) { const res = hurtHero(p.dmg, from(60), {}); if (res === true) webHero(); else if (res === 'blocked') puff(p.x, p.y, 3, '#e6f2f6'); p.dead = true; }
      else if (p.y >= GROUND - 2) { puff(p.x, GROUND - 3, 3, '#e6f2f6'); p.dead = true; }
      if (p.x < -40 || p.x > WORLD_W + 40) p.dead = true;
      break;
    case 'webbed': p.x = h.x; p.y = h.y; if (!(h.webT > 0) || h.dead) p.dead = true; break;
    case 'bone':
      if (Math.random() < 0.4) part({ kind: 'ember', x: p.x, y: p.y, vx: 0, vy: -10, life: 0.25, size: 1, color: '#8cff76' });
      if (near(4)) { hurtHero(p.dmg, from(60), {}); bits(p.x, p.y, 4, ['#e8e1cd', '#bbb29b'], 0.5); p.dead = true; }
      else if (p.y >= GROUND - 2) { bits(p.x, GROUND - 2, 4, ['#e8e1cd', '#bbb29b'], 0.5); p.dead = true; }
      if (p.x < -40 || p.x > WORLD_W + 40) p.dead = true;
      break;
    case 'grave':   // runs along the floor; bone spikes burst up behind it
      if (Math.abs(p.x - p.last) >= 22) { p.last = p.x; bp('spike', { x: p.x, y: GROUND, t: 0, life: 0.8, dmg: p.dmg }); }
      if (Math.random() < 0.5) part({ kind: 'ember', x: p.x, y: GROUND - 2, vx: rand(-20, 20), vy: rand(-50, -20), life: 0.4, size: 1, color: '#8cff76' });
      if (p.x < 10 || p.x > WORLD_W - 10) p.dead = true;
      break;
    case 'spike':
      p.t += dt;
      if (p.t > 0.28 && !p.up) { p.up = true; dust(p.x, GROUND, 2); }
      if (p.t > 0.28 && p.t < 0.62 && r && Math.abs(h.x - p.x) < 11 && h.y > GROUND - 28) hurtHero(p.dmg, p.x, { unblockable: true });
      break;
    case 'potion':
      p.spin += dt * 10;
      if (near(4)) { hurtHero(p.dmg, from(40), {}); breakPotion(p); }
      else if (p.y >= GROUND - 3) breakPotion(p);
      break;
    case 'puddle':   // hurts the knight while he stands in it (jump over it, or wait for it to soak away)
      if (Math.random() < 0.15) part({ kind: 'px', x: p.x + rand(-p.w, p.w) * 0.8, y: GROUND - 2, vx: 0, vy: rand(-30, -10), life: 0.5, size: 1, color: '#b6ff88' });
      if (r && p.max - p.life > 0.15 && p.life > 0.25 && Math.abs(h.x - p.x) < p.w + 3 && h.y >= GROUND - 2) hurtHero(p.dmg, p.x, { unblockable: true });
      break;
    case 'wisp':
      if (p.delay > 0) { p.delay -= dt; p.vx = 0; p.vy = Math.sin(T * 5 + p.x) * 12; if (p.delay <= 0 && !h.dead) { const a = Math.atan2(h.y - 24 - p.y, h.x - p.x); p.vx = Math.cos(a) * 160; p.vy = Math.sin(a) * 160; } }
      else if (!h.dead) { const cur = Math.atan2(p.vy, p.vx), sp = Math.hypot(p.vx, p.vy) || 160; let d = Math.atan2(h.y - 24 - p.y, h.x - p.x) - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); const na = cur + clamp(d, -p.home * dt, p.home * dt); p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp; }
      if (Math.random() < 0.5) part({ kind: 'ember', x: p.x + rand(-2, 2), y: p.y + rand(-2, 2), vx: rand(-10, 10), vy: rand(-20, 0), life: rand(0.2, 0.4), size: 1, color: pick(['#c8ff96', '#5ac83a']) });
      if (near(5)) { hurtHero(p.dmg, from(60), {}); wispPop(p.x, p.y); p.dead = true; }
      else if (p.y >= GROUND - 3) { wispPop(p.x, GROUND - 4); p.dead = true; }
      if (p.x < -60 || p.x > WORLD_W + 60) p.dead = true;
      break;
    case 'rivet':
      if (Math.random() < 0.5) part({ kind: 'ember', x: p.x, y: p.y, vx: 0, vy: 0, life: 0.2, size: 1, color: '#ffb050' });
      if (near(3)) { hurtHero(p.dmg, from(30), {}); sparks(p.x, p.y, 5, '#ffd27a'); p.dead = true; }
      else if (p.y >= GROUND - 2) { p.y = GROUND - 2; sparks(p.x, p.y, 4, '#ffd27a'); if (p.bounced) p.dead = true; else { p.bounced = true; p.vy = -Math.abs(p.vy) * 0.35; p.vx *= 0.5; } }
      break;
    case 'fwave':
      if (!p.hitHero && r && Math.abs(h.x - p.x) < 14 && h.y > GROUND - p.h + 4) { p.hitHero = true; hurtHero(p.dmg, from(50), { heavy: true }); }
      if (Math.random() < 0.7) part({ kind: 'ember', x: p.x + rand(-6, 6), y: GROUND - rand(2, p.h), vx: rand(-30, 30), vy: rand(-80, -20), life: 0.4, size: pick([1, 2]), color: pick(['#fff0b0', '#ffb050', '#e0602a']) });
      if (p.x < -30 || p.x > WORLD_W + 30) p.dead = true;
      break;
    case 'hands':   // sweeps along the floor; hands of shadow grab up behind it
      if (Math.abs(p.x - p.last) >= 34) { p.last = p.x; bp('hand', { x: p.x, y: GROUND, t: 0, life: 0.95, dmg: p.dmg }); }
      if (p.x < 16 || p.x > WORLD_W - 16) p.dead = true;
      break;
    case 'hand':
      p.t += dt;
      if (p.t > 0.42 && !p.up) { p.up = true; puff(p.x, GROUND - 6, 3, '#1a1024'); }
      if (p.t > 0.42 && p.t < 0.74 && r && Math.abs(h.x - p.x) < 14 && h.y > GROUND - 56) hurtHero(p.dmg, p.x, { unblockable: true });
      break;
  }
}
function breakBoulder(p) {   // it shatters, and a few shards skid away along the ground
  p.dead = true; sfx('boulder'); G.shake = Math.max(G.shake, 7);
  bits(p.x, p.y + 4, 14, ['#f2fbff', '#b8e6f6', '#76bad6', '#ffffff']); puff(p.x, GROUND - 6, 5, '#e6f4fa');
  for (let i = 0; i < 4; i++) bp('shard', { x: p.x, y: Math.min(p.y, GROUND - 6), vx: (i < 2 ? -1 : 1) * rand(110, 230), vy: -rand(140, 280), grav: 900, dmg: 6 * G.L.dm, life: 2 });
}
function iceBreak(x, y) { sfx('iceCrack'); bits(x, y, 8, ['#f2fbff', '#b8e6f6', '#9fd4ea']); }
function webHero() { const h = G.hero, was = h.webT > 0; h.webT = 1.8; if (!was) bp('webbed', { x: h.x, y: h.y, life: 30 }); sfx('web'); }
function breakPotion(p) {
  p.dead = true; sfx('crack', 1); sfx('poof');
  bits(p.x, Math.min(p.y, GROUND - 3), 8, ['#dcefe4', '#88e052', '#d2ff98']); puff(p.x, GROUND - 6, 4, '#6ac43c');
  const L = p.p2 ? 3.2 : 2.6; bp('puddle', { x: clamp(p.x, 20, WORLD_W - 20), y: GROUND, life: L, max: L, w: 22, dmg: 6 * G.L.dm });
}
function wispPop(x, y) { if (!sfx('orb', 'hit')) sfx('poof'); for (let i = 0; i < 6; i++) part({ kind: 'ember', x, y, vx: rand(-80, 80), vy: rand(-100, 20), life: rand(0.3, 0.5), size: 2, color: pick(['#c8ff96', '#5ac83a', '#f4ffe0']), grav: 120 }); burst(x, y, 7, '#d2ff98', 0.16); }
