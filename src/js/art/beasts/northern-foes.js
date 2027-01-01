/* art/beasts/northern-foes.js: the foes of the later lands: ice bat, ghost, leech, fire imp, skeleton, dark orb */

/* ---------- the Northern Journey foes: ice bat, ghost, giant leech, fire imp, skeleton warrior, the cultists' dark orb ---------- */
const BAT = { fur: '#4e5a68', furD: '#36404c', wing: '#8fb0c6', wingD: '#5e7c92', strut: '#3a4a5a', eye: '#c4f2ff', fang: '#f2f6f8' };
function batWing(fl, far, dive, Q) {
  const col = far ? Q.wingD : Q.wing, o = far ? 2 : 0;
  if (dive) { poly([1 + o, -2, -8 + o, -3, -6 + o, 0, 1 + o, 1], col); line(1 + o, -2, -8 + o, -3, Q.strut); return; }
  const mY = -3 - fl * 5, tY = -2 - fl * 8;
  poly([o, -1, -4 + o, mY, -9 + o, tY, -7.5 + o, 0.5 - fl * 5, -5 + o, -0.5 - fl * 3, -3 + o, 1.5 - fl * 2, o, 1], col);
  line(o, -1, -4 + o, mY, Q.strut); line(-4 + o, mY, -9 + o, tY, Q.strut);
}
function drawBat(ctx, e) {
  const Q = BAT, dive = e.state === 'dive', fl = Math.sin(e.flap || 0), tilt = dive ? clamp(Math.atan2(e.vy, Math.abs(e.vx) + 1) * 0.6, -0.4, 0.7) : Math.sin(e.anim * 2) * 0.06;
  spr(ctx, e.x, e.y - 6, e.face, { flash: e.flash > 0, rot: tilt });
  batWing(-fl * 0.9, true, dive, Q);
  oval(0, 0, 3.5, 2.8, Q.fur); line(-2, 2, 2, 2, Q.furD); disc(3.5, -2, 2.4, Q.fur);
  poly([2.5, -4, 3, -7, 4, -4], Q.fur); poly([4, -4, 5.2, -6.5, 5.5, -3.5], Q.furD);
  dot(5, -2.5, Q.eye); dot(5.5, -0.5, Q.fang); dot(-1, 3, Q.furD); dot(1, 3, Q.furD);
  batWing(fl, false, dive, Q);
  lightW(e.x + e.face * 5, e.y - 9, 5, '#9fe6ff', 0.5);
}
const GHOST = { a: '#d6e2d8', b: '#aebfb4', c: '#82968c', eye: '#1c2422', glow: '#bfe6d2' };
function drawGhost(ctx, e) {
  const Q = GHOST, a = clamp(e.alpha == null ? 1 : e.alpha, 0, 1); if (a <= 0.02) return;
  const rush = e.state === 'rush' || e.state === 'wind', w = Math.sin(T * 6 + e.x * 0.05);
  ctx.globalAlpha = a * (0.8 + 0.1 * Math.sin(T * 9 + e.anim));
  spr(ctx, e.x, e.y, e.face, { flash: e.flash > 0, rot: e.state === 'rush' ? 0.22 : 0, px: 0, py: -12 });
  poly([-6, -18, -4, -24, 1, -27, 6, -24, 8, -17, 8, -9, 6, -3, 3 + w, 0, 0, -3, -3 - w, 1, -7, -2, -11 - w * 2, 2, -9, -8], Q.b);
  poly([-6, -18, -4, -24, 1, -27, 3, -25, 1, -16, -3, -6, -7, -2, -11 - w * 2, 2, -9, -8], Q.c);
  poly([0, -25, 5, -24, 7, -18, 6, -12, 2, -14], Q.a);
  rect(2, -21, 2, 3, Q.eye); rect(5, -21, 2, 3, Q.eye); rect(3, -15, 3, 2 + (rush ? 1 : 0), Q.eye);
  if (rush) { line(6, -14, 12, -13, Q.b, 2); line(12, -13, 14, -11, Q.a); } else line(5, -12, 9, -8 + w, Q.b, 2);
  ctx.globalAlpha = 1;
  lightW(e.x, e.y - 14, 26, Q.glow, 0.22 * a);
}
const LEECH = { top: '#6e6844', body: '#4e4a2e', ring: '#34301c', belly: '#8a7a50', stripe: '#a8743a', mouth: '#3a1a18', lip: '#7a4a3a', teeth: '#e0d4b8' };
function drawLeech(ctx, e) {   // a long segmented worm that humps along like an inchworm, coils, then lunges
  const Q = LEECH, coil = e.state === 'crouch', air = !e.onGround, crawl = !coil && !air && Math.abs(e.vx) > 5, wave = Math.sin(e.anim * 6);
  shadowAt(ctx, e.x, 15);
  spr(ctx, e.x, e.y, e.face, { flash: e.flash > 0 });
  const len = coil ? 22 : air ? 38 : 32 + (crawl ? wave * 4 : 0), hump = coil ? 7 : air ? 0 : crawl ? 3 + wave * 3 : 1, x0 = Math.round(-len / 2), x1 = Math.round(len / 2);
  for (let x = x0; x <= x1; x++) {
    const u = (x - x0) / (x1 - x0 || 1), th = Math.max(1, Math.round(2.2 + 2.4 * Math.sin(Math.PI * (0.08 + 0.84 * u)) + (coil ? 1 : 0))), yc = Math.round(-th - 1 - hump * Math.sin(Math.PI * u));
    rect(x, yc - th, 1, th * 2, (x - x0) % 4 === 0 && u > 0.08 && u < 0.92 ? Q.ring : Q.body);
    dot(x, yc - th, Q.top); if (th > 2) dot(x, yc - th + 1, (x - x0) % 4 === 0 ? Q.body : Q.top);
    dot(x, yc + th - 1, Q.belly);
    if ((x - x0) % 8 === 2 && u < 0.85) dot(x, yc - 1, Q.stripe);
  }
  const th1 = Math.round(2.2 + 2.4 * Math.sin(Math.PI * 0.92)), hy = -th1 - 1;   // the sucker mouth at the front
  if (coil || air) { rect(x1, hy - 3, 2, 6, Q.lip); rect(x1 + 1, hy - 2, 1, 4, Q.mouth); dot(x1 + 1, hy - 3, Q.teeth); dot(x1 + 1, hy + 2, Q.teeth); }
  else { rect(x1, hy - 2, 1, 4, Q.lip); dot(x1 + 1, hy - 1, Q.mouth); dot(x1 + 1, hy, Q.mouth); }
}
const IMP = { sk: ['#a8523a', '#8a3a2a', '#6a2a20'], wing: ['#4a2420', '#36181a'], horn: '#d8c8a8', eye: '#ffd060', claw: '#2a1a14' };
function drawImp(ctx, e) {
  const Q = IMP, fl = Math.sin(e.flap || 0), cast = e.state === 'draw', bob = Math.round(Math.sin(e.anim * 5)), tw = Math.sin(T * 5 + e.x) * 2;
  spr(ctx, e.x, e.y - 4 + bob, e.face, { flash: e.flash > 0 });
  const wing = (far) => { const up = fl * (far ? 0.8 : 1), tY = -14 - up * 7, col = far ? Q.wing[1] : Q.wing[0], o = far ? 2 : 0;
    poly([-1 + o, -12, -6 + o, tY - 2, -12 + o, tY, -10 + o, tY + 4, -8 + o, -10 - up * 2, -5 + o, -7, -1 + o, -8], col); line(-1 + o, -12, -12 + o, tY, Q.wing[1]); };
  wing(true);
  line(-3, -4, -8, -2 + tw, Q.sk[2]); poly([-8, -4 + tw, -11, -2 + tw, -8, 0 + tw], Q.sk[2]);
  oval(0, -7, 4, 5, Q.sk[1]); oval(1, -8, 3, 3.5, Q.sk[0]);
  line(-1, -3, -2, 0, Q.sk[2]); line(1, -3, 2, 0, Q.sk[2]);
  disc(2, -14, 3.5, Q.sk[1]); disc(2.5, -14.5, 2.5, Q.sk[0]);
  line(0, -17, -2, -20, Q.horn); line(4, -17, 5, -20, Q.horn);
  dot(4, -15, Q.eye); dot(2, -15, Q.eye); rect(3, -12, 2, 1, Q.claw);
  wing(false);
  const ax = cast ? 7 : 5, ay = cast ? -14 : -7;
  line(2, -9, ax, ay, Q.sk[1]);
  if (cast) { const k = clamp(1 - e.t / 0.6, 0, 1); disc(ax + 1, ay - 2, 1.5 + k * 1.5, '#e8863a'); dot(ax + 1, ay - 2, '#fff0c0'); lightW(e.x + e.face * (ax + 1), e.y - 6 + bob + ay, 16, '#ff9a4a', 0.5); }
  lightW(e.x + e.face * 3, e.y - 19 + bob, 6, '#ffb040', 0.4);
}
const BONE = { b: '#d8d0bc', bD: '#aaa18c', bDD: '#7c7464', eye: '#e8903a', shield: ['#6a5238', '#4e3c28', '#8a8478'], rag: '#4a4038' };
function drawSkeleton(ctx, e) {
  const Q = BONE, P = humanPose(e), swing = e.state === 'windup' || e.state === 'swing';
  P.wpn = swing ? P.arm : P.arm - 1.7;
  shadowAt(ctx, e.x, 9);
  spr(ctx, e.x, e.y, e.face, { flash: P.flash, px: 0, py: -6 });
  const hipY = -20 + Math.round((P.crouch || 0) * 5) + (P.bob || 0), shY = hipY - 14, ln = Math.round(P.lean || 0), ft = P.feet;
  const leg = (hx, fx, fy, far) => { const k = ik(hx, hipY, fx, fy - 2, 10, 8.6, 1), col = far ? Q.bD : Q.b; line(hx, hipY, k[0], k[1], col); line(k[0], k[1], k[2], k[3], col); dot(k[0], k[1], Q.bDD); rect(Math.round(k[2]) - 1, Math.round(k[3]) + 1, 4, 1, col); };
  const arm = (sx, sy, hx, hy, far) => { const k = ik(sx, sy, hx, hy, 6, 6.5, -1), col = far ? Q.bD : Q.b; line(sx, sy, k[0], k[1], col); line(k[0], k[1], k[2], k[3], col); };
  const bhx = -3 + ln * 0.5, bhy = shY + 12; arm(-2 + ln, shY + 2, bhx, bhy, true);
  disc(bhx - 1, bhy - 3, 5, Q.shield[1]); disc(bhx - 1.5, bhy - 3.5, 4, Q.shield[0]); dot(bhx - 1, bhy - 3, Q.shield[2]); line(bhx + 1, bhy - 7, bhx - 3, bhy + 1, Q.shield[1]);
  leg(-1.5, ft[2], ft[3], true); leg(1.5, ft[0], ft[1], false);
  rect(-3, hipY - 1, 6, 2, Q.bD); line(ln * 0.5, hipY - 1, ln, shY, Q.bD);
  for (let i = 0; i < 4; i++) { const y = shY + 2 + i * 2.5; line(-3 + ln, y, 3 + ln, y + 0.5, i % 2 ? Q.bD : Q.b); }
  rect(-4 + ln, shY, 8, 1, Q.b); rect(-2, hipY + 1, 5, 3, Q.rag);
  const hx = ln, hy = shY;
  rect(hx - 3, hy - 9, 7, 7, Q.b); rect(hx - 3, hy - 9, 2, 7, Q.bD); rect(hx + 1, hy - 3, 3, 2, Q.b);
  rect(hx + 1, hy - 7, 2, 2, '#1a1612'); dot(hx + 2, hy - 6, Q.eye); dot(hx - 1, hy - 7, '#1a1612'); dot(hx + 3, hy - 4, '#1a1612'); line(hx + 1, hy - 2, hx + 3, hy - 2, Q.bDD);
  const a = P.arm == null ? 0.8 : P.arm, shx = 1 + ln, shy = shY + 2, hx2 = shx + Math.cos(a) * 10.2, hy2 = shy + Math.sin(a) * 10.2;
  swordDraw(hx2, hy2, P.wpn, BONE_SWORD, false);
  arm(shx, shy, hx2, hy2, false);
  lightW(e.x + e.face * (hx + 2), e.y + hy - 6, 5, '#f0a050', 0.5);
}
function drawOrb(b, p) {
  const r = (p.r || 4.5) * (1 + Math.sin(T * 30 + p.x) * 0.12);
  spr(b, p.x, p.y, 1);
  disc(0, 0, r + 1.5, '#1e1028'); disc(0, 0, r, '#5a2e78'); disc(-0.5, -0.5, r * 0.6, '#9a64c4'); disc(-1, -1, r * 0.28, '#f0dcff');
  lightW(p.x, p.y, 26, '#a060e0', 0.4);
}
