/* ui/clouds.js: the clouds between two screens */

/* ---------- cloud transition ---------- */
const CLOUD_BLOBS = [[0, 0, 16], [18, -9, 20], [38, -4, 17], [54, 3, 12], [-14, 4, 11], [24, 6, 16]];
function cloudShape(c, x, y, s, col, shade) {
  c.fillStyle = shade; c.beginPath();
  for (const b of CLOUD_BLOBS) { c.moveTo(x + (b[0] + b[2]) * s, y + (b[1] + 5) * s); c.arc(x + b[0] * s, y + (b[1] + 5) * s, b[2] * s, 0, Math.PI * 2); }
  c.fill();
  c.fillStyle = col; c.beginPath();
  for (const b of CLOUD_BLOBS) { c.moveTo(x + (b[0] + b[2]) * s, y + b[1] * s); c.arc(x + b[0] * s, y + b[1] * s, b[2] * s, 0, Math.PI * 2); }
  c.fill();
}
const Trans = { active: false, t: 0, clouds: [] };
function cloudTransition(mid, opts) {
  if (Trans.active && Trans.blocking) return; opts = opts || {};
  Object.assign(Trans, { active: true, blocking: true, t: 0, mid, midDone: false, outSnd: false,
    A: opts.quick ? 0.36 : 0.5, hold: opts.quick ? 0.22 : 0.55, out: opts.quick ? 0.7 : 0.95 });
  const cl = [], W = window.innerWidth / SCALE;   // (VW is the narrower view of the world while a fight is being worked out)
  for (let r = 0; r < 6; r++) for (let x = -50 + (r % 2) * 46; x < W + 90; x += 92) {
    const tx = x + rand(-12, 12), ty = r * 68 - 14 + rand(-8, 8), fromLeft = tx < W / 2;
    cl.push({ tx, ty, sx: fromLeft ? tx - W * 0.85 - rand(0, 140) : tx + W * 0.85 + rand(0, 140), sy: ty + rand(-30, 30), s: rand(1.9, 2.6), d: rand(0, 0.12), ox: fromLeft ? -1 : 1, oy: ty < H / 2 ? -1 : 1 });
  }
  Trans.clouds = cl.sort((a, b) => a.s - b.s);
  fxCv.style.pointerEvents = 'auto'; sfx('clouds', false);
}
function renderFx(dt) {
  fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, fxCv.width, fxCv.height);
  if (!Trans.active) return;
  fc.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0);
  const Tr = Trans; Tr.t += dt; const t = Tr.t, A = Tr.A, B = A + Tr.hold, C = B + Tr.out;
  if (t >= A && !Tr.midDone) { Tr.midDone = true; try { if (Tr.mid) Tr.mid(); } catch (err) { console.error(err); } }
  if (t >= B && !Tr.outSnd) { Tr.outSnd = true; sfx('clouds', true); }
  if (t > B + 0.12 && Tr.blocking) { fxCv.style.pointerEvents = 'none'; Tr.blocking = false; }   // taps work again as soon as the clouds part
  const cover = t < A ? easeOut(t / A) : t < B ? 1 : 1 - clamp((t - B) / (Tr.out * 0.45), 0, 1);
  if (cover > 0) {
    const g = fc.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(214,210,198,' + cover.toFixed(3) + ')'); g.addColorStop(1, 'rgba(196,186,166,' + cover.toFixed(3) + ')');
    fc.fillStyle = g; fc.fillRect(0, 0, VW, H);
  }
  for (const k of Tr.clouds) {
    let x, y, a = 1;
    if (t < A) { const e = easeOut(clamp((t - k.d) / (A - k.d), 0, 1)); x = lerp(k.sx, k.tx, e); y = lerp(k.sy, k.ty, e); }
    else if (t < B) { x = k.tx + Math.sin(t * 1.5 + k.tx) * 4; y = k.ty + Math.cos(t * 1.2 + k.ty) * 3; }
    else { const e = easeInOut(clamp((t - B - k.d) / (Tr.out - 0.15), 0, 1)); x = k.tx + k.ox * e * VW * 0.8; y = k.ty + k.oy * e * 80; a = 1 - e * 0.5; }
    if (a <= 0.02) continue;
    fc.globalAlpha = a; cloudShape(fc, x - 24 * k.s, y, k.s, '#e4ded0', '#c2b9a6');
  }
  fc.globalAlpha = 1;
  if (t > C) {
    Tr.active = false; fxCv.style.pointerEvents = 'none'; fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, fxCv.width, fxCv.height);
  }
}
