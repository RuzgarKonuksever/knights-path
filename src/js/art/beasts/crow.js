/* art/beasts/crow.js: the crow */

const CROW = { b: '#2e2d33', d: '#1b1a1e', l: '#5a6072', beak: '#4c4743', beakD: '#2f2b29', eye: '#c8402f' };
function crowWing(fl, far, dive) {
  const Q = CROW, col = far ? Q.d : Q.b;
  if (dive) { poly([-5, -3, 4, -3, 2, 0, -9, 0], col); line(-8, -1, 3, -2, Q.l); return; }
  const tipY = -2 - fl * 9, tipX = -5 - Math.abs(fl) * 2 + (far ? 2 : 0), midY = -2 - fl * 4;
  poly([3, -2, -1, midY - 1, tipX, tipY, tipX + 2, tipY + 3, -2, midY + 3, -3, 0], col);
  if (!far) { line(3, -2, tipX, tipY, Q.l); dot(tipX + 1, tipY + 2, Q.d); dot(-1, midY + 2, Q.d); }
}
function drawCrow(ctx, e) {
  const dive = e.state === 'dive', tilt = dive ? clamp(Math.atan2(e.vy, Math.abs(e.vx) + 1) * 0.8, -0.5, 0.9) : Math.sin(e.anim * 2) * 0.06;
  spr(ctx, e.x, e.y - 7, e.face, { flash: e.flash > 0, rot: tilt });
  const fl = Math.sin(e.flap || 0), Q = CROW;
  crowWing(fl, true, dive);
  poly([-5, -1, -12, -3, -13, 1, -6, 2], Q.d);
  oval(0, 0, 6, 3.4, Q.b); line(-3, 2, 3, 2, Q.d); line(-4, -3, 2, -3, Q.l);
  disc(6, -2, 3, Q.b); dot(6, -4, Q.l);
  poly([8, -3, 12, -1.5, 8, -0.5], Q.beak); line(8, -1, 11, -1, Q.beakD);
  dot(7, -3, Q.eye); dot(8, -3, '#7a2018');
  lightW(e.x + e.face * 7, e.y - 10, 5, '#ff5a40', 0.5);
  if (!dive) { line(-1, 3, -1, 5, Q.beakD); line(1, 3, 2, 5, Q.beakD); }
  crowWing(fl, false, dive);
}
