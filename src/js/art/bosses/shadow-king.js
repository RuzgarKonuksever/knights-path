/* art/bosses/shadow-king.js: the picture of the Shadow King, his shadow form and the darkness of the last fight */

/* ---------- the Shadow King: phase 1 is the armoured king (LOOKS.king, drawn by the human rig);
   phase 2 is a giant crowned shadow with long clawed arms and a violet heart ---------- */
function kingPose(e) {
  const P = humanPose(e), st = e.state; P.reach = 1;
  P.wpn = /windup|slash|lunge|riposte/.test(st) ? P.arm : P.arm - 1.5;
  if (st === 'block') { P.arm = 0.3; P.wpn = -1.45; P.crouch = 0.3; }
  else if (st === 'lungeWind' || st === 'riposteWind') { P.crouch = st === 'lungeWind' ? 0.6 : 0.3; P.wpn = 0.15; P.feet = [7, 0, -6, 0]; }
  else if (st === 'lunge' || st === 'riposte') { P.lean = 3; P.cape = 1.6; P.arm = 0; P.wpn = 0; P.feet = [9, 0, -8, 0]; }
  else if (st === 'transform') { const k = e.kneel || 0; P.crouch = 1.3 * k; P.lean = 2 * k; P.arm = 1.1; P.wpn = 1.45; P.feet = [lerp(3, 7, k), 0, lerp(-3, -8, k), lerp(0, -1, k)]; }
  else if (st === 'enter') { const d = e.draw || 0; P.arm = lerp(1.25, 0.5, d); P.wpn = lerp(1.5, -1.05, d); }
  if (!e.onGround) P.feet = [5, -6, -4, -3];
  P.cape = Math.max(P.cape, 0.25);
  return P;
}
function drawKing(ctx, e) {
  if (e.giant) { drawShadowForm(ctx, e); return; }
  const a = clamp(e.alpha == null ? 1 : e.alpha, 0, 1), P = kingPose(e);
  if (a > 0.02) {
    shadowAt(ctx, e.x, 15);
    ctx.globalAlpha = a; drawHuman(ctx, e.x, e.y, e.face, P, LOOKS.king, KING_SWORD); ctx.globalAlpha = 1;
    const cy = e.y + (-42 + Math.round((P.crouch || 0) * 5) + (P.bob || 0)) * 1.5;
    lightW(e.x + e.face * 4.5, cy, 9, '#c890ff', 0.6 * a);
    if (e.state === 'lungeWind' || e.state === 'riposteWind' || e.state === 'windup3') lightW(e.x + e.face * 30, cy + 12, 16, '#d8b0ff', 0.4);
  }
  const g = e.grow || 0;
  if (g > 0 && ctx !== DIS.c) {   // the transformation: a column of darkness swallows him
    ctx.globalAlpha = Math.min(1, g * 1.6) * 0.9; spr(ctx, e.x, e.y, 1);
    const w = 8 + g * 30, hh = 30 + g * 120, wv = Math.sin(T * 6) * 3;
    poly([-w, 0, -w * 0.8 + wv, -hh * 0.6, -w * 0.3, -hh, w * 0.3, -hh * 0.95, w * 0.8 - wv, -hh * 0.55, w, 0], '#100818');
    poly([-w * 0.45, 0, -w * 0.2, -hh * 0.8, w * 0.25, -hh * 0.75, w * 0.45, 0], '#24143a');
    ctx.globalAlpha = 1; lightW(e.x, e.y - hh * 0.5, 30 + g * 30, '#a060e0', 0.35 * g);
  }
}
const SHADE = { d: ['#07040b', '#130b1c', '#21132e', '#331e45'], rim: '#5c3c7c', vio: '#b48ad8', eye: '#f4e2ff', eyeG: '#c890ff', gold: ['#e6c46c', '#a8843c'], gem: '#e070ff' };
function drawShadowForm(ctx, e) {
  const Q = SHADE, D = Q.d, st = e.state, g = e.form == null ? 1 : e.form, hov = Math.round(Math.sin(e.anim * 1.6) * 4) + (st === 'tired' ? 10 : 0);
  const dash = st === 'sdash', cast = e.cast || 0;
  ctx.globalAlpha = 0.35; spr(ctx, e.x, GROUND, 1); oval(0, 0, 40 * g, 5, '#000000'); ctx.globalAlpha = 1;
  spr(ctx, e.x, e.y + hov, e.face, { flash: e.flash > 0, s: g, rot: dash ? 0.25 : 0, px: 0, py: -60 });
  for (let i = 0; i < 5; i++) { const x = -18 + i * 9, w = Math.sin(T * 3 + i * 1.7) * 4; poly([x - 7, -44, x + 7, -44, x + 3 + w, -12 + (i % 2) * 6, x + w * 1.5, 2 + (i % 3) * 3, x - 4 + w, -8], i % 2 ? D[1] : D[2]); }
  const arm = (sx, sy, tx, ty, far) => {
    const k = ik(sx, sy, tx, ty, 34, 34, -1), c = far ? D[1] : D[2];
    line(sx, sy, k[0], k[1], c, 8); line(k[0], k[1], tx, ty, c, 6); line(sx, sy - 3, k[0], k[1] - 3, far ? D[2] : Q.rim);
    const fa0 = Math.atan2(ty - k[1], tx - k[0]);
    for (let f = -1; f <= 1; f++) { const fa = fa0 + f * 0.45; line(tx, ty, tx + Math.cos(fa) * 9, ty + Math.sin(fa) * 9, c, 2); dot(tx + Math.cos(fa) * 10, ty + Math.sin(fa) * 10, Q.vio); }
  };
  let fh = [-46, -50 + Math.sin(T * 2) * 4], nh = [46, -56 + Math.sin(T * 2 + 1) * 4];
  if (cast > 0) { fh = [lerp(fh[0], 26, cast), lerp(fh[1], -92, cast)]; nh = [lerp(nh[0], 40, cast), lerp(nh[1], -84, cast)]; }
  if (st === 'handsWind') { const u = e.slamK || 0; fh = [lerp(-36, -40, u), lerp(-150, -8, u)]; nh = [lerp(36, 44, u), lerp(-150, -8, u)]; }
  if (st === 'dashWind') { fh = [-56, -92]; nh = [-44, -80]; }
  if (dash) { fh = [54, -34]; nh = [48, -22]; }
  arm(-28, -100, fh[0], fh[1], true);
  poly([-30, -104, 30, -104, 36, -94, 26, -62, 22, -32, 12, -22, 0, -30, -12, -20, -24, -32, -28, -62, -38, -96], D[2]);
  poly([-30, -104, -8, -104, -12, -62, -6, -32, -12, -20, -24, -32, -28, -62, -38, -96], D[1]);
  line(-30, -104, 30, -104, Q.rim); line(30, -104, 36, -94, Q.rim); line(26, -62, 22, -32, D[3]);
  for (let i = 0; i < 4; i++) { const x = -20 + i * 12, w = Math.sin(T * 4 + i) * 2; poly([x - 4, -34 + (i % 2) * 4, x + w, -22 + (i % 2) * 6, x + 4, -32], D[2]); }
  disc(4, -80, 6, '#2a1040'); disc(4, -80, 4, '#7a40b0'); disc(4, -80, 2.5, Q.vio); dot(3, -81, Q.eye);
  poly([-40, -98, -32, -112, -18, -106, -22, -96], D[3]); line(-32, -112, -36, -118, D[3], 2);
  poly([18, -106, 32, -113, 42, -98, 30, -95], D[3]); line(32, -113, 36, -120, D[3], 2);
  const hx = 4, hy = -112, fl = st === 'dashWind' || st === 'orbWind' || st === 'pform';
  poly([hx - 10, hy + 6, hx - 11, hy - 10, hx - 5, hy - 18, hx + 7, hy - 18, hx + 12, hy - 10, hx + 11, hy + 6, hx + 2, hy + 10], D[2]);
  poly([hx - 10, hy + 6, hx - 11, hy - 10, hx - 5, hy - 18, hx - 2, hy - 18, hx - 3, hy + 9, hx + 2, hy + 10], D[1]);
  rect(hx, hy - 8, 4, 2, Q.eye); rect(hx + 6, hy - 8, 4, 2, Q.eye); if (fl) rect(hx - 1, hy - 9, 12, 1, Q.eyeG);
  rect(hx - 10, hy - 21, 22, 3, Q.gold[0]); rect(hx - 10, hy - 19, 22, 1, Q.gold[1]);
  for (let i = 0; i < 5; i++) { const px = hx - 9 + i * 5; poly([px - 2, hy - 21, px, hy - 28 - (i === 2 ? 3 : 0), px + 2, hy - 21], Q.gold[0]); }
  dot(hx + 1, hy - 20, Q.gem); dot(hx - 6, hy - 20, Q.gem); dot(hx + 8, hy - 20, Q.gem);
  arm(26, -100, nh[0], nh[1], false);
  if (cast > 0) { const ox = (fh[0] + nh[0]) / 2, oy = (fh[1] + nh[1]) / 2; disc(ox, oy, 2 + cast * 5, '#2a1040'); disc(ox, oy, 1 + cast * 3.5, Q.vio); }
  const Y = e.y + hov;
  lightW(e.x + e.face * (hx + 5) * g, Y + (hy - 7) * g, 18 + (fl ? 12 : 0), Q.eyeG, 0.7);
  lightW(e.x + e.face * 4 * g, Y - 80 * g, 30, '#a060e0', 0.4);
}

/* ---------- the final fight's gloom: the castle darkens around the knight while the shadow form lives ---------- */
const GLOOM = { cv: null, c: null };
function drawGloom(b) {
  const k = clamp(G.gloom || 0, 0, 1); if (k <= 0.01) return;
  if (!GLOOM.cv) { GLOOM.cv = mkCanvas(WB.w, WB.h); GLOOM.c = GLOOM.cv.getContext('2d'); }
  if (GLOOM.cv.width !== WB.w || GLOOM.cv.height !== WB.h) { GLOOM.cv.width = WB.w; GLOOM.cv.height = WB.h; }
  const d = GLOOM.c, h = G.hero;
  d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, WB.w, WB.h);
  d.fillStyle = 'rgba(8,3,16,' + (0.62 * k).toFixed(3) + ')'; d.fillRect(0, 0, WB.w, WB.h);
  d.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => { const g = d.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(x - r, y - r, r * 2, r * 2); };
  hole(h.x + VIEW.ox, h.y - 24 + VIEW.oy, 74, 0.8);
  for (let i = 0; i < LIGHTS.length; i += 5) hole(LIGHTS[i], LIGHTS[i + 1], LIGHTS[i + 2] * 1.3 + 6, Math.min(0.9, LIGHTS[i + 4] * 1.6));
  d.globalCompositeOperation = 'source-over';
  b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(GLOOM.cv, 0, 0);
}
