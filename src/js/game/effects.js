/* game/effects.js: dust, sparks, flashes, slash trails and floating numbers */

/* ---------- particles, effects & floating text ---------- */
function part(o) { const p = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, life: 0.6, size: 2, color: '#ffffff', grav: 0, kind: 'px', rot: 0, vr: 0, drag: 0, grow: 0 }, o); p.max = p.life; G.parts.push(p); return p; }
function puff(x, y, n, col, big) { for (let i = 0; i < n; i++) part({ kind: 'puff', x: x + rand(-8, 8), y: y + rand(-8, 8), vx: rand(-40, 40), vy: rand(-50, 0), life: rand(0.45, 0.85), size: rand(2, 4) * (big ? 1.6 : 1), grow: rand(4, 9), color: col || '#d8d2c4', drag: 2, grav: -20 }); }
function dust(x, y, n, big) { const col = G.th.dust; for (let i = 0; i < n; i++) part({ kind: 'puff', x: x + rand(-4, 4), y: y - 1, vx: rand(-60, 60), vy: rand(-30, -6), life: rand(0.3, 0.55), size: rand(1, 2.2) * (big ? 1.4 : 1), grow: rand(5, 9), color: col, drag: 4, grav: 10 }); }
function sparks(x, y, n, col) { for (let i = 0; i < n; i++) part({ kind: 'spark', x, y, vx: rand(-170, 170), vy: rand(-220, 60), life: rand(0.14, 0.3), color: col, grav: 600 }); }
function burst(x, y, size, col, life) { G.fx.push({ kind: 'burst', x, y, size, col, t: 0, life: life || 0.18 }); }
function ringFx(x, y, r0, r1, col, life) { G.fx.push({ kind: 'ring', x, y, r0, r1, col, t: 0, life: life || 0.25 }); }
function slashFx(who, ox, oy, a0, a1, r, w, col, dur, linger, alpha) { G.fx.push({ kind: 'slash', who, ox, oy, face: who.face, a0, a1, r, w, col, edge: mix(col, '#1f2830', 0.62), dur, linger, alpha: alpha || 1, t: 0, life: dur + linger }); }
function clang(x, y, col) { ringFx(x, y, 3, 15, col, 0.24); ringFx(x, y, 2, 8, '#ffffff', 0.15); burst(x, y, 7, '#fffbe8', 0.14); sparks(x, y, 9, col); sfx('block'); lightW(x, y, 22, '#ffe8b0', 0.5); }
function orbPop(x, y) {
  if (!sfx('orb', 'hit')) sfx('poof');
  for (let i = 0; i < 8; i++) part({ kind: 'ember', x, y, vx: rand(-90, 90), vy: rand(-110, 20), life: rand(0.3, 0.55), size: 2, color: pick(['#b88ad8', '#7a4a9a', '#e8d4f4']), grav: 120 });
  puff(x, y, 3, '#3a2a44'); burst(x, y, 8, '#d8b8f0', 0.18); lightW(x, y, 30, '#b070e0', 0.5);
}
function boom(x, y, small) {
  sfx('poof');
  for (let i = 0; i < (small ? 6 : 12); i++) part({ kind: 'ember', x, y, vx: rand(-120, 120), vy: rand(-140, 20), life: rand(0.3, 0.6), size: 2, color: pick(['#f2c66a', '#de7a36', '#fff0c4', '#a84a2c']), grav: 200 });
  puff(x, y, 4, '#5a4a40'); burst(x, y, 9, '#f6d27a', 0.18); lightW(x, y, 40, '#ff9a4a', 0.6);
}
function floatText(x, y, txt, col, size) { G.texts.push({ x, y, txt: langName(String(txt)), col, life: 0.9, max: 0.9, size: size || 12 }); }
function updateParticles(dt) {
  for (const p of G.parts) {
    p.life -= dt; p.vy += p.grav * dt;
    if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.grow) p.size += p.grow * dt * 0.3;
    if (p.bounce && p.y > GROUND - 2) { p.y = GROUND - 2; p.vy *= -0.35; p.vx *= 0.6; p.vr *= 0.5; }
  }
  G.parts = G.parts.filter((p) => p.life > 0); if (G.parts.length > 700) G.parts.splice(0, G.parts.length - 700);
  for (const f of G.fx) f.t += dt;
  G.fx = G.fx.filter((f) => f.t < f.life);
  updateDust(dt);
}
function updateTexts(dt) { for (const t of G.texts) { t.life -= dt; t.y -= 40 * dt; } G.texts = G.texts.filter((t) => t.life > 0); }

function drawSlash(b, s) {
  const k = s.t < s.dur ? 1 : 1 - (s.t - s.dur) / s.linger; if (k <= 0) return;
  const hp = easeOut(clamp(s.t / s.dur, 0, 1)), tp = Math.pow(clamp((s.t - s.dur * 0.2) / (s.dur * 0.8 + s.linger), 0, 1), 1.2);
  if (hp - tp < 0.03) return;
  const ax = s.who ? s.who.x + s.face * s.ox : s.x, ay = s.who ? s.who.y + s.oy : s.y, N = Math.max(12, Math.ceil(Math.abs(s.a1 - s.a0) / 0.24)), A = [], B = [];
  spr(b, ax, ay, s.face);
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = s.a0 + (s.a1 - s.a0) * (tp + (hp - tp) * u), th = s.w * Math.sin(Math.PI * Math.pow(u, 1.5)) * (0.45 + 0.55 * k) + 0.6, c = Math.cos(a), sn = Math.sin(a);
    A.push(c * s.r, sn * s.r); B.push(c * (s.r - th), sn * (s.r - th), c * (s.r - th * 0.32), sn * (s.r - th * 0.32));
  }
  const outer = A.slice(), inner = [], rim = [];
  for (let i = N; i >= 0; i--) { inner.push(B[i * 4], B[i * 4 + 1]); rim.push(B[i * 4 + 2], B[i * 4 + 3]); }
  b.globalAlpha = 0.74 * k * s.alpha; poly(outer.concat(inner), s.col);
  b.globalAlpha = 0.6 * k * s.alpha;
  for (let i = 1; i <= N; i++) line(inner[i * 2 - 2], inner[i * 2 - 1], inner[i * 2], inner[i * 2 + 1], s.edge);
  b.globalAlpha = 0.95 * k * s.alpha; poly(outer.concat(rim), '#fffdf4');
  b.globalAlpha = 1;
  const gl = s.alpha >= 1 && s.who === G.hero && heroSword().glow; if (gl) { const a = s.a0 + (s.a1 - s.a0) * hp; lightW(ax + s.face * Math.cos(a) * s.r * 0.8, ay + Math.sin(a) * s.r * 0.8, 26, gl, 0.45 * k); }
}
/* the running stab: a long bright thorn of light along the blade */
function drawStab(b, f) {
  const u = f.t / f.life, k = 1 - u, w = f.who, L = f.len * easeOut(Math.min(1, u * 3)), h = 5 * k + 0.5;
  spr(b, w.x + f.face * 6, w.y - 27, f.face);
  b.globalAlpha = 0.6 * k; poly([L * 0.1 - 14 * u, -h, L * 0.7, -h * 0.7, L, 0, L * 0.7, h * 0.7, L * 0.1 - 14 * u, h], f.col);
  b.globalAlpha = 0.95 * k; poly([L * 0.25, -h * 0.4, L, 0, L * 0.25, h * 0.4], '#fffdf4');
  b.globalAlpha = 0.5 * k; line(-10 - 20 * u, -h - 4, L * 0.55, -h - 2, f.col); line(-6 - 20 * u, h + 5, L * 0.45, h + 3, f.col);
  b.globalAlpha = 1;
}
/* cracks in the ground after the punch, glowing for a moment, then fading */
function drawCrack(b, f) {
  const u = f.t / f.life, r = rng(f.seed + 3), grow = Math.min(1, u * 9), x = Math.round(f.x), y = Math.round(f.y);
  for (let i = 0; i < 7; i++) {
    const s = i % 2 ? 1 : -1; let cx = 0, cy = 0; const L = (14 + r() * 34) * grow, tilt = 0.12 + r() * 0.3;
    for (let q = 0; q < L; q += 3) {
      const nx = cx + s * 3, ny = cy + (r() < 0.5 ? 0 : 1) * tilt * 3; b.globalAlpha = (1 - u) * (1 - q / (L + 8));
      b.fillStyle = u < 0.22 ? '#ffe2a8' : '#1c1512'; b.fillRect(x + Math.round(cx), y + Math.round(cy), 3, 1); cx = nx; cy = ny;
    }
  }
  b.globalAlpha = 1;
}
function drawBurst(b, f) {
  const u = f.t / f.life, s = f.size * (u < 0.3 ? u / 0.3 : 1 - ((u - 0.3) / 0.7) * 0.6);
  b.globalAlpha = 1 - u * 0.5; spr(b, f.x, f.y, 1);
  line(-s, 0, s, 0, f.col); line(0, -s, 0, s, f.col); const d = s * 0.45; line(-d, -d, d, d, f.col); line(-d, d, d, -d, f.col);
  if (u < 0.5) rect(-1, -1, 3, 3, '#fffdf4');
  b.globalAlpha = 1;
}
function drawFx(b) {
  for (const f of G.fx) {
    if (f.kind === 'slash') drawSlash(b, f);
    else if (f.kind === 'stab') drawStab(b, f);
    else if (f.kind === 'crack') drawCrack(b, f);
    else if (f.kind === 'burst') drawBurst(b, f);
    else if (f.kind === 'veil') fxOver(b, f, 'shade', 1 - f.t / f.life);
    else { const u = f.t / f.life; b.globalAlpha = 1 - u; b.fillStyle = f.col; ringAbs(b, Math.round(f.x), Math.round(f.y), lerp(f.r0, f.r1, easeOut(u))); b.globalAlpha = 1; }
  }
}
function drawPartsE(c) {
  for (const p of G.parts) {
    const k = clamp(p.life / p.max, 0, 1);
    if (p.kind === 'puff') { c.globalAlpha = Math.min(1, k * 1.5) * 0.7; spr(c, p.x, p.y, 1); disc(0, 0, p.size, p.color); }
    else if (p.kind === 'shell') { c.globalAlpha = Math.min(1, p.life / 0.3); spr(c, p.x, p.y, 1, { rot: p.rot }); rect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66, p.color); dot(-p.size / 2, -p.size / 3, '#e8963e'); }
  }
  c.globalAlpha = 1;
}
function drawPartsB(b) {
  for (const p of G.parts) {
    const k = clamp(p.life / p.max, 0, 1);
    if (p.kind === 'spark') { b.globalAlpha = Math.min(1, k * 1.6); spr(b, 0, 0, 1); line(p.x - p.vx * 0.022, p.y - p.vy * 0.022, p.x, p.y, p.color); }
    else if (p.kind === 'ember' || p.kind === 'px') { b.globalAlpha = Math.min(1, k * 1.4); b.fillStyle = p.color; const s = p.size > 1.5 ? 2 : 1; b.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
    else if (p.kind === 'star') { b.globalAlpha = k; const s = Math.round(p.size * (0.5 + k * 0.5)); spr(b, p.x, p.y, 1); line(-s, 0, s, 0, p.color); line(0, -s, 0, s, p.color); dot(0, 0, '#ffffff'); }
    else if (p.kind === 'love') { b.globalAlpha = p.life < 0.5 ? p.life / 0.5 : 1; pixHeart(b, Math.round(p.x + Math.sin(T * 3 + p.ph) * 3), Math.round(p.y), HEART_COL.love); }
  }
  b.globalAlpha = 1;
}
/* damage numbers & mini hearts live on the sharp main canvas */
function drawTexts(c, sh) {
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  for (const t of G.texts) {
    const sx = (t.x - G.camX + sh.x) * ZOOM, sy = (t.y - VIEW_Y0 + sh.y) * ZOOM, age = t.max - t.life, big = t.size > 14;
    const pop = big ? (age < 0.07 ? 1 + (age / 0.07) * 0.45 : Math.max(1, 1.45 - (age - 0.07) * 3)) : 1;
    c.font = /^[-+]?\d+!?$/.test(t.txt) ? numFont(Math.round((t.size + 5) * pop)) : '700 ' + Math.round(t.size * pop) + 'px "Germania One", "Pixelify Sans", monospace'; c.globalAlpha = clamp(t.life / 0.35, 0, 1);
    c.lineWidth = big ? 4 : 3.2; c.strokeStyle = 'rgba(20,14,10,.92)'; c.strokeText(t.txt, sx, sy); c.fillStyle = t.col; c.fillText(t.txt, sx, sy);
  }
  c.globalAlpha = 1;
}
function drawMiniHearts(c, sh) {
  for (const e of G.enemies) {
    if (e.boss || e.hpShow <= 0 || e.hidden || e.phased) continue;
    const per = e.maxHp / 3, s = heartSprite('boss', 8), sx = (e.x - G.camX + sh.x) * ZOOM, sy = (e.y - e.h - 12 - VIEW_Y0 + sh.y) * ZOOM - 8, x0 = sx - (3 * s.w + 2) / 2;
    c.globalAlpha = clamp(e.hpShow / 0.4, 0, 1);
    for (let i = 0; i < 3; i++) drawHeart(c, x0 + i * (s.w + 1), sy, 'boss', 8, clamp((e.hp - i * per) / per, 0, 1));
    c.globalAlpha = 1;
  }
}
