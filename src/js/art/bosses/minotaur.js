/* art/bosses/minotaur.js: the picture of the Minotaur */

/* ---------- the Minotaur: a bull's head with great horns and a nose ring, a hooved giant with a double-bladed axe ---------- */
const MINO = { fur: ['#9c6c4e', '#7c5038', '#5e3c2a', '#432a1d'], chest: ['#b68c6a', '#9a7254'], horn: ['#f0e7ce', '#cabb9b', '#928266'], hoof: '#2a201a', muz: ['#7e6252', '#58443a'], eye: '#ff7646', ring: '#dcb85e',
  loin: ['#702f26', '#52241c'], belt: '#3a2a1e', axe: ['#dce0e4', '#a4aab0', '#686e74'], haft: ['#80603e', '#58422c'] };
function drawMinotaur(ctx, e) {
  const Q = MINO, F = Q.fur, st = e.state, walk = Math.abs(e.vx) > 5 && e.onGround, run = Math.abs(e.vx) > 200, ph = e.anim * (run ? 15 : 7), low = e.lower || 0, roar = st === 'roar' || st === 'rage';
  shadowAt(ctx, e.x, 28);
  spr(ctx, e.x, e.y, e.face, { flash: e.flash > 0 });
  const bob = walk ? Math.round(Math.abs(Math.sin(ph)) * 2) : 0, lean = Math.round(low * 8), cr = e.crouch ? 4 : 0;
  const hipY = -34 + bob + cr + Math.round(low * 3), shY = -66 + bob + cr + Math.round(low * 9);
  let fn = [8, 0], ff = [-8, 0];
  if (!e.onGround) { fn = [10, -8]; ff = [-7, -5]; }
  else if (walk) { const A = run ? 13 : 8, L = run ? 8 : 5; fn = [5 + Math.sin(ph) * A, -Math.max(0, Math.cos(ph)) * L]; ff = [-5 - Math.sin(ph) * A, -Math.max(0, -Math.cos(ph)) * L]; }
  else if (st === 'scrape') { const u = (e.anim * 3) % 1; fn = [12 - u * 18, -Math.sin(u * Math.PI) * 3]; }
  const leg = (hx, f, far) => {
    const c0 = F[far ? 3 : 2], k = ik(hx, hipY, f[0] - 4, f[1] - 9, 15, 13, 1), fx = Math.round(f[0]), fy = Math.round(f[1]);
    line(hx, hipY, k[0], k[1], F[far ? 2 : 1], 10); line(k[0], k[1], k[2], k[3], c0, 8); line(k[2], k[3], f[0], f[1] - 3, c0, 5);
    rect(fx - 3, fy - 4, 7, 4, Q.hoof); dot(fx + 1, fy - 3, '#4a3a30'); dot(fx - 1, fy - 6, F[0]);
  };
  { const sx = -8 + lean, sy = shY + 8, sw = walk ? Math.sin(ph) * 6 : 0, tx = roar ? -14 : -9 - sw + lean * 0.5, ty = roar ? shY - 10 : hipY + 4, k = ik(sx, sy, tx, ty, 14, 13, -1);
    line(sx, sy, k[0], k[1], F[2], 8); line(k[0], k[1], tx, ty, F[2], 7); disc(tx, ty + 1, 4, F[3]); }
  leg(-6, ff, true); leg(6, fn, false);
  poly([-15 + lean, shY + 2, -6 + lean, shY - 4, 10 + lean, shY - 3, 18 + lean, shY + 6, 14, hipY - 6, 10, hipY + 2, -10, hipY + 2, -14, hipY - 8], F[1]);
  poly([-15 + lean, shY + 2, -6 + lean, shY - 4, -2 + lean, shY - 3, -4, hipY + 2, -10, hipY + 2, -14, hipY - 8], F[2]);
  oval(8 + lean, shY + 9, 8, 6, Q.chest[0]); oval(9 + lean, shY + 8, 5, 3, mix(Q.chest[0], '#e0c0a0', 0.3));
  line(6 + lean * 0.6, shY + 16, 6, hipY - 6, Q.chest[1]); for (let i = 0; i < 3; i++) line(2 + lean * 0.4, shY + 18 + i * 4, 11 + lean * 0.4, shY + 18 + i * 4, Q.chest[1]);
  for (let i = 0; i < 6; i++) dot(-10 + ((i * 7) % 18) + lean * 0.5, shY + 6 + ((i * 11) % 20), F[3]);
  rect(-12, hipY - 2, 25, 3, Q.belt); rect(3, hipY - 2, 3, 3, Q.ring);
  poly([-11, hipY + 1, 12, hipY + 1, 10, hipY + 12, 3, hipY + 9, -4, hipY + 13, -11, hipY + 9], Q.loin[0]); line(-2, hipY + 2, -4, hipY + 12, Q.loin[1]);
  const hx = 11 + lean, hy = shY - 4 + Math.round(low * 7);
  poly([-2 + lean, shY - 2, hx - 3, hy - 6, hx + 6, hy + 4, 10 + lean, shY + 6], F[1]);
  poly([hx - 6, hy + 2, hx - 6, hy - 8, hx, hy - 12, hx + 8, hy - 10, hx + 11, hy - 4, hx + 16, hy, hx + 17, hy + 6, hx + 12, hy + 9, hx + 2, hy + 8], F[1]);
  poly([hx - 6, hy + 2, hx - 6, hy - 8, hx - 2, hy - 11, hx, hy + 8, hx + 2, hy + 8], F[2]);
  poly([hx + 9, hy - 1, hx + 17, hy + 1, hx + 17, hy + 7, hx + 10, hy + 7], Q.muz[0]); dot(hx + 15, hy + 2, Q.muz[1]); dot(hx + 16, hy + 4, Q.muz[1]);
  if (roar) poly([hx + 10, hy + 7, hx + 17, hy + 7, hx + 15, hy + 11, hx + 10, hy + 10], '#2a1612');
  line(hx + 14, hy + 6, hx + 14, hy + 8, Q.ring); line(hx + 15, hy + 9, hx + 17, hy + 9, Q.ring); dot(hx + 18, hy + 7, Q.ring);
  poly([hx - 4, hy - 6, hx - 11, hy - 5, hx - 5, hy - 2], F[2]);
  rect(hx + 5, hy - 6, 3, 1, Q.eye); dot(hx + 7, hy - 6, '#ffe0a0'); line(hx + 3, hy - 8, hx + 9, hy - 7, F[3]);
  const horn = (bx, by, far) => {   // up and out, swung forward when the head is lowered for a charge
    const c = far ? Q.horn[1] : Q.horn[0], d = far ? -1 : 1, mx = bx + d * 6 * (1 - low) + low * 9, my = by - 7 + low * 3, tx = mx + low * 7, ty = my - 7 + low * 4;
    line(bx, by, mx, my, c, 3); line(mx, my, tx, ty, c, 2); dot(tx, ty, Q.horn[0]); line(bx + 1, by + 1, mx + 1, my + 1, Q.horn[2]);
  };
  horn(hx - 2, hy - 10, true); horn(hx + 3, hy - 11, false);
  const a = e.arm == null ? 0.8 : e.arm, sx = 6 + lean, sy = shY + 8, hnx = sx + Math.cos(a) * 24, hny = sy + Math.sin(a) * 24, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  line(hnx - dx * 10, hny - dy * 10, hnx + dx * 30, hny + dy * 30, Q.haft[0], 2); line(hnx - dx * 10 + nx, hny - dy * 10 + ny, hnx + dx * 30 + nx, hny + dy * 30 + ny, Q.haft[1]);
  const ax = hnx + dx * 26, ay = hny + dy * 26, A = e.fire ? [mix(Q.axe[0], '#ffd890', 0.5), mix(Q.axe[1], '#ff9040', 0.5), mix(Q.axe[2], '#a04020', 0.4)] : Q.axe;
  for (const s of [1, -1]) {
    poly([ax - dx * 5 + nx * 2 * s, ay - dy * 5 + ny * 2 * s, ax - dx * 8 + nx * 11 * s, ay - dy * 8 + ny * 11 * s, ax + nx * 13 * s, ay + ny * 13 * s, ax + dx * 8 + nx * 11 * s, ay + dy * 8 + ny * 11 * s, ax + dx * 5 + nx * 2 * s, ay + dy * 5 + ny * 2 * s], A[1]);
    line(ax - dx * 8 + nx * 11 * s, ay - dy * 8 + ny * 11 * s, ax + dx * 8 + nx * 11 * s, ay + dy * 8 + ny * 11 * s, A[0]); line(ax - dx * 3 + nx * 4 * s, ay - dy * 3 + ny * 4 * s, ax + dx * 3 + nx * 4 * s, ay + dy * 3 + ny * 4 * s, A[2]);
  }
  rect(ax - 1, ay - 1, 3, 3, Q.haft[1]);
  const k = ik(sx, sy, hnx, hny, 13, 13, -1);
  line(sx, sy, k[0], k[1], F[1], 9); line(k[0], k[1], hnx, hny, F[1], 7); line(sx - 2, sy - 3, k[0] - 1, k[1] - 4, F[0], 2); disc(hnx, hny, 4, F[2]);
  oval(sx, sy - 1, 7, 5, F[1]); oval(sx - 1, sy - 3, 4, 2, F[0]);
  lightW(e.x + e.face * (hx + 6), e.y + hy - 6, 8, '#ff7a4a', e.phase2 ? 0.75 : 0.45);
  if (e.fire) { lightW(e.x + e.face * ax, e.y + ay, 30, '#ff9a48', 0.45); if (Math.random() < 0.5) part({ kind: 'ember', x: e.x + e.face * (ax + rand(-8, 8)), y: e.y + ay + rand(-8, 8), vx: rand(-15, 15), vy: rand(-70, -30), life: rand(0.3, 0.6), size: pick([1, 2]), color: pick(['#fff0b0', '#ffb050', '#e0602a']) }); }
  if (e.dizzy) dizzyStars(ctx, e.x + e.face * (hx + 2), e.y + hy - 22);
}
