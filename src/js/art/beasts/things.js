/* art/beasts/things.js: what flies and what lies on the ground: arrows, fireballs, coins, hearts */

/* ---------- projectiles ---------- */
function drawArrow(ctx, p) {
  const a = p.stuck ? p.ang : Math.atan2(p.vy, p.vx);
  if (!p.stuck) p.ang = a;
  const dx = Math.cos(a), dy = Math.sin(a), bx = p.x - dx * 14, by = p.y - dy * 14, en = p.kind === 'earrow';
  spr(ctx, 0, 0, 1);
  line(bx, by, p.x - dx * 2, p.y - dy * 2, p.power ? '#d8f0fa' : en ? '#6e5c44' : '#9a7f5a');
  line(p.x - dx * 2, p.y - dy * 2, p.x, p.y, p.power ? '#ffffff' : '#c4c9cb');
  dot(bx - dy, by + dx, en ? '#3f4438' : '#8a3b33'); dot(bx + dy, by - dx, en ? '#5a5f52' : '#d8d0bb');
  if (p.power && !p.stuck) lightW(p.x - dx * 5, p.y - dy * 5, 16, '#9fd8ff', 0.55);
}
function drawFireball(b, p) {
  const r = (p.r || 8) * (1 + Math.sin(T * 40 + p.x) * 0.1);
  spr(b, p.x, p.y, 1);
  disc(0, 0, r + 1.5, '#7a2a1a'); disc(0, 0, r, '#c4562e'); disc(-1, -1, r * 0.7, '#e8923e'); disc(-1.5, -1.5, r * 0.38, '#f8d98a');
  lightW(p.x, p.y, 34, '#ff9a4a', 0.45);
}
function drawFlame(b, p) {
  const k = clamp(p.life / (p.max || 0.8), 0, 1), r = (p.r || 7) * (1.5 - k * 0.6);
  spr(b, p.x, p.y, 1); b.globalAlpha = Math.min(1, k * 1.7);
  disc(0, 0, r, k > 0.62 ? '#f2c66a' : k > 0.35 ? '#de7a36' : '#8e4030'); if (k > 0.55) disc(-1, -1, r * 0.45, '#fff0c4');
  b.globalAlpha = 1;
  if (k > 0.4 && Math.random() < 0.25) lightW(p.x, p.y, 22, '#ff9040', 0.22 * k);
}
function drawShock(ctx, p) {
  const h = p.h || 24, d = Math.sign(p.vx) || 1;
  spr(ctx, p.x, GROUND, d);
  for (let i = 3; i >= 0; i--) { const hh = h * (1 - i * 0.22) * (0.85 + 0.15 * Math.sin(T * 30 + i)); poly([-7 - i * 4, 1, -3 - i * 4, -hh, 1 - i * 4, -hh * 0.75, 4 - i * 4, 1], i % 2 ? '#6b5a48' : '#857360'); dot(-3 - i * 4, -hh, '#a08b74'); }
  dot(-1, -h - 3, '#5a4c3e'); dot(-6, -h + 1, '#5a4c3e'); rect(2, -h * 0.5, 2, 2, '#4a3e33');
}
function drawDwave(b, p) {
  const h = p.h || 40, d = Math.sign(p.vx) || 1, R = h / 2, pts = [], N = 10;
  spr(b, p.x, GROUND - R, d);
  for (let i = 0; i <= N; i++) { const a = -1.15 + (2.3 * i) / N; pts.push(Math.cos(a) * R - 8, Math.sin(a) * R); }
  for (let i = N; i >= 0; i--) { const a = -1.15 + (2.3 * i) / N, t = Math.sin((Math.PI * i) / N) * 7; pts.push(Math.cos(a) * (R - t) - 8, Math.sin(a) * (R - 1)); }
  b.globalAlpha = 0.85; poly(pts, '#2a1214'); b.globalAlpha = 1;
  for (let i = 1; i <= N; i++) { const a0 = -1.15 + (2.3 * (i - 1)) / N, a1 = -1.15 + (2.3 * i) / N; line(Math.cos(a0) * R - 8, Math.sin(a0) * R, Math.cos(a1) * R - 8, Math.sin(a1) * R, i > 2 && i < N - 1 ? '#e0907a' : '#a8382c'); }
  lightW(p.x, GROUND - R, 28, '#c04030', 0.32);
}
function drawProjectile(ctx, b, p) {
  if (p.kind === 'harrow' || p.kind === 'earrow') drawArrow(ctx, p);
  else if (p.kind === 'shock') drawShock(ctx, p);
  else if (p.kind === 'fireball') drawFireball(b, p);
  else if (p.kind === 'flame') drawFlame(b, p);
  else if (p.kind === 'dwave') drawDwave(b, p);
  else if (p.kind === 'orb') drawOrb(b, p);
}

/* ---------- pickups ---------- */
function drawPickup(ctx, p) {
  const y = Math.round(p.y + (p.onGround ? Math.sin(T * 4 + p.x) * 1.5 : 0)), x = Math.round(p.x);
  if (p.kind === 'coin') {
    const w = Math.abs(Math.cos(p.spin)) * 3.2;
    spr(ctx, x, y, 1); oval(0, 0, w + 0.9, 3.8, '#7d5e26'); oval(-0.3, -0.3, Math.max(0.5, w), 3.1, '#cfa64e');
    if (w > 1.5) { dot(-1, -2, '#f0d890'); dot(0, 1, '#a8822f'); }
  } else if (p.kind === 'heart') pixHeart(ctx, x, y - 4, HEART_COL.hero);
  else {
    spr(ctx, x, y, 1);
    for (let i = 0; i < 3; i++) { const oy = i * 2 - 2; line(-6, oy + 2, 6, oy - 2, '#9a7f5a'); dot(7, oy - 3, '#c4c9cb'); dot(-7, oy + 2, '#d8d0bb'); }
    rect(-1, -2, 2, 4, '#6b4e33');
  }
  if (((T * 3 + p.x * 0.37) % 2) < 0.12) { spr(ctx, x + 4, y - 5, 1); dot(0, 0, '#fffbe8'); dot(-1, 0, '#e8dcb0'); dot(1, 0, '#e8dcb0'); dot(0, -1, '#e8dcb0'); dot(0, 1, '#e8dcb0'); }
}
