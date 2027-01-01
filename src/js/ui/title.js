/* ui/title.js: the scene behind the title */

/* ---------- title scene: the knight and the cat walk through the twilight forest ---------- */
const Title = { cam: 0, amb: null };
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
  const kx = cam + safe.l / ZOOM + Math.max(56, (VW / ZOOM) * 0.15), ph = T * 4.5, A = 4;
  composeEntities(b, th, (e) => {
    shadowAt(e, kx, 10);
    drawKnight(e, kx, GROUND, 1, { feet: [Math.sin(ph) * A, -Math.max(0, Math.cos(ph)) * 3, -Math.sin(ph) * A, -Math.max(0, -Math.cos(ph)) * 3],
      bob: Math.abs(Math.sin(ph)) > 0.8 ? -1 : 0, cape: 0.45 + Math.sin(T * 2.4) * 0.12, arm: 0.85, reach: 0.75, wpn: -1.1, weapon: 'sword', off: 'down' }, heroSword());
    drawCat(e, { x: kx + 40, y: GROUND, face: 1, state: 'run', anim: T * 0.3, t: 0 });
  }, null);
  drawSceneFront(b, th, cam, Title.amb);
  drawLights(b);
  blitWorld(c, cam, 0, 0);
  vignette(c, th.vig);
}
