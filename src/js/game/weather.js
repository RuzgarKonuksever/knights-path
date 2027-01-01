/* game/weather.js: rain, snow, mist, embers and distant lightning */

/* ---------- weather (drawn sharp on the main canvas): drizzle and mist in the woods (it clears after wave 1), a windy dusk
   with leaves and chaff in the village (distant thunder near the boss), night snow at the keep that thickens for the boss,
   blowing snow in the Frozen Pass, drips in the Ice Caves, dust in the crypt, fog and spores in the swamp, embers and ash
   in the Burning Forest and at the Volcano Forge (with a rumble now and then), and a dark storm over the Shadow Castle ---------- */
const WX_KIND = { forest: 0, village: 1, keep: 2, frost: 3, icecave: 4, crypt: 5, swamp: 6, burning: 7, volcano: 8, shadow: 9 };
function drawWeather(c, dt) {
  const th = G.L.theme, boss = !!(G.boss && !G.boss.gone), kind = WX_KIND[th] || 0;
  const W = G.wx || (G.wx = { p: [], amt: kind === 2 ? 0.45 : 1, cam: G.camX, flash: 0, next: rand(5, 9) });
  const want = kind === 0 ? (G.waveIdx > 0 || (G.waveIdx === 0 && G.phase !== 'wave') ? 0 : 1) : kind === 2 ? (boss ? 1 : 0.45) : kind === 3 || kind === 9 ? (boss ? 1 : 0.75) : 1;
  W.amt = approach(W.amt, want, dt * 0.22);
  const dx = (G.camX - W.cam) * ZOOM, max = Math.round([70, 40, 120, 150, 16, 34, 26, 60, 84, 140][kind] * W.amt), gy = (GROUND - VIEW_Y0) * ZOOM; W.cam = G.camX;
  while (W.p.length < max) W.p.push({ x: rand(-20, VW + 20), y: rand(-H, H), s: rand(0.6, 1.4), ph: rand(0, 6), leaf: Math.random() < 0.45, wait: rand(0, 4), sp: 0 });
  if (W.p.length > max) W.p.length = max;
  const gust = 1 + 0.6 * Math.sin(T * 0.7) + 0.3 * Math.sin(T * 1.9);
  for (const p of W.p) {
    if (kind === 0) { p.x += -40 * dt - dx; p.y += 470 * p.s * dt; c.fillStyle = 'rgba(200,210,218,.42)'; c.fillRect(p.x, p.y, 1.2, 6 * p.s); }
    else if (kind === 1) {
      p.x += (90 + 50 * p.s) * dt - dx; p.y += (18 + Math.sin(T * 3 + p.ph) * 22) * p.s * dt;
      c.fillStyle = p.leaf ? ['#a9532c', '#c4893c', '#8a6a3a'][(p.ph | 0) % 3] : 'rgba(232,214,160,.7)';
      c.fillRect(p.x, p.y, p.leaf ? 2.7 : 1.35, p.leaf && Math.sin(T * 6 + p.ph) < 0 ? 2.7 : 1.35);
    } else if (kind === 2) { p.x += (Math.sin(T * 1.3 + p.ph) * 14 - 8) * dt - dx; p.y += (20 + 26 * W.amt) * p.s * dt; c.fillStyle = 'rgba(242,246,250,.85)'; c.fillRect(p.x, p.y, p.s > 1.1 ? 2.7 : 1.35, p.s > 1.1 ? 2.7 : 1.35); }
    else if (kind === 3) {   // blowing snow, driven by the wind in gusts
      p.x += -(90 + 70 * p.s) * gust * dt - dx; p.y += (50 + 30 * p.s + Math.sin(T * 3 + p.ph) * 20) * dt;
      const z = p.s > 1.15 ? 2.7 : 1.35; c.fillStyle = p.s > 1.15 ? 'rgba(246,249,252,.9)' : 'rgba(226,234,242,.7)'; c.fillRect(p.x, p.y, z * (gust > 1.45 ? 2 : 1), z);
    } else if (kind === 4) {   // drips from the cave roof: a drop swells, falls and splashes
      if (p.top == null) { p.top = rand(14, 84); p.y = p.top; p.vy = 0; }
      p.x -= dx;
      if (p.x > VW + 24) p.x -= VW + 44; else if (p.x < -24) p.x += VW + 44;
      if (p.sp > 0) {
        p.sp -= dt; const k = 1 - p.sp / 0.3; c.fillStyle = 'rgba(190,226,240,' + (0.8 * (1 - k)).toFixed(3) + ')';
        c.fillRect(p.x - 4 * k - 1, gy - 3 - 5 * k + 9 * k * k, 1.4, 1.4); c.fillRect(p.x + 4 * k, gy - 3 - 5 * k + 9 * k * k, 1.4, 1.4);
        if (p.sp <= 0) { p.wait = rand(1, 5); p.y = p.top; p.vy = 0; }
      } else if (p.wait > 0) { p.wait -= dt; c.fillStyle = 'rgba(200,232,244,.75)'; c.fillRect(p.x, p.top, 1.4, 1 + Math.min(1, 1 - p.wait / 4) * 1.6); }
      else { p.vy += 900 * dt; p.y += p.vy * dt; c.fillStyle = 'rgba(205,236,248,.85)'; c.fillRect(p.x, p.y, 1.4, 4); if (p.y >= gy - 3) p.sp = 0.3; }
      continue;
    } else if (kind === 5 || kind === 6) {   // crypt dust sinks, swamp spores rise, both slowly
      p.x += (Math.sin(T * 0.6 + p.ph) * 8 + (kind === 6 ? 6 : 2)) * dt - dx; p.y += Math.sin(T * 0.9 + p.ph * 2) * 6 * dt + (kind === 5 ? 5 : -7) * p.s * dt;
      const a = 0.16 + 0.14 * Math.sin(T * 2 + p.ph * 3); c.fillStyle = kind === 5 ? 'rgba(196,186,164,' + a.toFixed(3) + ')' : 'rgba(214,226,170,' + (a + 0.1).toFixed(3) + ')';
      c.fillRect(p.x, p.y, 1.35, 1.35);
      if (p.y < -10) { p.y = H + rand(0, 20); p.x = rand(-20, VW + 20); }
    } else if (kind === 7 || kind === 8) {   // embers rise and flicker, grey ash drifts down
      if (p.leaf) {
        p.x += (Math.sin(T * 2 + p.ph) * 22 + 12) * dt - dx; p.y -= (34 + 46 * p.s) * dt;
        const f = Math.sin(T * 14 + p.ph * 5); c.fillStyle = f > 0.3 ? '#f6c86a' : f > -0.4 ? '#e07a3a' : '#9a3a22'; c.fillRect(p.x, p.y, p.s > 1.1 ? 2.7 : 1.35, p.s > 1.1 ? 2.7 : 1.35);
        if (p.y < -8) { p.y = H + rand(0, 40); p.x = rand(-20, VW + 20); }
      } else { p.x += (Math.sin(T + p.ph) * 12 - 6) * dt - dx; p.y += (14 + 12 * p.s) * dt; c.fillStyle = 'rgba(150,140,136,.7)'; c.fillRect(p.x, p.y, 1.35 * (p.s > 1 ? 2 : 1), 1.35); }
    } else {   // the dark storm: slanting rain
      p.x += -(130 + 40 * p.s) * dt - dx; p.y += (540 + 120 * p.s) * dt; c.fillStyle = 'rgba(176,166,206,.32)'; c.fillRect(p.x, p.y, 1.2, 7 * p.s);
    }
    if (p.y > H + 8) { p.y = rand(-30, -6); p.x = rand(-20, VW + 20); }
    if (p.x > VW + 24) p.x -= VW + 44; else if (p.x < -24) p.x += VW + 44;
  }
  const haze = (col, a, y0) => { if (a <= 0.005) return; const gr = c.createLinearGradient(0, y0, 0, H); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(1, rgba(col, a)); c.fillStyle = gr; c.fillRect(0, y0, VW, H - y0); };
  if (kind === 0) haze('#ced6d6', 0.3 * W.amt, H * 0.35);
  else if (kind === 3) haze('#e4ecf2', 0.22 * W.amt * gust, H * 0.5);
  else if (kind === 6) {   // swamp fog: a low bank and slow wisps
    haze('#aab8a0', 0.34, H * 0.42);
    for (let i = 0; i < 5; i++) {
      const span = VW + 320, x = ((i * 233 + T * (7 + i * 3) - G.camX * ZOOM * 0.5) % span + span) % span - 160, y = gy - 26 - (i % 3) * 24;
      c.save(); c.translate(x, y); c.scale(2.4, 0.5); const g = c.createRadialGradient(0, 0, 4, 0, 0, 70);
      g.addColorStop(0, 'rgba(190,202,176,0.26)'); g.addColorStop(1, 'rgba(190,202,176,0)'); c.fillStyle = g; c.fillRect(-70, -70, 140, 140); c.restore();
    }
  } else if (kind === 7 || kind === 8) haze(kind === 8 ? '#e0603a' : '#d88a4a', kind === 8 ? 0.2 : 0.14, H * 0.5);
  if ((kind === 1 && boss) || kind === 2 || kind === 9) {
    W.next -= dt;
    if (W.next <= 0) { W.next = kind === 1 ? rand(7, 12) : kind === 9 ? rand(boss ? 4 : 7, boss ? 8 : 13) : rand(boss ? 8 : 13, boss ? 15 : 24); W.flash = kind === 1 ? 0.1 : kind === 9 ? 0.5 : 0.42; sfx('thunder', kind === 1 ? 0.5 : kind === 9 ? 0.9 : 0.8); }
  } else if (kind === 8) {   // the volcano rumbles now and then
    W.next -= dt; if (W.next <= 0) { W.next = rand(11, 19); G.shake = Math.max(G.shake, 4); sfx('thunder', 0.35); }
  }
  if (W.flash > 0) { c.fillStyle = (kind === 9 ? 'rgba(214,204,246,' : 'rgba(232,238,248,') + (W.flash * (0.6 + 0.4 * Math.sin(T * 60))).toFixed(3) + ')'; c.fillRect(0, 0, VW, H); W.flash = Math.max(0, W.flash - dt * 1.6); }
}
