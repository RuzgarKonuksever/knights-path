/* game/bosses/dragon.js: the egg, and what Ember the Dragon does */

/* ---------- Ember the Dragon (hatches from an egg) ---------- */
function updateEgg(dt) {
  const g = G.egg;
  if (!g.landed) {
    g.vy += 900 * dt; g.y += g.vy * dt; g.glow = 0.6;
    if (Math.random() < 0.5) part({ kind: 'ember', x: g.x + rand(-16, 16), y: g.y - rand(10, 50), vx: rand(-10, 10), vy: -30, life: 0.5, size: 1, color: pick(['#f2a24a', '#e0702a']) });
    if (g.y >= GROUND) { g.y = GROUND; if (g.vy > 200) { g.vy = -g.vy * 0.25; sfx('eggLand'); G.shake = 6; dust(g.x, g.y, 14, true); } else { g.vy = 0; g.landed = true; g.lt = 0; } }
    return;
  }
  g.lt += dt; const L = g.lt;
  g.glow = 0.5 + 0.5 * Math.sin(L * 6);
  g.wob = Math.sin(L * (14 + L * 4)) * (L < 0.6 ? 0 : Math.min(0.28, 0.04 + (L - 0.6) * 0.09));
  if (L > 1.0 && g.stage < 1) { g.stage = 1; sfx('crack', 1); chips(g, 4); }
  if (L > 1.8 && g.stage < 2) { g.stage = 2; sfx('crack', 2); chips(g, 6); G.shake = 3; }
  if (L > 2.5 && g.stage < 3) { g.stage = 3; sfx('crack', 3); chips(g, 8); G.shake = 5; }
  if (L > 3.2) hatchEgg(g);
}
const SHELL_COLS = ['#3b2f2c', '#4d3c36', '#2c2321', '#5a463b'];
function chips(g, n) { for (let i = 0; i < n; i++) part({ kind: 'shell', x: g.x + rand(-16, 16), y: g.y - rand(20, 50), vx: rand(-120, 120), vy: rand(-220, -80), life: rand(0.6, 1.0), size: rand(3, 5), color: pick(SHELL_COLS), grav: 900, rot: rand(0, 6), vr: rand(-10, 10), bounce: true }); }
function hatchEgg(g) {
  G.egg = null; G.flash = 1; G.shake = 10; sfx('hatch'); buzz(90);
  for (let i = 0; i < 16; i++) part({ kind: 'shell', x: g.x + rand(-20, 20), y: g.y - rand(10, 50), vx: rand(-260, 260), vy: rand(-420, -150), life: rand(1.2, 1.8), size: rand(4, 8), color: pick(SHELL_COLS), grav: 1100, rot: rand(0, 6), vr: rand(-12, 12), bounce: true });
  for (let i = 0; i < 18; i++) part({ kind: 'ember', x: g.x + rand(-10, 10), y: g.y - rand(10, 40), vx: rand(-160, 160), vy: rand(-220, -40), life: rand(0.4, 0.9), size: 2, color: pick(['#f6d27a', '#f2a24a', '#e0702a']), grav: 200 });
  puff(g.x, g.y - 30, 14, '#4a3a34', true); ringFx(g.x, g.y - 28, 6, 46, '#f2a24a', 0.4);
  const b = makeBoss('dragon'); b.x = g.x; b.y = GROUND; b.state = 'hatch'; b.t = 0; b.scale = 0.35; b.landed = true; b.face = Math.sign(G.hero.x - b.x) || -1;
  G.enemies.push(b); G.boss = b;
}
function moveToward(e, tx, ty, dt, sp) { const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d < 0.5) return; const s = Math.min(d, sp * dt); e.x += (dx / d) * s; e.y += (dy / d) * s; }
const DRAKE_Y = 174;   // top of the dragon's hover band (world y), kept below the HUD
function pickHover(e) { const left = G.hero.x - G.camX < VW / 2; e.tx = clamp(G.camX + (left ? VW * 0.75 : VW * 0.25), 80, WORLD_W - 80); e.ty = rand(DRAKE_Y, DRAKE_Y + 20); }
function setupSwoop(e) { const h = G.hero, from = e.x > h.x ? 1 : -1; e.sx0 = clamp(h.x + from * 300, 60, WORLD_W - 60); e.sy0 = DRAKE_Y + 4; e.sx1 = clamp(h.x - from * 300, 40, WORLD_W - 40); }
function fireVolley(e) {
  const h = G.hero, n = e.phase2 ? 5 : 3, mx = e.x + e.face * 66, my = e.y - 48, a0 = Math.atan2(h.y - 20 - my, h.x - mx), sp = e.phase2 ? 330 : 290;
  for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.2; G.projs.push({ kind: 'fireball', x: mx, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: 13 * G.L.dm, life: 4, r: 6 }); }
  sfx('fireball'); burst(mx, my, 10, '#f6d27a', 0.2);
}
function aiDragon(e, dt) {
  const h = G.hero, p2 = e.phase2;
  e.flap += dt * (e.landed ? 2.5 : 7);
  switch (e.state) {
    case 'ready': case 'roar':   // continued fight: already grown and flying, one roar, then it attacks
      moveToward(e, e.tx, e.ty + Math.sin(e.anim * 2) * 10, dt, 200); e.face = Math.sign(h.x - e.x) || e.face;
      e.flapS = (e.flapS || 0) - dt; if (e.flapS <= 0) { e.flapS = 0.9; sfx('flap'); }
      if (e.state === 'roar' && (e.t -= dt) <= 0) { e.mouth = 0; e.state = 'hover'; e.t = 0.8; pickHover(e); bossReady(e); }
      break;
    case 'hatch':
      e.t += dt; e.scale = lerp(0.35, 1, easeOut(clamp(e.t / 1.1, 0, 1))); e.y = GROUND; e.landed = true;
      if (Math.random() < 0.4) part({ kind: 'ember', x: e.x + rand(-40, 40), y: e.y - rand(10, 70), vx: 0, vy: -30, life: 0.6, size: 1, color: pick(['#f6d27a', '#f2a24a']) });
      if (e.t >= 1.1 && !e.roared) { e.roared = true; e.mouth = 1; sfx('roar', 'dragon'); G.shake = 12; buzz(120); bossBanner(e); sayBossLine(); }
      if (e.t >= 2.4) { e.mouth = 0; e.state = 'takeoff'; e.landed = false; e.vy = 0; sfx('flap'); dust(e.x, e.y, 14, true); }
      break;
    case 'takeoff':
      e.vy = approach(e.vy, -200, 600 * dt); e.y += e.vy * dt;
      if (e.y <= DRAKE_Y + 14) { e.vy = 0; e.state = 'hover'; e.t = 1.0; pickHover(e); if (G.phase === 'bossIntro') bossReady(e); }
      break;
    case 'hover': {
      moveToward(e, e.tx, e.ty + Math.sin(e.anim * 2) * 10, dt, 200); e.face = Math.sign(h.x - e.x) || e.face; e.t -= dt;
      e.flapS = (e.flapS || 0) - dt; if (e.flapS <= 0) { e.flapS = 0.9; sfx('flap'); }
      if (e.t <= 0) {
        const r = Math.random(); let next = r < 0.4 ? 'volley' : r < 0.72 ? 'swoop' : 'land';
        if (next === e.last && next !== 'volley') next = 'volley'; e.last = next;
        if (next === 'volley') { e.state = 'volleyWind'; e.t = 0.6; }
        else if (next === 'swoop') { e.state = 'swoopWind'; e.t = 0.5; setupSwoop(e); }
        else { e.state = 'landFly'; e.lx = h.x < WORLD_W / 2 ? clamp(h.x + 260, 150, WORLD_W - 120) : clamp(h.x - 260, 120, WORLD_W - 150); }
      }
      break;
    }
    case 'volleyWind':
      e.mouth = lerp(e.mouth, 0.6, 0.2); e.face = Math.sign(h.x - e.x) || e.face; moveToward(e, e.tx, e.ty, dt, 120); e.t -= dt;
      if (e.t <= 0) { fireVolley(e); e.mouth = 0; e.state = 'hover'; e.t = p2 ? 1.0 : 1.4; pickHover(e); }
      break;
    case 'swoopWind': e.t -= dt; moveToward(e, e.sx0, e.sy0, dt, 420); e.face = Math.sign(e.sx1 - e.sx0) || 1; if (e.t <= 0) { e.state = 'swoop'; e.s = 0; sfx('dash'); sfx('roar', 'dragonShort'); } break;
    case 'swoop': {
      e.s += dt / (p2 ? 1.0 : 1.25); const s = Math.min(1, e.s);
      e.x = lerp(e.sx0, e.sx1, s); e.y = e.sy0 + (GROUND - 8 - e.sy0) * 4 * s * (1 - s);
      touchHero(e, e.dmg * 1.2, { heavy: true });
      if (e.y > GROUND - 40 && Math.random() < 0.5) dust(e.x, GROUND, 2, true);
      if (s >= 1) { e.state = 'hover'; e.t = p2 ? 0.9 : 1.3; pickHover(e); }
      break;
    }
    case 'landFly':
      e.face = Math.sign(h.x - e.x) || e.face; moveToward(e, e.lx, GROUND, dt, 260);
      if (Math.abs(e.x - e.lx) < 4 && e.y >= GROUND - 2) { e.y = GROUND; e.landed = true; G.shake = 6; sfx('stomp'); dust(e.x, e.y, 16, true); e.state = 'breathWind'; e.t = 0.7; }
      break;
    case 'breathWind': e.face = Math.sign(h.x - e.x) || e.face; e.headY = lerp(e.headY, -3, 0.15); e.mouth = lerp(e.mouth, 0.5, 0.1); e.t -= dt; if (e.t <= 0) { e.state = 'breath'; e.t = p2 ? 1.9 : 1.5; e.ft = 0; sfx('breath'); } break;
    case 'breath':
      e.headY = lerp(e.headY, 1, 0.1); e.mouth = 1; e.ft -= dt;
      if (e.ft <= 0) { e.ft = 0.035; G.projs.push({ kind: 'flame', x: e.x + e.face * 66, y: e.y - 48 + e.headY * 3, vx: e.face * rand(300, 360), vy: rand(10, 70), life: rand(0.7, 0.85), max: 0.85, dmg: 6 * G.L.dm, r: rand(5, 8) }); }
      e.t -= dt; if (e.t <= 0) { e.state = 'rest'; e.t = p2 ? 1.6 : 2.2; e.mouth = 0; }
      break;
    case 'rest':
      e.headY = lerp(e.headY, 5, 0.05); e.tired = true; e.t -= dt;
      if (Math.random() < 0.06) part({ kind: 'puff', x: e.x + e.face * 66, y: e.y - 46, vx: e.face * 10, vy: -20, life: 0.8, size: 1.5, grow: 5, color: '#5a5250', drag: 1 });
      if (e.t <= 0) { e.tired = false; e.state = 'takeoff2'; e.landed = false; e.vy = 0; sfx('flap'); dust(e.x, e.y, 10, true); }
      break;
    case 'takeoff2': e.headY = lerp(e.headY, 0, 0.1); e.vy = approach(e.vy, -220, 700 * dt); e.y += e.vy * dt; if (e.y <= DRAKE_Y + 18) { e.vy = 0; e.state = 'hover'; e.t = 1.0; pickHover(e); } break;
  }
  if (p2 && !e.summoned && G.phase === 'boss') { e.summoned = true; for (const x of [40, WORLD_W - 40]) { const b = makeEnemy(G.L.minion || 'crow', x); b.y = 140; G.enemies.push(b); puff(x, 140, 6, '#3a3436'); } if (!sfx(G.L.minion || 'caw')) sfx('caw'); }
  if (e.landed && e.state !== 'hatch') touchHero(e, 6 * G.L.dm);
}
