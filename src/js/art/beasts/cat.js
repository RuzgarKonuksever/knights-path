/* art/beasts/cat.js: Kitty: sitting, running, petted, and everything she can wear */

const CAT = { o: '#c47d3e', d: '#9a5a2a', l: '#dca066', w: '#e6dccb', wD: '#b9ae9a', nose: '#c4867a', eye: '#9cb35e', pupil: '#1d1a14', inner: '#d9a08a' };
/* a knight's helmet for a cat: points for her ears, a slit for her eyes, a red crest; her nose stays free. x: the middle of her head, y: its top, ey: the row of her eyes below that */
function catHelm(x, y, o) {
  o = o || NOOPT; const w = Math.round(Math.sin(T * 6) * 0.8), f = o.run != null ? 3 : 0, ey = y + (o.run != null ? 2 : 3);
  poly([x + 1.6, y, x + 0.6, y - 3, x - 3, y - 5, x - 7 - f, y - 4 + w, x - 9 - f, y + w, x - 5, y - 0.5, x - 3, y + 1], '#b8402c'); line(x, y - 3, x - 3, y - 4, '#dc6a4c'); line(x - 3, y - 4, x - 6 - f, y - 4 + w, '#dc6a4c'); line(x - 3, y - 1, x - 7 - f, y - 1 + w, '#7e2a20');
  poly([x - 4, y + 3, x - 4, y - 3, x - 1, y], '#8e979b'); poly([x + 1, y, x + 4, y - 3, x + 5, y + 3], '#a7aeb2'); rect(x - 2, y - 1, 5, 1, '#a7aeb2'); rect(x - 3, y, 7, 1, '#a7aeb2');
  rect(x - 4, y + 1, 9, ey - y - 1, '#a7aeb2'); rect(x - 1, y, 2, 1, '#eef1f2'); rect(x, y + 1, 1, 1, '#eef1f2'); rect(x - 4, ey - 1, 9, 1, '#cfd5d7');
  rect(x - 4, ey, 9, 1, '#1b2024'); for (const e of o.eyes || [1]) dot(x + e, ey, o.shut ? '#4a5a30' : '#b8d070'); rect(x - 4, ey + 1, o.eyes && o.eyes.length > 1 ? 9 : 4, 1, '#8e979b'); rect(x - 4, ey + 2, 4, 2, '#8e979b'); rect(x - 4, y + 1, 2, ey - y - 1, '#737b80'); rect(x - 4, ey + 1, 2, 3, '#737b80');
}
/* what she wears on her back: the tiny cape or the little wings. sx, sy: her neck */
function catBack(g, sx, sy, o, hy) {
  const run = o && o.run != null, fly = run && !o.still, up = o ? 0 : clamp((-14 - hy) * 2.5, 0, 7), R = o && o.back ? o.back : run ? [sx - 15, sy] : o ? [-7, -2] : [-9, -8], w = Math.sin(T * (fly ? 15 : 2.2)) * (fly ? 1.6 : 0.7), W = CAT_WEAR;
  if (g === 'cape') {
    const mx = (sx + R[0]) / 2, my = (sy + R[1]) / 2;
    const P = run ? [sx, sy - 3, sx + 2, sy + 1, mx + 2, my + 2, R[0] - 1, R[1] + 1.6 + w, R[0] - 8, R[1] - 0.5 + w * 2.2, R[0] - 7, R[1] - 4.6 + w * 1.4, R[0] - 1, R[1] - 4.4, mx, my - 3.6]
      : o ? [sx - 3, sy - 1, sx + 2, sy + 1, sx - 1, sy + 5, mx + 2.6, R[1] + 1.6, R[0] - 3, R[1] + 2.6, R[0] - 4 + w * 0.6, R[1] + 0.4, R[0] - 1, my - 1]
        : [sx, sy - 3, sx + 2, sy + 1, 2, -7 - up * 0.4, -3, -6 - up * 0.4, -8, -4, -13, -7 + w * 2, -10, -10 - w, -6, -12 - up * 0.7, -2, -13 - up, 2, -12.4 - up * 0.9];
    poly(P, W.red); const n = P.length; line(P[n - 2], P[n - 1], P[0], P[1], W.redL);
    if (run) { line(sx - 2, sy, R[0] - 5, R[1] - 1 + w * 1.6, W.redD); line(mx + 1, my + 1, R[0] - 6, R[1] + w * 2, W.redD); } else if (o) { line(sx - 2, sy + 2, R[0] - 1, R[1] + 1, W.redD); line(sx - 1, sy + 4, mx + 1, R[1] + 1, W.redD); line(R[0] - 3, R[1] + 2, mx + 2, R[1] + 1, W.redD); } else { line(1, -9 - up * 0.7, -9, -6, W.redD); line(-3, -7 - up * 0.4, -11, -6 + w, W.redD); }
    line(sx - 2, sy - 1, sx + 2, sy + 1, W.gold); dot(sx + 2, sy + 1, '#fff0b0');   // the golden collar
    return;
  }
  const beat = fly ? Math.sin(T * 13) * 0.55 : Math.sin(T * 1.9) * 0.08 + (Math.sin(T * 0.7) > 0.93 ? Math.sin(T * 24) * 0.2 : 0), a = (o ? (fly ? 0.75 : o.low ? 0.16 : run ? 0.62 : 1.02) : 1.2 + Math.sin(T * 40) * 0.05) + beat, x = (sx * 0.55 + R[0] * 0.45), y = o ? sy * 0.6 + R[1] * 0.4 - (run ? 2.5 : o.low ? 1 : 0) : -10 - up * 0.9;
  for (const far of [1, 0]) {   // the far wing first
    const q = a + (far ? 0.2 : 0), L = far ? 10.5 : 12.5, X = x + (far ? (run ? 2 : 0.6) : 0), C = far ? W.far : W.near;
    for (let i = 4; i >= 0; i--) { const b = q - i * 0.27, l = L * [1, 1.02, 0.9, 0.74, 0.52][i], ex = X - Math.cos(b) * l, ey = y - Math.sin(b) * l; line(X, y, ex, ey, C[i & 1], i ? 2 : 3); dot(ex, ey, C[2]); if (!far && i < 4) line(X - Math.cos(b - 0.13) * 4, y - Math.sin(b - 0.13) * 4, X - Math.cos(b - 0.13) * l * 0.92, y - Math.sin(b - 0.13) * l * 0.92, C[3]); }
  }
}
const CAT_WEAR = { red: '#a8322c', redL: '#d05a4a', redD: '#6f1f1c', gold: '#e0b44c', near: ['#ffffff', '#eaf2fa', '#ffffff', '#a8c0d4'], far: ['#c4d6e6', '#b4c8dc', '#d6e4f0', '#94acc4'] };
/* Kitty's shop gear, drawn around a neck point (nx, ny) and the top of her head (hx, hy) */
const GEAR = { collar: ['#9a3a32', '#6e2620', '#d9b45a'], ribbon: ['#9c6fbe', '#71489a', '#c9a8e0'], scarf: ['#5e7f8c', '#46606b', '#ddd2b6'], crown: ['#e0bc5c', '#a5843a', '#a33a4c', '#f6e2a0'] };
/* o: how she stands { run: she gallops (still: she only walks), back: [x, y] of her rump, low: she lies, eyes: [x, x] from the middle of her head, shut }; without it she arches her back (the cats before a 1v1) */
function catGear(g, nx, ny, hx, hy, o) {
  if (g === 'vip' || g === 'admin') { clubCat(g, nx, ny, hx, hy, o); return; }
  if (g === 'helmet') { catHelm(hx, hy, o); return; }
  if (g === 'cape' || g === 'wings') { catBack(g, nx, ny, o, hy); return; }
  const C = GEAR[g]; if (!C) return;
  if (g === 'collar') { rect(nx - 2, ny, 5, 1, C[0]); dot(nx - 2, ny, C[1]); dot(nx + 1, ny + 1, C[2]); }
  else if (g === 'ribbon') { rect(nx - 2, ny, 6, 1, C[1]); rect(nx - 1, ny - 1, 2, 3, C[0]); rect(nx + 2, ny - 1, 2, 3, C[0]); dot(nx - 1, ny - 1, C[2]); dot(nx + 2, ny - 1, C[2]); dot(nx + 1, ny, C[1]); dot(nx, ny + 2, C[1]); dot(nx + 3, ny + 2, C[1]); }
  else if (g === 'scarf') { rect(nx - 2, ny - 1, 6, 2, C[0]); dot(nx - 1, ny - 1, C[2]); dot(nx + 2, ny, C[2]); rect(nx - 2, ny + 1, 2, 3, C[0]); dot(nx - 2, ny + 2, C[2]); dot(nx - 2, ny + 4, C[1]); dot(nx - 1, ny + 4, C[1]); }
  else { rect(hx - 2, hy - 1, 5, 2, C[0]); rect(hx - 2, hy, 5, 1, C[1]); dot(hx - 2, hy - 2, C[3]); dot(hx, hy - 2, C[0]); dot(hx + 2, hy - 2, C[0]); dot(hx, hy - 1, C[2]); }
}
/* k: { x, y, face, state: 'sit' | 'run' | 'return' | 'alert' | 'pet', anim, t, s: scale, gear: what it wears (default: your Kitty's), fur: another cat's colours (default: Kitty's) } */
function drawCat(ctx, k) {
  const gear = k.gear != null ? k.gear : save.look.kitty, Q = k.fur || catFur(gear), st = k.state, ground = k.groundY != null ? k.groundY : k.y;
  let ax = 2, ay = -10, bx = 3, by = -18;
  shadowAt(ctx, k.x, 8 * (k.s || 1), ground);
  spr(ctx, k.x, k.y, k.face, k.s ? { s: k.s } : null);
  if (st === 'run' || st === 'return') {
    const ph = k.anim * 16, a = Math.sin(ph), b = Math.cos(ph), up = Math.round(Math.abs(a));
    line(6, -6, 6 + a * 3, 0, Q.d, 2); line(-6, -6, -6 - a * 3, 0, Q.d, 2);
    line(-8, -9 - up, -12, -13 + b, Q.o, 2); line(-12, -13 + b, -11, -16 + b, Q.o, 2); dot(-11, -17 + b, Q.d);
    oval(0, -8 - up, 9, 3.6, Q.o); line(-4, -5 - up, 5, -5 - up, Q.w); line(-6, -11 - up, 4, -11 - up, Q.l);
    for (const sx of [-5, -2, 1]) line(sx, -11 - up, sx + 1, -9 - up, Q.d);
    disc(9, -11 - up, 3.5, Q.o); poly([7, -13 - up, 8, -17 - up, 10, -14 - up], Q.o); poly([10, -14 - up, 12, -17 - up, 12, -12 - up], Q.o);
    dot(8, -15 - up, Q.inner); dot(11, -15 - up, Q.inner); dot(8, -13 - up, Q.d);
    rect(11, -11 - up, 2, 2, Q.w); dot(13, -11 - up, Q.nose); dot(10, -12 - up, Q.eye); ax = 7; ay = -9 - up; bx = 9; by = -14 - up;
    line(7, -6, 7 - a * 3, 0, Q.o, 2); line(-4, -6, -4 + a * 3, 0, Q.o, 2);
    dot(7 - a * 3, 0, Q.w); dot(-4 + a * 3, 0, Q.w);
  } else {
    const happy = st === 'pet', tw = Math.round(Math.sin(k.anim * (happy ? 7 : 2.5)) * 1.2), hd = happy ? 1 : st === 'alert' ? -1 : 0;
    line(-6, -1, -11, -1, Q.o, 2); line(-11, -1, -12, -4 + tw, Q.o, 2); dot(-12, -5 + tw, Q.d);
    poly([-6, 0, 3, 0, 4, -6, 2, -11, -2, -12, -6, -8, -7, -3], Q.o);
    oval(-3, -3, 4, 3, Q.o); line(-5, -4, -3, -2, Q.d); line(-5, -9, -3, -8, Q.d); line(-6, -6, -4, -6, Q.d);
    line(-4, -11, 1, -11, Q.l);
    poly([1, -1, 3, -1, 4, -8, 2, -9], Q.w);
    rect(1, -5, 2, 5, Q.o); rect(1, -1, 2, 1, Q.w); rect(3, -4, 1, 4, Q.d); dot(3, -1, Q.w);
    const y0 = -14 + hd; ay = y0 + 4; by = y0 - 4;
    disc(3, y0, 4, Q.o); poly([-1, y0 - 2, 0, y0 - 7, 3, y0 - 3], Q.o); poly([4, y0 - 3, 7, y0 - 7, 7, y0 - 1], Q.o);
    dot(1, y0 - 4, Q.inner); dot(6, y0 - 4, Q.inner); dot(2, y0 - 4, Q.d); dot(4, y0 - 4, Q.d); line(0, y0 - 1, 1, y0, Q.l);
    rect(3, y0 + 1, 4, 2, Q.w); dot(6, y0 + 1, Q.nose);
    if (happy) { dot(1, y0, Q.pupil); dot(2, y0 - 1, Q.pupil); dot(3, y0, Q.pupil); dot(4, y0, Q.pupil); dot(5, y0 - 1, Q.pupil); dot(6, y0, Q.pupil); dot(1, y0 + 2, Q.inner); }
    else { rect(1, y0 - 1, 1, 2, Q.eye); dot(1, y0, Q.pupil); rect(5, y0 - 1, 1, 2, Q.eye); dot(5, y0, Q.pupil); }
    line(7, y0 + 1, 10, y0, Q.wD); line(7, y0 + 2, 10, y0 + 2, Q.wD);
  }
  if (gear !== 'none') { const run = st === 'run' || st === 'return'; catGear(gear, ax, ay, bx, by, run ? { run: k.anim } : { eyes: [-2, 2], shut: st === 'pet' }); }
  if (st === 'alert') {
    spr(ctx, k.x, ground - 30, 1);
    rect(-4, -6, 9, 10, '#3a2a1e'); rect(-3, -5, 7, 8, '#ece3cc'); rect(0, -4, 1, 4, '#8a2f28'); dot(0, 1, '#8a2f28'); dot(0, 4, '#3a2a1e'); dot(-1, 4, '#3a2a1e'); dot(0, 5, '#3a2a1e');
  }
}
