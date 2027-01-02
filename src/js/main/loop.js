/* main/loop.js: the size of the screen, and the main loop: one picture after the other */

/* ---------- screen size ---------- */
let uiZoom = 1;
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2); SCALE = h / H; VW = w / SCALE;
  for (const cv of [cvs, fxCv]) { cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); }
  const cs = getComputedStyle($('safe-probe'));
  safe.l = (parseFloat(cs.paddingLeft) || 0) / SCALE; safe.r = (parseFloat(cs.paddingRight) || 0) / SCALE;
  safe.t = (parseFloat(cs.paddingTop) || 0) / SCALE; safe.b = (parseFloat(cs.paddingBottom) || 0) / SCALE;
  heartCache = {};
  const z = clamp(Math.min(h / 700, w / 1180), 1, 2.4); uiZoom = z < 1.08 ? 1 : +z.toFixed(2); document.documentElement.style.setProperty('--z', uiZoom);   // the pages grow with a big monitor
  if (state === 'menu') bannerName();
  const portrait = isTouch && h > w * 1.05;
  $('rotate').hidden = !portrait;
  if (portrait && state === 'play') pauseGame();
}

/* ---------- main loop ---------- */
let lastNow = 0, loopErr = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = lastNow ? Math.min(0.05, Math.max(0, (now - lastNow) / 1000)) : 0.016; lastNow = now; T += dt;
  const report = (err) => { if (!loopErr) { loopErr = true; console.error(err); } };
  try { if (state === 'play' && G) { updateGame(dt); Msg.update(dt); } else if (state === 'arena') updateArena(dt); } catch (err) { report(err); }
  drawFrame(dt, report);
}
function drawFrame(dt, report) {
  try {
    c.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0); c.globalAlpha = 1;
    if (state === 'story') renderStory(c, dt);
    else if (state === 'arena') renderArena(c, dt);
    else if (G && G.ending && G.ending.t >= 0.6) renderEnding(c, G.ending);
    else if (G && (state === 'play' || state === 'paused' || state === 'result')) {
      renderGame(c); drawWeather(c, state === 'play' ? dt : 0);
      if (G.ending) { c.fillStyle = 'rgba(0,0,0,' + clamp(G.ending.t / 0.6, 0, 1).toFixed(3) + ')'; c.fillRect(0, 0, VW, H); }   // fading out to the ending
      else { drawHUD(c); Msg.draw(c); drawBanner(c); if (state === 'play') drawControls(c); }
    }
    else { renderTitle(c, dt); if (state === 'armory') drawArmoryPreview(); else if (state === 'levels') drawMap(dt); else if (state === 'menu') { drawMenuBanner(); drawCastle(); } else if (state === 'vip') drawVip(); }
  } catch (err) { report(err); }
  const cur = state === 'play' && !touchMode && G && G.hero.weapon === 'bow' ? 'crosshair' : 'default'; if (cvs.style.cursor !== cur) cvs.style.cursor = cur;
  try { if (SET.open && SET.tab === 'controls') drawCtrlPreview(); } catch (err) { report(err); }
  try { renderFx(dt); } catch (err) { report(err); }
}
/* test hook only: fast-forward the game in fixed steps, then draw once */
function testTick(sec) {
  const dt = 1 / 60, rep = (err) => { console.error(err); };
  for (let t = 0; t < sec; t += dt) { T += dt; try { if (state === 'play' && G) { updateGame(dt); Msg.update(dt); } else if (state === 'arena') updateArena(dt); } catch (err) { rep(err); return; } if (Trans.active && t + dt < sec) { try { renderFx(dt); } catch (err) { rep(err); } } }
  drawFrame(dt, rep);
}
