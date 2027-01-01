/* online/arena/entrance.js: how members come in (golden light for VIP, darkness for ADMIN), and their footprints: golden for VIP, black for ADMIN */

/* ---------- somebody of the club comes in: everybody in the arena sees it ---------- */
const SHOW_T = { vip: 2.4, admin: 3 };
const arClub = (q) => (!online() || !q || q.bot ? '' : Net.clubOf(q === AR.me ? Net.meId() : q.uid)), arVip = (q) => online() && !!q && !q.bot && (q === AR.me ? Net.isVip() : Net.clubOf(q.uid) === 'vip');
function arShow(q) { const k = arClub(q); if (!k || AR.shows.some((s) => s.q === q)) return; AR.shows.push({ k, q, t: AR.t }); if (k === 'vip') { sfx('fxready'); sfx('chestwin', 2); } else { sfx('fxshade'); sfx('horn'); buzz(120); } }
/* the light over him, in the pixels of the square */
function arShowsDraw(b, ox, oy, w, h) {
  AR.shows = AR.shows.filter((s) => AR.t - s.t < SHOW_T[s.k] && s.q.a > 0);
  for (const s of AR.shows) {
    const t = AR.t - s.t, u = t / SHOW_T[s.k], x = Math.round(s.q.x + ox), y = Math.round(s.q.y + oy), env = Math.min(1, t * 4) * Math.min(1, (1 - u) * 3.2);
    if (s.k === 'vip') {   // a pillar of light comes down, sparks rise, a ring runs over the ground
      b.globalCompositeOperation = 'lighter'; const W = 17 * Math.min(1, t * 5), g = b.createLinearGradient(x - W, 0, x + W, 0); g.addColorStop(0, 'rgba(255,190,50,0)'); g.addColorStop(0.5, 'rgba(255,214,110,' + (0.62 * env).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,190,50,0)'); b.fillStyle = g; b.fillRect(Math.round(x - W), 0, Math.round(W * 2), y); b.globalAlpha = env; b.drawImage(ArenaArt.Lv.gold, x - 52, y - 62, 104, 100); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 34; i++) { const v = t * (0.7 + fxr(i) * 0.8) + fxr(i + 9), F = Math.floor(v), a = v - F, j = F * 7 + i; b.globalAlpha = env * (1 - a); b.fillStyle = j % 3 ? '#ffe25a' : '#ffffff'; b.fillRect(Math.round(x + (fxr(j) - 0.5) * 44), Math.round(y + 4 - a * 76), j % 4 ? 1 : 2, j % 4 ? 2 : 2); } b.globalAlpha = 1;
      const R = t * 60; if (R < 62) { b.globalAlpha = 1 - R / 62; b.fillStyle = '#ffe98a'; for (let i = 0; i < 60; i++) { const a = i / 60 * AR_TAU; b.fillRect(Math.round(x + Math.cos(a) * R), Math.round(y + Math.sin(a) * R * 0.5), 2, 1); } b.globalAlpha = 1; }
      for (const [a, c, p] of [[-16, -50, 0], [15, -34, 0.3], [-10, -18, 0.6], [12, -62, 0.8]]) fxStar(b, x + a, y + c, 5 * env * Math.abs(Math.sin((t + p) * 3.4)), '#ffe070'); continue;
    }
    /* the air goes dark, black smoke wells up around him, pale light flickers, then the day comes back */
    b.globalAlpha = 0.8 * env; b.fillStyle = '#050608'; b.fillRect(0, 0, w, h); b.globalAlpha = 1;
    for (let i = 0; i < 46; i++) { const a = fxr(i * 3) * AR_TAU, r = (0.25 + fxr(i * 5)) * 74 * easeOut(Math.min(1, t * 0.9)), k = fxr(i * 7); fxWisp(b, x + Math.cos(a + t * 0.5) * r, y - 8 + Math.sin(a + t * 0.5) * r * 0.45 - t * 9 * k, 5 + 9 * k, SMOKE[i & 3], 0.62 * env, i * 7); }
    const f = Math.floor(t * 13); if (fxr(f * 3) < 0.34 && t < 2.3) { const keep = FXC.storm; FXC.storm = ['#3b4046', '#a3acb5', '#e6ecf1', '#ffffff']; try { fxBolt(b, x + (fxr(f) - 0.5) * 170, 0, x + (fxr(f + 5) - 0.5) * 30, y - 20, 12, f * 11); } finally { FXC.storm = keep; } b.globalAlpha = 0.14; b.fillStyle = '#dfe6ec'; b.fillRect(0, 0, w, h); b.globalAlpha = 1; }
    arDrawMan(b, s.q, ox, oy); for (let i = 0; i < 14; i++) { const v = t * 0.7 + fxr(i), F = Math.floor(v), a = v - F, j = F * 9 + i; fxWisp(b, x + (fxr(j) - 0.5) * 50, y + 2 - a * 22, 3 + 4 * Math.sin(Math.PI * a), SMOKE[j & 3], 0.6 * env * (1 - a), j * 7); }
  }
}
/* ---------- footprints, golden or black: every few steps one, for some seconds ---------- */
function arPrints() {
  for (const q of arPeople()) { const dark = arClub(q) === 'admin'; if (!q.go || q.out || !(dark || arVip(q))) continue; if (q.px == null) { q.px = q.x; q.py = q.y; } const dx = q.x - q.px, dy = q.y - q.py, d = Math.hypot(dx, dy); if (d < 11) continue; q.side = -(q.side || 1); AR.prints.push({ x: q.x - (dy / d) * 3 * q.side, y: q.y + (dx / d) * 2 * q.side, t: AR.t, up: Math.abs(dy) > Math.abs(dx), dark }); q.px = q.x; q.py = q.y; }
  while (AR.prints.length && (AR.t - AR.prints[0].t > 5 || AR.prints.length > 220)) AR.prints.shift();
}
function arPrintsDraw(b, ox, oy) {
  for (const p of AR.prints) { const u = (AR.t - p.t) / 5, x = Math.round(p.x + ox), y = Math.round(p.y + oy), w = p.up ? 2 : 4, h = p.up ? 4 : 2, a = Math.min(1, (1 - u) * 1.6);
    if (p.dark) { b.globalAlpha = a * 0.5; b.fillStyle = '#000000'; b.fillRect(x - (w >> 1) - 1, y - (h >> 1) - 1, w + 2, h + 2); b.globalAlpha = a; b.fillStyle = '#050607'; b.fillRect(x - (w >> 1), y - (h >> 1), w, h); b.fillStyle = '#4b5158'; b.fillRect(x - (w >> 1), y - (h >> 1), 1, 1); if (u < 0.34) { const k = u / 0.34; fxWisp(b, x, y - 1 - k * 9, 1.6 + k * 2.2, SMOKE[Math.round(p.t * 7) & 3], 0.5 * (1 - k), Math.round(p.t * 50)); } continue; }      // black, and a little smoke rises out of them
    b.globalAlpha = a * 0.5; b.fillStyle = '#a8600a'; b.fillRect(x - (w >> 1) - 1, y - (h >> 1) - 1, w + 2, h + 2); b.globalAlpha = Math.min(1, (1 - u) * 1.6); b.fillStyle = '#ffd84a'; b.fillRect(x - (w >> 1), y - (h >> 1), w, h); b.fillStyle = '#fff6c0'; b.fillRect(x - (w >> 1), y - (h >> 1), 1, 1); }
  b.globalAlpha = 1;
}
