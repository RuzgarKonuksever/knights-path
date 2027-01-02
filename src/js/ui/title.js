/* ui/title.js: the scene behind the title */

/* ---------- title scene: the knight and the cat walk through the twilight forest. Once you are past the first page they come close:
   large, in everything they wear, in the free place left of the buttons (near: 0 far away, 1 close) ---------- */
const Title = { cam: 0, amb: null, near: 0, left: 0, top: 0, floor: 0, a: null, b: null };
/* where the castle of the main menu leaves room, in units of the game (in a narrow window it stands in the middle, and the two walk below it) */
function titlePlace() { const k = VW / Math.max(1, $('scr-menu').getBoundingClientRect().width), n = $('m-modes').getBoundingClientRect(), d = $('m-dock').getBoundingClientRect(), t = $('m-note').getBoundingClientRect(); if (n.width && d.width) { const under = Math.abs(n.left + n.right - d.left - d.right) < 12; Title.left = under ? VW : n.left * k + 4; Title.top = under ? Math.max(n.bottom, t.bottom) * k : 0; Title.floor = under ? d.top * k : n.bottom * k + 2; } }
function renderTitle(c, dt) {
  const th = buildTheme('title'), sp = 18;
  Title.cam += dt * sp;
  worldBuffers(VW / ZOOM);
  const b = WB.c, e = WB.ec, cam = Title.cam, ci = Math.floor(cam);
  VIEW.ox = WB.M - ci; VIEW.oy = WB.M - VIEW_Y0;
  if (!Title.amb) Title.amb = makeAmbient(th);
  updateAmbient(Title.amb, dt, dt * sp);
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
  drawSceneBack(b, th, cam);
  const dx = safe.l / ZOOM + Math.max(56, (VW / ZOOM) * 0.15), kx = cam + dx; Title.near = state === 'title' ? 0 : Math.min(1, Title.near + dt * 2.4);
  const u = Title.floor ? easeInOut(Title.near) : 0, up = u * Math.max(0, 318 - (Title.floor - 11)) / ZOOM;      // (the ground rises to the foot of the castle)
  composeEntities(b, th, (e) => { if (u) return; shadowAt(e, kx, 10); titleTwo(e, kx, kx + 40, GROUND); }, null);
  drawSceneFront(b, th, cam, Title.amb);
  drawLights(b);
  blitWorld(c, cam, 0, -up);
  if (up > WB.M) { const n = Math.ceil(up - WB.M) + 1; c.save(); c.translate(0, H - (up - WB.M) * ZOOM - 0.5); c.scale(1, -1); c.drawImage(WB.cv, 0, WB.h - n, WB.w, n, (-WB.M - cam + ci) * ZOOM, -n * ZOOM, WB.w * ZOOM, n * ZOOM); c.restore(); }      // (below it the earth goes on, upside down)
  vignette(c, th.vig); if (u) titleNear(c, u, dx * ZOOM, 318 - up * ZOOM);
}
/* the two of them, walking on the line y */
function titleTwo(e, x, cat, y) {
  const ph = T * 4.5, A = 4;
  drawKnight(e, x, y, 1, { feet: [Math.sin(ph) * A, -Math.max(0, Math.cos(ph)) * 3, -Math.sin(ph) * A, -Math.max(0, -Math.cos(ph)) * 3],
    bob: Math.abs(Math.sin(ph)) > 0.8 ? -1 : 0, cape: 0.45 + Math.sin(T * 2.4) * 0.12, arm: 0.85, reach: 0.75, wpn: -1.1, weapon: 'sword', off: 'down' }, heroSword());
  drawCat(e, { x: cat, y, groundY: y, face: 1, state: 'run', anim: T * 0.3, t: 0 });
}
/* large: painted small in a picture of their own (the knight at x 50, the cat's nose ends at 120), with the same dark line around them as in a fight. far, y: where they stand as long as they are far away */
function titleNear(c, u, far, y) {
  const W = 156, HH = 104, gy = 92, room = Title.left - safe.l - 30, K1 = clamp(Math.min(room / 88, Title.top ? (y - Title.top - 6) / 62 : 9), 0.8, 3.05), K = lerp(ZOOM, K1, u), x1 = safe.l + 16 + (room - 88 * K1) * (Title.top ? 0.5 : 0.8) - 32 * K1, x0 = lerp(far - 50 * ZOOM, x1, u), foot = y + u, y0 = foot - gy * K;
  if (!Title.a) { Title.a = mkCanvas(W, HH); Title.b = mkCanvas(W, HH); } const a = Title.a.getContext('2d'), b = Title.b.getContext('2d'), plain = (q) => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; };
  plain(a); a.clearRect(0, 0, W, HH); lateFor = a; try { titleTwo(a, 50, lerp(90, 98, u), gy); } finally { lateFor = null; } plain(a);
  plain(b); b.clearRect(0, 0, W, HH); b.drawImage(Title.a, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = 'rgba(14,10,12,.86)'; b.fillRect(0, 0, W, HH); plain(b); lateOut(a); plain(a);
  const gx = x0 + 62 * K, gh = foot - 46 * K, g = c.createRadialGradient(gx, gh, 10, gx, gh, 190); g.addColorStop(0, 'rgba(255,196,110,' + (0.28 * u).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(gx - 190, gh - 190, 380, 380);
  c.fillStyle = 'rgba(8,6,8,.42)'; for (const x of [50, lerp(90, 98, u)]) { c.beginPath(); c.ellipse(x0 + x * K, foot + 1, 15 * K, 1.7 * K, 0, 0, Math.PI * 2); c.fill(); }
  c.imageSmoothingEnabled = false; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(Title.b, x0 + i * K, y0 + j * K, W * K, HH * K); c.drawImage(Title.a, x0, y0, W * K, HH * K);
}
