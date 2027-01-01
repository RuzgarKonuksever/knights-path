/* online/arena/walking.js: walking on the square, around walls and things */

/* ---------- walking: a knight's feet are a flat oval; walls and things push it out sideways, so you slide along them ---------- */
const AR_LOW = 525;   // further down your feet would be behind the career bar
const arTop = (x) => (Math.abs(x - ArenaArt.SX) < 36 ? 186 : ArenaArt.FOOT + 15);   // how far up you can go: in the middle into the castle gate, else to the foot of the wall
function arIn(x, y) {   // is there something on this spot?
  const A = ArenaArt; if (x < 13 || x > A.AW - 13 || y < arTop(x) || y > AR_LOW + 0.5) return true;
  for (const s of A.solids) { if (s.rx) { const u = (x - s.x) / (s.rx + 9), v = (y - s.y) / (s.ry + 5); if (u * u + v * v < 0.996) return true; } else if (x > s.x0 - 8.9 && x < s.x1 + 8.9 && y > s.y0 - 3.9 && y < s.y1 + 4.9) return true; }
  return false;
}
function arPush(p) {
  const A = ArenaArt;
  for (let k = 0; k < 4; k++) {
    let hit = false; p.x = clamp(p.x, 14, A.AW - 14); p.y = clamp(p.y, arTop(p.x) + 1, AR_LOW);
    for (const s of A.solids) {
      if (s.rx) {
        const rx = s.rx + 9, ry = s.ry + 5, u = (p.x - s.x) / rx, v = (p.y - s.y) / ry, d = Math.sqrt(u * u + v * v); if (d >= 1) continue;
        if (d < 0.02) p.y = s.y + ry; else { p.x = s.x + (u / d) * rx; p.y = s.y + (v / d) * ry; } hit = true;
      } else {
        const l = p.x - s.x0 + 9, r = s.x1 + 9 - p.x, t = p.y - s.y0 + 4, b = s.y1 + 5 - p.y; if (l <= 0 || r <= 0 || t <= 0 || b <= 0) continue;
        const m = Math.min(l, r, t, b); if (m === l) p.x = s.x0 - 9; else if (m === r) p.x = s.x1 + 9; else if (m === t) p.y = s.y0 - 4; else p.y = s.y1 + 5; hit = true;
      }
    }
    if (!hit) return true;
  }
  return !arIn(p.x, p.y);
}
function arStep(p, dx, dy, dt) {   // one step; where two things stand too close together nobody gets in
  const x = p.x, y = p.y; p.x += dx * AR_SPEED * dt; p.y += dy * AR_SPEED * AR_UP * dt;
  if (!arPush(p)) { p.x = x; p.y = y; }
  const w = Math.hypot(dx, dy) * AR_SPEED * dt; if (w > 0.15 && Math.hypot(p.x - x, p.y - y) < w * 0.5) arAround(p, dx, dy, w);
}
/* straight against the middle of something round (the statue, a lamp): quickly past its nearer side, so that one key is enough to get by */
function arAround(p, dx, dy, w) {
  const ud = Math.abs(dy) > Math.abs(dx); if (Math.min(Math.abs(dx), Math.abs(dy)) > 0.35 * Math.max(Math.abs(dx), Math.abs(dy))) return;
  for (const s of ArenaArt.solids) {
    if (!s.rx) continue; const u = (p.x + (ud ? 0 : Math.sign(dx) * 3) - s.x) / (s.rx + 9), v = (p.y + (ud ? Math.sign(dy) * 3 : 0) - s.y) / (s.ry + 5); if (u * u + v * v >= 1) continue;
    const x = p.x + (ud ? (u < 0 ? -0.75 : 0.75) * w : 0), y = p.y + (ud ? 0 : (v < 0 ? -0.75 : 0.75) * w * AR_UP); if (!arIn(x, y)) { p.x = x; p.y = y; } return;
  }
}
function arClear(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7); for (let i = 1; i <= n; i++) if (arIn(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) return false; return true; }
/* the way around everything that stands between two points: a search over squares of 20 units, then straight lines wherever nothing is in between */
function arWay(x0, y0, x1, y1) {
  if (arClear(x0, y0, x1, y1)) return [[x1, y1]];
  const Q = 20, W = 50, N = 28, from = new Int16Array(W * N).fill(-1), at = (x, y) => clamp((y / Q) | 0, 0, N - 1) * W + clamp((x / Q) | 0, 0, W - 1), s = at(x0, y0), e = at(x1, y1), todo = [e]; from[e] = e;
  for (let i = 0; i < todo.length && from[s] < 0; i++) { const n = todo[i], nx = n % W, ny = (n / W) | 0; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = nx + ax, Y = ny + ay, m = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= N || from[m] >= 0 || (m !== s && arIn(X * Q + 10, Y * Q + 10))) continue; from[m] = n; todo.push(m); } }
  if (from[s] < 0) return null;
  const P = [], R = []; for (let n = from[s]; n !== e; n = from[n]) P.push([(n % W) * Q + 10, ((n / W) | 0) * Q + 10]); P.push([x1, y1]);
  for (let i = 0, cx = x0, cy = y0; i < P.length;) { let j = P.length - 1; while (j > i && !arClear(cx, cy, P[j][0], P[j][1])) j--; R.push(P[j]); cx = P[j][0]; cy = P[j][1]; i = j + 1; }
  return R;
}
function arSpot(far) { for (let i = 0; i < 40; i++) { const x = rand(50, 950), y = rand(216, 516); if (!arIn(x, y) && !(far && arPeople().some((q) => Math.hypot(q.x - x, q.y - y) < far))) return [x, y]; } return [500, 250]; }
/* which way a knight looks and where in the step the legs are, from how far it really moved */
function arGait(p, vx, vy, dt) {
  const v = Math.hypot(vx, vy); p.sp += (v - p.sp) * Math.min(1, dt * 14); p.go = p.sp > 13; if (!p.go) return;
  p.ph = (p.ph + v * dt * 0.105) % AR_TAU; if (v < 13) return;
  const ax = Math.abs(vx), ay = Math.abs(vy), want = ay > ax * 1.7 ? (vy > 0 ? 3 : 4) : ay > ax * 0.42 ? (vy > 0 ? 1 : 2) : 0;
  if (ax > ay * 0.2 && ax > 8) p.f = vx < 0 ? -1 : 1;
  if (want === p.view) p.vt = 0; else if ((p.vt += dt) > 0.06) { p.view = want; p.vt = 0; }
}
function arLook(p, x, y) { const dx = x - p.x, dy = y - p.y; if (Math.abs(dy) > Math.abs(dx) * 1.3) p.view = dy > 0 ? 3 : 4; else { p.view = 0; p.f = dx < 0 ? -1 : 1; } }
const arPeople = () => [AR.me, ...AR.men.values(), ...AR.bots];
