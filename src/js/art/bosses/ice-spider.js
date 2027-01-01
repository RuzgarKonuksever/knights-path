/* art/bosses/ice-spider.js: the picture of the Giant Ice Spider and of her young */

/* ---------- the Giant Ice Spider: a crystal-spined abdomen, eight glowing eyes, ice-tipped legs; drawn upside down on the roof ---------- */
const SPIDER = { c: ['#e8f5fb', '#bad9e7', '#8ab3c9', '#5d869e', '#3a586e'], leg: ['#acd0e2', '#80a8be', '#58798f', '#3e586c'], eye: '#dcfcff', eye2: '#62dcf8', fang: '#f2fbff', mark: '#2c5672', ice: '#f8feff' };
const SP_FOOT = [[-34, 0], [-17, 0], [24, 0], [42, 0]];
function drawSpider(ctx, e) {
  const Q = SPIDER, up = !!e.ceil, st = e.state, walk = Math.abs(e.vx) > 6, ph = e.anim * 10, rear = e.rear || 0, sw = e.sweep || 0, abd = e.abd || 0;
  const curl = e.dangle || st === 'drop' || st === 'climb', stun = st === 'stun';
  if (up || curl) { spr(ctx, 0, 0, 1); line(e.x, VIEW_Y0 - 4, e.x, up ? e.y - e.h : e.y - 34, '#d8eaf2'); }
  if (up) { const k = st === 'dropWind' ? 1 - clamp(e.t / (e.tw || 0.75), 0, 1) : 0; ctx.globalAlpha = 0.18 + k * 0.32; spr(ctx, e.x, GROUND, 1); oval(0, 0, 12 + k * 26, 2 + k * 2, '#0c0907'); ctx.globalAlpha = 1; }
  else shadowAt(ctx, e.x, 34 * clamp(1 - (GROUND - e.y) / 260, 0.3, 1));
  const shk = st === 'dropWind' ? Math.round(Math.sin(T * 55)) : 0, oy = up ? e.y - e.h : e.y;
  spr(ctx, e.x + shk, oy, up ? -e.face : e.face, { flash: e.flash > 0, rot: up ? Math.PI : 0 });
  const by = -20 + (stun ? 5 : 0);
  const foot = (i, far) => {
    let fx = SP_FOOT[i][0] + (far ? (i < 2 ? 4 : -4) : 0), fy = 0;
    if (curl) { fx = [-16, -8, 16, 24][i]; fy = [-8, -3, -3, -10][i]; }
    else if (stun) fx *= 1.2;
    else if (walk) { const q = ph + i * 1.7 + (far ? Math.PI : 0); fx += Math.sin(q) * 5; fy -= Math.max(0, Math.cos(q)) * 5; }
    if (i >= 2 && !curl) {
      if (rear > 0) { fx = lerp(fx, 26 + i * 5, rear); fy = lerp(fy, -42 - i * 3, rear); }
      if (sw > 0) { fx = lerp(fx, 58 + (i - 2) * 6, sw); fy = lerp(fy, -5, sw); }
    }
    return [fx, fy];
  };
  const leg = (i, far) => {
    const ax = 6 + i * 3, f = foot(i, far), k = ik(ax, by, f[0], f[1], 20, 24, f[0] > ax ? 1 : -1), c0 = Q.leg[far ? 2 : 0], c1 = Q.leg[far ? 3 : 1];
    line(ax, by, k[0], k[1], c0, far ? 2 : 3); line(k[0], k[1], k[2], k[3], c1, 2); dot(k[0], k[1] - 1, far ? Q.leg[1] : Q.ice); dot(k[2], k[3], Q.ice);
  };
  for (let i = 0; i < 4; i++) leg(i, true);
  const ax = -17, ay = -25 + (stun ? 5 : 0) - Math.round(abd * 4);
  oval(ax, ay, 18, 14, Q.c[3]); oval(ax - 1, ay - 2, 16, 11, Q.c[2]); oval(ax - 3, ay - 5, 10, 6, Q.c[1]);
  line(ax - 10, ay + 2, ax + 8, ay + 2, Q.mark); line(ax - 8, ay + 6, ax + 6, ay + 6, Q.mark); poly([ax - 2, ay - 4, ax + 4, ay, ax - 2, ay + 4, ax - 8, ay], Q.mark);
  for (let i = 0; i < 4; i++) { const cx = ax - 9 + i * 6, ch = 7 + (i % 2) * 4; poly([cx - 2, ay - 10, cx + 1, ay - 12 - ch, cx + 3, ay - 10], Q.c[0]); line(cx, ay - 11, cx + 1, ay - 11 - ch, Q.ice); }
  if (abd > 0.3) { dot(ax - 18, ay + 1, '#ffffff'); dot(ax - 17, ay + 2, Q.eye2); }
  const hx = 12, hy = by + 2, open = st === 'sweepWind' || st === 'roar' || rear > 0.5 ? 2 : 0;
  oval(hx, hy, 11, 8, Q.c[3]); oval(hx, hy - 2, 9, 6, Q.c[2]); line(hx - 6, hy - 6, hx + 4, hy - 7, Q.c[1]);
  line(hx + 7, hy + 4, hx + 10 + open, hy + 10, Q.fang); line(hx + 4, hy + 5, hx + 5, hy + 10, Q.fang); dot(hx + 10 + open, hy + 10, Q.c[4]);
  rect(hx + 6, hy - 5, 2, 2, Q.eye); rect(hx + 2, hy - 6, 2, 2, Q.eye);
  for (const [x, y] of [[hx + 9, hy - 2], [hx + 5, hy - 2], [hx + 9, hy - 6], [hx - 1, hy - 4], [hx + 3, hy - 9], [hx + 7, hy - 8]]) dot(x, y, Q.eye2);
  for (let i = 0; i < 4; i++) leg(i, false);
  const wy = (ly) => (up ? oy - ly : oy + ly);
  lightW(e.x + e.face * (hx + 5), wy(hy - 4), 14, '#7ee6ff', 0.55);
  if (abd > 0.3) lightW(e.x + e.face * (ax - 17), wy(ay + 1), 12, '#bff6ff', 0.4 * abd);
  if (stun) dizzyStars(ctx, e.x, e.y - 34);
}
function drawSpiderling(ctx, e) {
  const Q = SPIDER, air = !e.onGround, ph = e.anim * 18, by = e.state === 'crouch' ? -4 : -6;
  shadowAt(ctx, e.x, 8);
  spr(ctx, e.x, e.y, e.face, { flash: e.flash > 0 });
  for (let far = 1; far >= 0; far--) for (let i = 0; i < 3; i++) {
    if (!far && !i) { oval(-4, by - 1, 5, 4, Q.c[3]); oval(-5, by - 2, 3.5, 2.5, Q.c[2]); dot(-6, by - 4, Q.c[0]); dot(-4, by - 5, Q.ice); oval(3, by, 3.5, 3, Q.c[3]); }
    const ax = 1 + i * 2, fx = [-9, -2, 9][i] + (air ? (i - 1) * 2 : Math.sin(ph + i * 2 + far * 3) * 2), fy = air ? -3 : 0, k = ik(ax, by, fx, fy, 5, 6, fx > ax ? 1 : -1);
    line(ax, by, k[0], k[1], Q.leg[far ? 2 : 0]); line(k[0], k[1], k[2], k[3], Q.leg[far ? 3 : 1]);
  }
  dot(5, by - 1, Q.eye); dot(4, by - 2, Q.eye2); dot(6, by + 1, Q.fang);
  lightW(e.x + e.face * 5, e.y + by - 1, 6, '#7ee6ff', 0.4);
}
