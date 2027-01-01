/* art/bosses/golem.js: the picture of the Iron Golem, and the stars over a dizzy boss */

/* =====================================================================
   NORTHERN JOURNEY BOSSES — the art: the Iron Golem, the Ice Troll, the
   Giant Ice Spider (and its brood), the Necromancer with his braziers,
   the Swamp Witch (and her crow flock), the Minotaur, the Shadow King
   (his armoured look is LOOKS.king in art/people/looks.js) and his shadow form,
   their projectiles and the gloom of the final fight.
   The brains, entrances and attacks are in game/bosses/.
   ===================================================================== */
function dizzyStars(ctx, x, y) {
  for (let i = 0; i < 3; i++) { const a = T * 5 + i * 2.1; spr(ctx, x + Math.cos(a) * 10, y + Math.sin(a) * 3, 1); dot(0, 0, '#fff2b0'); dot(-1, 0, '#e8c860'); dot(1, 0, '#e8c860'); dot(0, -1, '#e8c860'); dot(0, 1, '#e8c860'); }
}

/* ---------- the Iron Golem: riveted iron plates, glowing seams, a furnace grille in the chest ---------- */
const GOLEM = { ir: ['#acb0b4', '#878c93', '#666b73', '#494d55', '#303339'], rust: ['#8e6c50', '#6c4e3a'], seam: ['#d4732c', '#f0a046', '#ffd680', '#fff4d2'], rivet: '#cfd3d6', dark: '#1d1e22' };
function drawGolem(ctx, e) {
  const Q = GOLEM, I = Q.ir, wake = e.wake == null ? 1 : e.wake, heat = e.heat || 0, walk = Math.abs(e.vx) > 4 && e.onGround, ph = e.anim * 4.2;
  const pulse = 0.5 + 0.5 * Math.sin(T * (heat > 0.5 ? 11 : 4)), gl = (x, y, r, col, a) => lightW(e.x + e.face * x, e.y + y, r, col, a);
  const hot = heat > 0.5 ? (pulse > 0.5 ? Q.seam[3] : Q.seam[2]) : pulse > 0.75 ? Q.seam[2] : pulse > 0.3 ? Q.seam[1] : Q.seam[0];
  const sc = (u) => (wake < u ? Q.dark : hot);
  shadowAt(ctx, e.x, 36 * clamp(1 - (GROUND - e.y) / 420, 0.25, 1));
  spr(ctx, e.x + (e.state === 'overheat' ? Math.round(Math.sin(T * 50)) : 0), e.y, e.face, { flash: e.flash > 0 });
  const cr = Math.round((e.crouch || 0) * 12), bob = walk ? Math.round(Math.abs(Math.sin(ph)) * 2) : 0, hipY = -32 + cr + bob, shY = -74 + cr + bob;
  let fn = [9, 0], ff = [-9, 0];
  if (!e.onGround) { fn = [10, -6]; ff = [-9, -4]; }
  else if (walk) { fn = [7 + Math.sin(ph) * 8, -Math.max(0, Math.cos(ph)) * 5]; ff = [-7 - Math.sin(ph) * 8, -Math.max(0, -Math.cos(ph)) * 5]; }
  else if (cr > 4) { fn = [14, 0]; ff = [-14, 0]; }
  const leg = (hx, f, far) => {
    const c0 = I[far ? 3 : 2], c1 = I[far ? 2 : 1], k = ik(hx, hipY + 2, f[0], f[1] - 7, 16, 15, 1);
    line(hx, hipY + 2, k[0], k[1], c0, 12); line(k[0], k[1], k[2], k[3], c0, 11); line(hx - 5, hipY + 2, k[0] - 5, k[1], c1);
    line(k[0] - 5, (k[1] + k[3]) / 2 + 1, k[0] + 5, (k[1] + k[3]) / 2 + 1, sc(0.12));
    disc(k[0] + 1, k[1], 5, c1); dot(k[0] + 2, k[1] - 1, Q.rivet);
    const fx = Math.round(k[2]), fy = Math.round(k[3]) + 7;
    rect(fx - 9, fy - 7, 21, 7, c0); rect(fx - 9, fy - 7, 21, 1, c1); rect(fx - 9, fy - 1, 21, 1, I[4]); dot(fx - 6, fy - 4, Q.rivet); dot(fx + 8, fy - 4, Q.rivet);
  };
  const arm = (sx, sy, a, R, far) => {
    const c0 = I[far ? 3 : 2], c1 = I[far ? 2 : 1], hx = sx + Math.cos(a) * R, hy = sy + Math.sin(a) * R, k = ik(sx, sy, hx, hy, 17, 17, -1);
    line(sx, sy, k[0], k[1], c0, 12); line(k[0], k[1], hx, hy, c0, 11); line(sx - 2, sy - 5, k[0] - 2, k[1] - 5, c1, 2);
    line((k[0] + hx) / 2 - 4, (k[1] + hy) / 2 - 3, (k[0] + hx) / 2 + 4, (k[1] + hy) / 2 + 3, sc(0.45));
    disc(k[0], k[1], 5, c1); dot(k[0], k[1], Q.rivet);
    const fg = far ? 0 : e.fist || 0, fc = fg > 0.05 ? mix(c0, '#ff9a48', fg * 0.75) : c0;
    rect(hx - 7, hy - 7, 15, 14, fc); rect(hx - 7, hy - 7, 15, 2, fg > 0.5 ? Q.seam[2] : c1); line(hx - 6, hy + 1, hx + 7, hy + 1, I[4]);
    for (let i = 0; i < 3; i++) dot(hx - 4 + i * 4, hy - 3, fg > 0.6 ? Q.seam[3] : Q.rivet);
    if (fg > 0.05) gl(hx, hy, 14 + fg * 14, '#ff9a48', 0.25 + fg * 0.4);
  };
  disc(-13, shY + 5, 10, I[3]); dot(-15, shY + 1, Q.rivet);
  arm(-13, shY + 8, e.armB == null ? 1.45 : e.armB, 30, true);
  leg(-8, ff, true); leg(8, fn, false);
  rect(-17, hipY - 4, 34, 9, I[3]); rect(-17, hipY - 4, 34, 1, I[2]); dot(-13, hipY, Q.rivet); dot(13, hipY, Q.rivet); line(-15, hipY + 4, 15, hipY + 4, sc(0.25));
  poly([-22, shY + 4, -12, shY - 3, 10, shY - 3, 21, shY + 5, 24, shY + 22, 18, hipY - 2, -14, hipY - 2, -23, shY + 24], I[2]);
  poly([-22, shY + 4, -12, shY - 3, -6, shY - 3, -8, hipY - 2, -14, hipY - 2, -23, shY + 24], I[3]);
  poly([-5, shY - 1, 9, shY - 1, 19, shY + 6, 20, shY + 17, -3, shY + 17], I[1]);
  line(-4, shY, 9, shY, I[0]); line(10, shY, 18, shY + 5, I[0]);
  line(-22, shY + 19, 23, shY + 19, sc(0.6)); line(-7, shY, -9, hipY - 3, sc(0.5)); line(-18, hipY - 8, 18, hipY - 8, sc(0.35));
  for (let i = 0; i < 5; i++) dot(-2 + i * 5, shY + 1, Q.rivet);
  for (let i = 0; i < 4; i++) dot(-17 + i * 11, shY + 22, Q.rivet);
  line(14, shY + 21, 14, shY + 28, Q.rust[1]); line(-15, shY + 8, -16, shY + 15, Q.rust[0]); dot(-4, hipY - 5, Q.rust[0]);
  const vent = e.vent || 0, vc = wake < 0.5 ? Q.dark : vent > 0.3 || heat > 0.5 ? (pulse > 0.5 ? Q.seam[3] : Q.seam[2]) : Q.seam[0];
  rect(5, shY + 6, 13, 10, Q.dark); rect(6, shY + 7, 11, 8, vc); for (let i = 0; i < 3; i++) rect(8 + i * 3, shY + 7, 1, 8, I[4]);
  const hx = 4, hy = shY - 2;
  poly([hx - 8, hy + 2, hx - 8, hy - 9, hx - 3, hy - 15, hx + 6, hy - 15, hx + 11, hy - 9, hx + 11, hy + 2], I[2]);
  poly([hx - 8, hy + 2, hx - 8, hy - 9, hx - 3, hy - 15, hx - 1, hy - 15, hx - 3, hy + 2], I[3]);
  line(hx - 2, hy - 14, hx + 6, hy - 14, I[0]); rect(hx + 1, hy - 8, 10, 3, Q.dark);
  if (wake > 0.7) { rect(hx + 3, hy - 7, 7, 1, heat > 0.5 ? Q.seam[3] : Q.seam[2]); dot(hx + 8, hy - 7, '#ffffff'); gl(hx + 7, hy - 7, 12, '#ffb050', 0.55); }
  dot(hx + 9, hy - 1, Q.rivet); dot(hx - 5, hy - 4, Q.rivet);
  oval(13, shY + 4, 11, 9, I[2]); oval(12, shY + 2, 9, 6, I[1]); line(4, shY + 10, 22, shY + 10, sc(0.7)); dot(12, shY - 2, Q.rivet); dot(19, shY + 4, Q.rivet); dot(5, shY + 4, Q.rivet);
  arm(13, shY + 8, e.arm == null ? 1.35 : e.arm, 30 * (e.reach || 1), false);
  if (wake > 0.5) gl(0, shY + 19, 30, '#f09040', (heat > 0.5 ? 0.32 : 0.14) * (0.7 + 0.3 * pulse));
  if (vent > 0.05) gl(11, shY + 11, 14 + vent * 16, '#ffd27a', 0.25 + vent * 0.35);
}
