/* art/bosses/necromancer.js: the picture of the Necromancer, his fire bowls and the skeletons that rise */

/* ---------- the Necromancer: a hooded skull in dark robes, green eyes, a horned-skull staff with a green flame;
   his four iron braziers (the torches he jumps between) and the skeletons he pulls out of the floor ---------- */
const NECRO = { robe: ['#4e4560', '#3a3148', '#282233', '#1a1520'], trim: ['#6ca85c', '#456e3e'], bone: ['#e8e1cd', '#bbb29b', '#878070'], eye: '#d0ffa0', glow: '#8cff76', staff: ['#705c3e', '#4e402c', '#30271a'], fl: ['#f4ffe0', '#b6ff88', '#5cd866', '#2e8040'] };
const N_TORCH = [110, 340, 620, 850];
function drawBraziers(ctx, e) {
  for (let i = 0; i < N_TORCH.length; i++) {
    const x = N_TORCH[i], lit = !e.lit || e.lit[i];
    spr(ctx, x, GROUND, 1);
    line(-6, 0, -2, -17, '#2c2a30', 2); line(6, 0, 2, -17, '#2c2a30', 2); line(0, 0, 0, -17, '#3a3840');
    poly([-9, -22, 9, -22, 6, -16, -6, -16], '#3e3b44'); rect(-9, -23, 18, 2, '#56525c'); dot(-6, -20, '#6a6670'); dot(5, -19, '#2c2a30');
    if (!lit) { rect(-6, -24, 12, 1, '#2a2622'); continue; }
    const f = Math.sin(T * 13 + i * 2) * 1.5, f2 = Math.sin(T * 9 + i);
    poly([-7, -23, -4, -31 - f, -1, -27, 1, -38 - f2 * 2, 3, -28, 5, -33 + f, 7, -23], NECRO.fl[3]);
    poly([-5, -23, -2, -30 - f, 1, -34 - f2 * 2, 3, -29, 5, -23], NECRO.fl[2]);
    poly([-3, -23, 0, -29 - f2, 3, -23], NECRO.fl[1]); dot(0, -25, NECRO.fl[0]);
    lightW(x, GROUND - 30, 44 + f * 2, '#6cff7a', 0.42);
  }
}
function drawRisers(ctx) {   // skeletons climbing out of the floor (hidden from the normal draw until they stand)
  for (const m of G.enemies) {
    if (m.state !== 'rise' || !m.hidden || m.gone) continue;
    const k = easeOut(clamp(m.rise || 0, 0, 1)), y0 = m.y;
    ctx.save(); ctx.beginPath(); ctx.rect(m.x - 40, GROUND - 90, 80, 90); ctx.clip();
    m.y = GROUND + Math.round((1 - k) * 46); m.hidden = false;
    try { drawSkeleton(ctx, m); } finally { m.hidden = true; m.y = y0; ctx.restore(); }
    spr(ctx, m.x, GROUND, 1); line(-10, -1, 10, -1, NECRO.fl[2]); line(-6, 0, -12, 1, NECRO.fl[3]); line(5, 0, 11, 1, NECRO.fl[3]); dot(-4, -2, NECRO.fl[1]); dot(5, -2, NECRO.fl[1]);
    lightW(m.x, GROUND - 6, 26, '#6cff7a', 0.45);
  }
}
function drawNecro(ctx, e) {
  if (ctx !== DIS.c) { drawBraziers(ctx, e); drawRisers(ctx); }
  const a = clamp(e.alpha == null ? 1 : e.alpha, 0, 1); if (a <= 0.02) return;
  const Q = NECRO, R = Q.robe, rise = e.rise == null ? 1 : e.rise, st = e.state, cast = st === 'cast', plant = st === 'summon' || st === 'spikeWind', gk = e.glowK || 0;
  shadowAt(ctx, e.x, 10);
  let oy = 0;
  if (rise < 1) { ctx.save(); ctx.beginPath(); ctx.rect(e.x - 60, GROUND - 140, 120, 140); ctx.clip(); oy = Math.round((1 - easeOut(rise)) * 70); }
  ctx.globalAlpha = a;
  const hov = Math.round(-5 + Math.sin(e.anim * 2) * 2) + oy;
  spr(ctx, e.x, e.y + hov, e.face, { flash: e.flash > 0 });
  const w = Math.sin(T * 4 + e.x) * 1.5;
  { const tx = plant ? -9 : -7, ty = plant ? -58 : -30; line(-4, -42, tx, ty, R[2], 3); dot(tx, ty, Q.bone[1]); dot(tx - 1, ty - 1, Q.bone[2]); }
  poly([-6, -46, 6, -46, 9, -26, 12, -4, 8 + w, 1, 4, -3, 0, 2, -4, -3, -8 - w, 1, -12, -4, -9, -26], R[1]);
  poly([-6, -46, -2, -46, -3, -4, -8 - w, 1, -12, -4, -9, -26], R[2]);
  line(3, -44, 7, -8, R[0]); line(-1, -40, 1, -10, R[3]);
  for (let i = 0; i < 6; i++) dot(-10 + i * 4, -5 + (i % 2), Q.trim[i % 2]);
  rect(-7, -29, 14, 2, R[3]); dot(1, -29, Q.trim[0]); rect(3, -27, 2, 3, Q.bone[1]); dot(3, -27, Q.bone[2]);
  poly([-8, -44, -7, -54, -2, -60, 5, -59, 9, -53, 9, -45, 4, -42, -4, -42], R[1]);
  poly([-8, -44, -7, -54, -2, -60, -1, -59, -3, -42, -4, -42], R[2]);
  poly([1, -56, 7, -55, 8, -46, 2, -45], R[3]);
  rect(2, -54, 5, 7, Q.bone[1]); rect(2, -54, 2, 7, Q.bone[2]); rect(3, -55, 3, 1, Q.bone[0]);
  if (Math.sin(T * 1.3 + e.x) < 0.985) { dot(4, -52, Q.eye); dot(6, -52, Q.eye); }
  dot(5, -50, R[3]); dot(4, -47, Q.bone[0]); dot(6, -47, Q.bone[0]); line(3, -48, 6, -48, R[3]);
  let hx = 8, hy = -30, tx = 10, ty = -68;
  if (cast) { const k = easeOut(clamp(gk, 0, 1)); hx = lerp(8, 12, k); hy = lerp(-30, -40, k); tx = lerp(10, 22, k); ty = lerp(-68, -74, k); }
  else if (plant) { hx = 9; hy = -38; tx = 9; ty = -74; }
  line2(hx + (hx - tx) * 0.55, hy + (hy - ty) * 0.55, tx, ty, Q.staff[0], Q.staff[2]);
  rect(tx - 3, ty - 4, 7, 5, Q.bone[0]); rect(tx - 3, ty - 4, 2, 5, Q.bone[1]); dot(tx, ty - 3, R[3]); dot(tx + 2, ty - 3, R[3]); dot(tx + 1, ty, Q.bone[2]);
  line(tx - 3, ty - 3, tx - 6, ty - 8, Q.bone[1]); line(tx + 3, ty - 3, tx + 6, ty - 8, Q.bone[0]);
  const f = Math.sin(T * 14) * 1.5, fs = 1 + gk * 0.8;
  poly([tx - 3 * fs, ty - 4, tx - 1, ty - 9 * fs - f, tx + 1, ty - 13 * fs + f, tx + 3 * fs, ty - 4], Q.fl[2]);
  poly([tx - 1.5 * fs, ty - 4, tx, ty - 10 * fs - f, tx + 1.5 * fs, ty - 4], Q.fl[1]); dot(tx, ty - 5, Q.fl[0]);
  line(3, -42, hx, hy, R[0], 3); dot(hx, hy, Q.bone[0]); dot(hx + 1, hy + 1, Q.bone[1]);
  ctx.globalAlpha = 1;
  if (rise < 1) ctx.restore();
  const Y = e.y + hov;
  lightW(e.x + e.face * 5, Y - 52, 9, Q.glow, 0.6 * a);
  lightW(e.x + e.face * tx, Y + ty - 8, 26 + gk * 18, Q.glow, (0.45 + gk * 0.35) * a);
  lightW(e.x, Y - 28, 24, '#5aff6a', 0.12 * a);
}
