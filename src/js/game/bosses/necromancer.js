/* game/bosses/necromancer.js: what the Necromancer does */

/* ---------- the Necromancer (Haunted Crypt): bone and dark bolts, raised skeletons, teleports between his braziers; grave spikes at half health ---------- */
const torchStand = (i) => N_TORCH[i] + (N_TORCH[i] < WORLD_W / 2 ? 22 : -22);
function farTorch(x) { let b = 0; for (let i = 1; i < N_TORCH.length; i++) if (Math.abs(N_TORCH[i] - x) > Math.abs(N_TORCH[b] - x)) b = i; return b; }
function pickTorch(e) { const h = G.hero, ok = []; for (let i = 0; i < N_TORCH.length; i++) if (i !== e.torch && Math.abs(torchStand(i) - h.x) > 200) ok.push(i); return ok.length ? pick(ok) : farTorch(h.x); }
function flareTorch(i, quiet) {
  const x = N_TORCH[i]; if (!quiet) sfx('fireball');
  burst(x, GROUND - 30, 12, '#b6ff88', 0.3);
  for (let k = 0; k < 10; k++) part({ kind: 'ember', x: x + rand(-6, 6), y: GROUND - rand(24, 34), vx: rand(-40, 40), vy: rand(-120, -40), life: rand(0.4, 0.8), size: pick([1, 2]), color: pick(['#b6ff88', '#5cd866', '#f4ffe0']) });
}
function necroRise(dt) {   // raised skeletons climb out of the floor for a second before they fight
  for (const m of G.enemies) {
    if (m.state !== 'rise' || m.gone) continue;
    m.rise = (m.rise || 0) + dt;
    if (Math.random() < 0.4) part({ kind: 'ember', x: m.x + rand(-10, 10), y: GROUND - 2, vx: 0, vy: rand(-60, -20), life: 0.5, size: 1, color: '#8cff76' });
    if (m.rise >= 1) { m.hidden = false; m.state = 'walk'; m.t = 0.3; sfx('skeleton'); dust(m.x, GROUND, 6); }
  }
}
function aiNecro(e, dt) {
  const h = G.hero, dx = h.x - e.x, dist = Math.abs(dx), p2 = e.phase2;
  e.sumT -= dt; e.tpT -= dt; e.spikeT -= dt;
  if (e.lastHp == null) e.lastHp = e.hp; if (e.hp < e.lastHp) { e.hurtAcc += e.lastHp - e.hp; e.lastHp = e.hp; }
  necroRise(dt);
  if (e.alpha > 0.5 && Math.random() < 0.08) part({ kind: 'ember', x: e.x + rand(-8, 8), y: e.y - rand(0, 10), vx: rand(-10, 10), vy: rand(-40, -15), life: rand(0.5, 0.9), size: 1, color: pick(['#5cd866', '#2e8040']) });
  if (nbHold(e, dt, 'idle', 0.6)) return;
  switch (e.state) {
    case 'enter':   // the braziers catch green fire one by one, then he rises out of the floor
      e.t += dt; e.phased = true;
      for (let i = 0; i < 4; i++) if (!e.lit[i] && e.t > 0.3 + i * 0.4) { e.lit[i] = 1; flareTorch(i); }
      if (e.t > 1.9) { e.alpha = 1; e.rise = clamp((e.t - 1.9) / 1.1, 0, 1); if (Math.random() < 0.7) part({ kind: 'puff', x: e.x + rand(-14, 14), y: GROUND - rand(0, 10), vx: rand(-20, 20), vy: rand(-50, -20), life: 0.7, size: 2, grow: 6, color: '#2a4a2e', drag: 1, grav: -10 }); }
      if (e.t > 1.9 && !e.c1) { e.c1 = true; sfx('necro', 'chant'); G.shake = 4; }
      if (e.t > 3.0 && !e.c2) { e.c2 = true; bossBanner(e); sayBossLine(); burst(e.x + e.face * 5, e.y - 57, 10, '#d0ffa0', 0.3); }
      if (e.t >= 3.6) { e.rise = 1; e.phased = false; e.state = 'idle'; e.t = 0.8; bossReady(e); }
      break;
    case 'idle':   // floats by his brazier; slips away when the knight gets close or hurts him too much
      nbFace(e); e.vx = 0; e.t -= dt; e.glowK = Math.max(0, (e.glowK || 0) - dt * 2);
      e.near = dist < 70 ? (e.near || 0) + dt : 0;
      if (e.near > 0.7 || e.hurtAcc > 45) { tpOut(e); break; }
      if (e.t > 0) break;
      if (e.sumT <= 0 && G.enemies.filter((m) => m.type === 'skeleton' && !m.gone).length < (p2 ? 3 : 2)) { e.state = 'summon'; e.t = 1.2; sfx('necro', 'summon'); break; }
      if (p2 && e.spikeT <= 0) { e.state = 'spikeWind'; e.t = 0.7; sfx('skeleton', true); break; }
      if (e.tpT <= 0) { tpOut(e); break; }
      e.state = 'cast'; e.t = 0.65; e.shot = (e.shot || 0) + 1;
      break;
    case 'cast':   // the staff's flame swells, then a fan of bone shards or a slow dark bolt
      nbFace(e); e.glowK = Math.min(1, (e.glowK || 0) + dt * 1.8); e.t -= dt;
      if (Math.random() < 0.5) part({ kind: 'ember', x: e.x + e.face * 22 + rand(-14, 14), y: e.y - 82 + rand(-14, 14), vx: 0, vy: 0, life: 0.3, size: 1, color: '#b6ff88' });
      if (e.t <= 0) { necroBolt(e); e.state = 'idle'; e.t = rand(1.0, 1.5) * (p2 ? 0.75 : 1); }
      break;
    case 'summon':   // staff planted, bony hand raised: the dead climb out of the floor around the knight
      e.t -= dt;
      if (Math.random() < 0.5) part({ kind: 'ember', x: e.x + rand(-20, 20), y: GROUND - 2, vx: 0, vy: rand(-80, -30), life: 0.6, size: 1, color: '#8cff76' });
      if (e.t <= 0.45 && !e.sumDone) { e.sumDone = true; raiseSkeletons(e, p2 ? 3 : 2); }
      if (e.t <= 0) { e.sumDone = false; e.state = 'idle'; e.t = 0.9; e.sumT = rand(11, 14); }
      break;
    case 'spikeWind':   // the staff is driven into the floor; a line of bone spikes runs at the knight (jump it)
      e.t -= dt;
      if (Math.random() < 0.6) part({ kind: 'ember', x: e.x + e.face * 9 + rand(-6, 6), y: GROUND - 2, vx: rand(-30, 30), vy: rand(-60, -20), life: 0.4, size: 1, color: '#8cff76' });
      if (e.t <= 0) { const d = Math.sign(dx) || e.face; bp('grave', { x: e.x + d * 18, y: GROUND, vx: d * 250, last: e.x, life: 4, dmg: 11 * G.L.dm }); sfx('slam', 0.5); G.shake = 5; e.state = 'idle'; e.t = 1.0; e.spikeT = rand(6, 8); }
      break;
    case 'tpOut': e.t -= dt; e.alpha = clamp(e.t / 0.45, 0, 1); e.phased = e.alpha < 0.6;
      if (Math.random() < 0.8) part({ kind: 'puff', x: e.x + rand(-10, 10), y: e.y - rand(5, 55), vx: rand(-20, 20), vy: rand(-60, -20), life: 0.6, size: 2, grow: 6, color: pick(['#1e2a1e', '#2a4a2e']), drag: 1, grav: -10 });
      if (e.t <= 0) { const i = pickTorch(e); e.torch = i; e.x = torchStand(i); e.state = 'tpIn'; e.t = 0.4; flareTorch(i); }
      break;
    case 'tpIn': e.t -= dt; e.alpha = 1 - clamp(e.t / 0.4, 0, 1); e.phased = e.alpha < 0.6; nbFace(e);
      if (e.t <= 0) { e.alpha = 1; e.phased = false; e.state = 'idle'; e.t = 0.6; e.tpT = rand(5, 7); e.hurtAcc = 0; }
      break;
  }
}
function tpOut(e) { e.state = 'tpOut'; e.t = 0.45; e.near = 0; e.hurtAcc = 0; e.glowK = 0; sfx('teleport'); puff(e.x, e.y - 30, 8, '#1e2a1e'); }
function necroBolt(e) {
  const h = G.hero, sx = e.x + e.face * 22, sy = e.y - 84, a0 = Math.atan2(h.y - 24 - sy, h.x - sx);
  if (e.shot % 2) { const n = e.phase2 ? 5 : 3; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.16; bp('bone', { x: sx, y: sy, vx: Math.cos(a) * 280, vy: Math.sin(a) * 280, dmg: 9 * G.L.dm, life: 3, parry: true }); } sfx('skeleton'); }
  else { const n = e.phase2 ? 2 : 1; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.5; G.projs.push({ kind: 'orb', x: sx, y: sy, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, dmg: 12 * G.L.dm, life: 5, r: 6, home: 1.0 }); } if (!sfx('orb')) sfx('fireball'); }
  burst(sx, sy, 10, '#b6ff88', 0.2);
}
function raiseSkeletons(e, n) {
  const h = G.hero, have = G.enemies.filter((m) => m.type === 'skeleton' && !m.gone).length;
  for (let i = 0; i < n - have; i++) {
    let x = clamp(h.x + (i % 2 ? 1 : -1) * rand(80, 140), 30, WORLD_W - 30); if (Math.abs(x - h.x) < 50) x = clamp(h.x - (i % 2 ? 1 : -1) * 110, 30, WORLD_W - 30);
    const s = makeEnemy('skeleton', x); s.hidden = true; s.rise = 0; s.state = 'rise'; s.t = 99; s.face = Math.sign(h.x - x) || 1; G.enemies.push(s);
    dust(x, GROUND, 6, true); burst(x, GROUND - 4, 10, '#b6ff88', 0.25);
  }
  G.shake = 6;
}
