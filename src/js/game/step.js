/* game/step.js: one step of a fight, the camera, falling and landing, who touches whom */

/* ---------- one game step ---------- */
function updateGame(dt0) {
  const realVW = VW; VW = realVW / ZOOM;            // the world camera sees a zoomed-in view
  try { stepGame(dt0); } finally { VW = realVW; }
}
function stepGame(dt0) {
  G.t += dt0;
  G.flash = Math.max(0, G.flash - dt0 * 2.2); G.heartHit = Math.max(0, G.heartHit - dt0);
  G.shake = Math.max(0, G.shake - dt0 * 30); const kd = Math.exp(-dt0 * 16); G.kx *= kd; G.ky *= kd;
  if (G.banner) { G.banner.t += dt0; if (G.banner.t > 2.8) G.banner = null; }
  if (G.hitstop > 0) { G.hitstop -= dt0; return; }
  if (G.slowT > 0) { G.slowT -= dt0; if (G.slowT <= 0) G.slow = 1; }
  const dt = dt0 * G.slow;
  if (G.phase === 'wave' || G.phase === 'waveClear' || G.phase === 'bossIntro' || G.phase === 'boss') G.time += dt;
  if (G.flow) G.flow(dt); else updatePhase(dt);
  if (state !== 'play' || !G) return;
  if (!G.noHero) updateHero(dt); updateCat(dt); updatePet(dt);
  if (G.phase !== 'dying') pwFoes(dt);
  separate(); updateProjs(dt); updatePickups(dt); updateParticles(dt); updateTexts(dt); comboTick(dt);
  if (G.egg) updateEgg(dt);
  G.enemies = G.enemies.filter((e) => !e.gone);
  const h = G.hero; let fx = h.x + h.face * 30;
  if (h.bow) fx += Math.cos(h.bow.ang) * h.face * 70 * h.bow.pow;   // look where the bow points
  if (G.phase === 'bossIntro') {        // keep the boss's entrance in frame, the knight too if he is close enough
    const tg = G.egg || G.boss;
    if (tg && !tg.hidden) { const d = clamp(tg.x, 0, WORLD_W) - h.x; fx = Math.abs(d) < VW * 0.6 ? h.x + d / 2 : clamp(tg.x, 0, WORLD_W) - Math.sign(d) * VW * 0.3; }
  }
  if (G.focus) fx = G.focus(h, fx);
  G.camX = VW >= WORLD_W ? (WORLD_W - VW) / 2 : lerp(G.camX, clamp(fx - VW / 2, 0, WORLD_W - VW), 1 - Math.exp(-dt0 * 5));
  updateAmbient(G.amb, dt, G.camX - G.lastCam); G.lastCam = G.camX;
}
function kick(dir, amt) { G.kx += dir * amt * 0.7; G.ky += amt * 0.25; G.shake = Math.max(G.shake, amt * 0.9); }
function shakeOff() { const s = G.shake * 0.6; return { x: (Math.random() - 0.5) * s + G.kx, y: (Math.random() - 0.5) * s + G.ky }; }

/* ---------- geometry ---------- */
function physics(e, dt, plat) {
  const py = e.y; e.vy = Math.min(e.vy + GRAV * dt, 1000); e.x += e.vx * dt; e.y += e.vy * dt; e.onGround = false;
  if (e.y >= GROUND) { e.y = GROUND; e.vy = 0; e.onGround = true; return; }
  if (plat && e.vy >= 0) for (const p of G.L.plats) { if (py <= p.y + 0.5 && e.y >= p.y && e.x > p.x - 6 && e.x < p.x + p.w + 6) { e.y = p.y; e.vy = 0; e.onGround = true; break; } }
}
const hRect = (h) => { const hh = h.block || h.petting || h.roll ? 32 : h.h; return { x0: h.x - h.w / 2, x1: h.x + h.w / 2, y0: h.y - hh, y1: h.y }; };
const eRect = (e) => ({ x0: e.x - e.w / 2, x1: e.x + e.w / 2, y0: e.y - e.h, y1: e.y });
const rectsHit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const frontBox = (e, reach, hgt) => (e.face > 0 ? { x0: e.x, x1: e.x + reach, y0: e.y - hgt, y1: e.y } : { x0: e.x - reach, x1: e.x, y0: e.y - hgt, y1: e.y });
function touchHero(e, dmg, o) { const h = G.hero; if (!h.dead && rectsHit(eRect(e), hRect(h))) return hurtHero(dmg, e.x, o); return false; }
