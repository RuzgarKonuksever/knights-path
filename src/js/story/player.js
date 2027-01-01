/* story/player.js: Film ends here: sounds and pictures of a film; starting and ending the story */

  /* ---------- the sound track: [time, sfx name, ...]. Footsteps come from the distance he has walked ---------- */
  const RAIN = 'rain';
  INTRO.cues = [[4.4, 'ambience', 'village'], [6.1, 'ambience', RAIN], [7.55, 'thunder', 0.5], [8.2, 'setSong', 'ice'], [M + 1.3, 'bone'], [M + 1.6, 'thunder', 0.35], [M + 2.58, 'land'], [M + 3.35, 'scroll'], [M + 5.1, 'meow'], [M + 6.1, 'setSong', 'meadow'],
    [M + 8.2, 'meow'], [M + 10.3, 'ambience', 'forest'], [M + 11.05, 'purr'], ...BITES.map((a) => [M + a + 0.02, 'step']), ...HEARTS.slice(0, 3).map((a, i) => [M + a, 'love', i + 1]),
    [N0 + 0.2, 'ambience', 'keep'], [N0 + 1.9, 'ambience', 'forest'], [N0 + 2.55, 'meow'], [N0 + 3.0, 'swap'], [WD + 1.2, 'meow']];
  INTRO.feet = (t) => (t < WD ? dist(VI, t) : 3 + dist(VWD, t - WD)) / CYC * 2;
  END.cues = [[1.05, 'thunder', 1], [2.05, 'thunder', 0.5], [3, 'ambience', 'forest'], [R0 + 1, 'meow'], [R0 + 2.1, 'purr'], [R0 + 2.7, 'love', 1], [R2 + 3.5, 'purr'], [R2 + 4.1, 'love', 2], [R2 + 4.9, 'bell'], [R2 + 5.6, 'love', 3], [R2 + 5.8, 'purr']];
  END.feet = (t) => (t > R0 + 0.3 && t < R2 + 0.4 ? 25 * (t - R0) / CYC * 2 : 0);
  /* everything that sounds between the film times a and b */
  function sounds(F, a, b) { for (const q of F.cues) if (q[0] > a && q[0] <= b) sfx(...q.slice(1)); const n = Math.floor(F.feet(b)); if (n > Math.floor(F.feet(a)) && n > 0) sfx('step'); }

  /* ---------- one picture of a film: the shots of this moment into the small buffer, then up to the screen ---------- */
  function blit(c, cv, cam, a) {
    const z = cam.z || 1, k = 2 * z, lim = Math.max(0, W / 2 - VW / 2 / k), mx = cam.mx != null ? cam.mx : cam.fx != null ? (cam.fx - CX) * (z - 1) / z : 0, x = VW / 2 - (CX + clamp(mx, -lim, lim)) * k, y = (cam.fy == null ? FH / 2 : cam.fy) * 2 * (1 - z);   // cam: z zoom, fy the height that keeps its place, mx how far the view looks to the side (or fx the point that keeps its place)
    c.globalAlpha = a == null ? 1 : a;
    if (Math.abs(z - 1) < 0.0005) { c.imageSmoothingEnabled = false; c.drawImage(cv, x, y, W * 2, FH * 2); }
    else { // while the camera pushes in: enlarge by whole steps first, then smoothly, so the pixels stay even and nothing shimmers
      const m = clamp(Math.ceil(k * SCALE * DPR), 2, 4), u = sheet('U', W * m, FH * m); u.imageSmoothingEnabled = false; u.globalCompositeOperation = 'copy'; u.drawImage(cv, 0, 0, W * m, FH * m); c.imageSmoothingEnabled = true; c.drawImage(u.canvas, x, y, W * k, FH * k);
    }
    c.globalAlpha = 1;
  }
  function size() { const need = (Math.ceil(window.innerWidth / SCALE / 2) + MG * 2 + 1) & ~1; if (need !== W) { W = need; CX = W >> 1; free(); } }   // the window has another width: paint everything anew (not from VW: that is the narrower view of the fight camera while a level is being worked out)
  function paint(s, k, t) { const b = sheet(k, W, FH); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.fillStyle = '#000'; b.fillRect(0, 0, W, FH); return [b, s.draw(b, t) || NOOPT]; }
  function picture(F, c, t) {
    size(); const on = F.shots.filter((s) => t >= s.t0 && t < s.t1), s = on[1], u = s ? (t - s.t0) / (s.wipe || s.fade) : 1; c.fillStyle = '#000'; c.fillRect(0, 0, VW, H);
    if (s && s.wipe && u < 1) { // a trunk passes close by: on one side of it the old land, on the other side the new one
      const a = paint(on[0], 'A', t)[0], b = paint(s, 'B', t)[0], P = SETS[s.set].art.pass.cv, m = P.width / 2, x = Math.round(s.dir > 0 ? lerp(W + m, -m, u) : lerp(-m, W + m, u)), x0 = s.dir > 0 ? clamp(x, 0, W) : 0, x1 = s.dir > 0 ? W : clamp(x, 0, W);
      if (x1 > x0) a.drawImage(b.canvas, x0, 0, x1 - x0, FH, x0, 0, x1 - x0, FH);
      a.globalAlpha = 0.3; a.drawImage(P, x - m + 5 * s.dir, 0); a.drawImage(P, x - m + 10 * s.dir, 0); a.globalAlpha = 1; a.drawImage(P, x - m, 0); blit(c, a.canvas, NOOPT, 1);
    } else {
      if (!s || u < 1) { const [a, cam] = paint(on[0], 'A', t); blit(c, a.canvas, cam, 1); }
      if (s) { const [b, cam] = paint(s, 'B', t); blit(c, b.canvas, cam, smooth(u, 0, 1)); if (s.glow && u < 1.5) { c.fillStyle = rgba(s.glow[0], s.glow[1] * Math.sin(Math.PI * u / 1.5)); c.fillRect(0, 0, VW, H); } }
    }
    vignette(c, 0.3);
    const bar = BAR * 2 * easeOut(clamp(t / 0.9, 0, 1)), dk = 1 - smooth(t, 0, 0.9); c.fillStyle = '#000'; c.fillRect(0, 0, VW, bar); c.fillRect(0, H - bar, VW, bar);
    if (dk > 0.01) { c.fillStyle = 'rgba(0,0,0,' + dk.toFixed(3) + ')'; c.fillRect(0, 0, VW, H); }
  }
  /* paint the next set a little in every frame, let go of the ones that are over */
  function ahead(F, t, ms, key) {
    size(); for (const k in SETS) if (!F.shots.some((s) => s.set === k && s.t1 > t)) delete SETS[k];
    for (const s of F.shots) if (s.t1 > t && !(SETS[s.set] && SETS[s.set].done)) { prep(s.set, ms, key); return; }
  }
  const ready = (F, t) => F.shots.every((s) => t < s.t0 || t >= s.t1 || (SETS[s.set] && SETS[s.set].done));   // everything painted that the picture at t needs?
  function free() { for (const k in SETS) delete SETS[k]; }
  function close() { free(); for (const k in SH) { SH[k].canvas.width = SH[k].canvas.height = 0; delete SH[k]; } }
  return { picture, sounds, ahead, ready, close, INTRO, END, test: { prep, SETS, Px, rangeArt, sheet, man, act, walk, kitty, kact, trot, manBack, kittyBack, fire, meat, pouch, K0, C0, SIT, CURL, LOAF, STRETCH, STEELK, W: () => W } };
})();

/* the start: skipped by a tap or a key (see boot). replay: from the Story button, back to the menu afterwards */
function startStory(replay) {
  state = 'story'; Story.t = 0; Story.done = false; Story.replay = !!replay; showScreen(null);
  sfx('setSong', 'title'); sfx('ambience', 'forest'); Film.ahead(Film.INTRO, 0, null, 'mista0');   // the clouds still cover the screen: time to paint the land before sunrise (its sunny half follows in small steps)
}
function endStory() {
  if (Story.done || (Trans.active && Trans.blocking)) return;   // not while the clouds still cover the screen: that transition would be refused and the story would hang
  Story.done = true;
  if (Story.replay) { cloudTransition(() => { Film.close(); sfx('setSong', 'title'); sfx('ambience', null); toMenu(); }, { quick: true }); return; }
  save.introSeen = true; persist(); cloudTransition(() => { Film.close(); startLevel(0); }, { quick: true });
}
function renderStory(c, dt) {
  const F = Film[Story.film || 'INTRO'], a = Story.t;
  if (!Story.hold && (Story.done || !(Trans.active && Trans.blocking))) { Story.t += dt; if (!Story.done) Film.sounds(F, a, Story.t); }
  Film.picture(F, c, Story.t); Film.ahead(F, Story.t, 4);
  if (Story.t > F.len && !Story.hold) endStory();
}

/* the ending: called when Kitty has purred after the last boss. The game fades to black for 0.6 s, then the film runs; its last picture stays alive behind the result page */
function startEnding() {
  G.phase = 'ending'; G.phaseT = 0; Msg.clear(); sfx('setBoss', false); sfx('setSong', 'title');
  const E = G.ending = { t: 0, skip: false, over: 0, on: false }, skip = () => { if (E.t > 0.8 && state === 'play') E.skip = true; };
  window.addEventListener('pointerdown', skip); window.addEventListener('keydown', skip);
  E.off = () => { window.removeEventListener('pointerdown', skip); window.removeEventListener('keydown', skip); };
  const watch = setInterval(() => { // gone to another screen: let the canvases go (unless the story or a new ending needs them)
    const mine = G && G.ending === E; if (mine && (state === 'play' || state === 'paused' || state === 'result')) return;
    clearInterval(watch); E.off(); if (state !== 'story' && (mine || !(G && G.ending))) Film.close();
  }, 1000);
}
function updateEnding(dt) {
  const E = G.ending, F = Film.END, a = E.t - 0.6; E.t += dt;
  if (!E.on) { // the game fades to black; a slow phone stays in the dark a moment longer, until the first land is painted
    Film.ahead(F, 0, E.t < 0.5 ? 8 : 20); if (E.t < 0.6) return;
    if (!Film.ready(F, 0)) { E.t = 0.599; return; } E.on = true;
  }
  if (E.t - 0.6 < F.len && !E.skip) { Film.sounds(F, a, E.t - 0.6); return; }
  E.off(); E.t = 0.6 + F.len; E.over = T; Film.ahead(F, F.len, 0); sfx('setSong', 'title'); sfx('ambience', 'forest'); finishLevel(true);
}
function renderEnding(c, E) { const t = E.t - 0.6 + (E.over ? T - E.over : 0); Film.picture(Film.END, c, t); if (state === 'play') Film.ahead(Film.END, t, 4); }

if (window.KP_TEST) window.KPS = {
  Film, Story,
  /* show one second of a film and hold it there */
  intro(sec) { if (state !== 'story') startStory(true); Story.film = null; Story.hold = true; Story.t = sec; }, go() { Story.hold = false; },
  ending(sec) { if (state !== 'story') startStory(true); Story.film = 'END'; Story.hold = true; Story.t = sec; },
  /* how long the single steps of painting a set take: [longest ms, whole ms, steps] */
  steps(name) { delete Film.test.SETS[name]; const q = []; let n = 0; do { const a = performance.now(); Film.test.prep(name, 1e-9); q.push(performance.now() - a); } while (!Film.test.SETS[name].done && n++ < 1e5); const s = q.reduce((a, b) => a + b, 0); return [Math.max(...q).toFixed(1), s.toFixed(0), q.length, q.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 5).map((v) => v[1] + ':' + v[0].toFixed(1)).join(' ')]; },
  /* a drawing under a magnifying glass */
  over(w, h, z) { const cv = document.createElement('canvas'); cv.width = w * z; cv.height = h * z; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99;background:#222;width:' + w * z / DPR + 'px;height:' + h * z / DPR + 'px'; cv.id = 'strip'; const o = document.getElementById('strip'); if (o) o.remove(); document.body.appendChild(cv); return cv.getContext('2d'); },
  look(fn, w, h, z, bg) { const a = mkCanvas(w, h), x = a.getContext('2d'); x.fillStyle = bg || '#7d8a72'; x.fillRect(0, 0, w, h); fn(x, Film.test); const q = this.over(w, h, z); q.imageSmoothingEnabled = false; q.drawImage(a, 0, 0, w * z, h * z); },
  /* many moments of a film on one page: name 'INTRO' or 'END', the seconds, how many side by side; crop: [x, y, w, h] of the screen in units */
  strip(name, times, cols, crop, page) {
    const [X, Y, w0, h0] = crop || [0, 0, VW, H], [pw, ph] = page || [innerWidth, innerHeight], w = pw / cols, h = w * h0 / w0, x = this.over(pw, ph, DPR); x.setTransform(DPR, 0, 0, DPR, 0, 0); x.font = '10px sans-serif'; c.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0); const t0 = performance.now(), ms = []; x.imageSmoothingEnabled = !crop;
    times.forEach((t, i) => { const a = performance.now(); Film.picture(Film[name], c, t); ms.push(+(performance.now() - a).toFixed(1)); const q = DPR * SCALE; x.drawImage(cvs, X * q, Y * q, w0 * q, h0 * q, (i % cols) * w, Math.floor(i / cols) * h, w - 2, h - 2); x.fillStyle = '#ff0'; x.fillText(t.toFixed(2), (i % cols) * w + 3, Math.floor(i / cols) * h + 10); });
    return ms;
  }
};
