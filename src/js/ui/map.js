/* ui/map.js: the world map: a long scroll with the ten lands */

/* ---------- level select ---------- */
function buildLevels() {
  const top = Math.min(save.unlocked, LEVELS.length) - 1;   // the knight waits on the newest land
  MapS.sel = top; MapS.d0 = MapS.d1 = landD(top); MapS.t = 1; MapS.follow = true; MapS.tx = MapS.vx = clamp(MAP_PTS[MAP_AT[top]][0] - MAPW / 2, 0, mapMaxV); prebuildLand(top);
  mapAria(); refreshCoins();
  if (save.coins >= 300) award('rich');
}
function mapAria() { $('map').setAttribute('aria-label', lang('mapLabel') + ' ' + LEVELS.map((L, i) => langName(L.name) + ', ' + (i + 1 > save.unlocked ? lang('locked') : lang('stars', { n: save.stars[i] || 0 }))).join('. ')); }
/* ---------- the world map: a long parchment scroll of the Northern Journey. The view follows the knight; drag it to look
   around or tap the arrows at its edges. Tap a land to walk there (0.6 s), tap it again or press Begin ---------- */
const MAPW = 300, MAPH = 120, MAP_FULL = 640;   // the view, and the whole scroll
const MAP_LANDS = [[34, 92], [92, 72], [150, 96], [208, 70], [266, 94], [324, 70], [382, 94], [440, 72], [498, 94], [574, 76]];
const MAP_PTS = [], MAP_AT = [];   // the winding road: the lands with a bend between each two
MAP_LANDS.forEach((p, i) => { if (i) { const q = MAP_LANDS[i - 1]; MAP_PTS.push([(p[0] + q[0]) / 2 + (i % 2 ? 4 : -4), (p[1] + q[1]) / 2 + (i % 2 ? 7 : -7)]); } MAP_AT.push(MAP_PTS.length); MAP_PTS.push(p); });
const MapS = { buf: null, len: null, sel: 0, d0: 0, d1: 0, t: 1, vx: 0, tx: 0, follow: true };
function mapLens() { if (!MapS.len) { const L = [0]; for (let i = 1; i < MAP_PTS.length; i++) L.push(L[i - 1] + Math.hypot(MAP_PTS[i][0] - MAP_PTS[i - 1][0], MAP_PTS[i][1] - MAP_PTS[i - 1][1])); MapS.len = L; } return MapS.len; }
function mapPoint(d) { const L = mapLens(); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = clamp((d - L[i - 1]) / (L[i] - L[i - 1]), 0, 1), a = MAP_PTS[i - 1], b = MAP_PTS[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
const landD = (i) => mapLens()[MAP_AT[i]], mapCur = () => lerp(MapS.d0, MapS.d1, easeInOut(MapS.t)), mapMaxV = MAP_FULL - MAPW;
function beginLevel(i) { sfx('ui'); cloudTransition(() => (i === 0 && !save.introSeen ? startStory() : startLevel(i)), { quick: true }); }
function prebuildLand(i) { setTimeout(() => { try { if (state === 'levels' && MapS.sel === i) buildTheme(LEVELS[i].theme); } catch (e) { console.error(e); } }, 700); }   // paint it while the map shows
function mapGo(i) {
  if (i < 0 || i >= LEVELS.length || Trans.blocking) return;
  if (i + 1 > save.unlocked) { sfx('ui'); return; }                                  // locked: a dull knock
  if (i === MapS.sel && MapS.t >= 1) { beginLevel(i); return; }
  sfx('step'); MapS.d0 = mapCur(); MapS.d1 = landD(i); MapS.t = 0; MapS.sel = i; MapS.follow = true; prebuildLand(i);
}
function landArt(i, x, y) {
  if (i === 0) {          // Misty Woods: pines in the mist
    for (const [dx, dy, h] of [[-15, -4, 14], [-7, -9, 18], [3, -7, 16], [12, -3, 13], [-2, 0, 12]]) { const tx = x + dx, ty = y + dy; poly([tx, ty - h, tx - 6, ty, tx + 6, ty], '#3f5a38'); poly([tx, ty - h, tx + 6, ty, tx + 1, ty], '#56744b'); rect(tx - 1, ty, 2, 2, '#5a4330'); }
    for (let j = 0; j < 3; j++) rect(x - 20 + j * 10, y - 9 + j * 3, 11, 1, 'rgba(245,244,238,.75)');
  } else if (i === 1) {   // Harvest Village: cottages, fields and a windmill
    for (const hx of [x - 19, x - 6]) { const hy = hx < x - 10 ? y : y - 2; rect(hx, hy - 8, 11, 8, '#d9c7a0'); poly([hx - 2, hy - 8, hx + 5.5, hy - 14, hx + 13, hy - 8], '#8a3b33'); rect(hx + 4, hy - 5, 3, 5, '#5a4330'); dot(hx + 8, hy - 6, '#e8c870'); }
    poly([x + 8, y, x + 10, y - 20, x + 15, y - 20, x + 17, y], '#d8c9a4'); rect(x + 11, y - 5, 3, 5, '#5a4330');
    const a = T * 1.6; for (let q = 0; q < 4; q++) line(x + 12, y - 20, x + 12 + Math.cos(a + q * 1.5708) * 10, y - 20 + Math.sin(a + q * 1.5708) * 10, '#6b4f36');
    rect(x - 30, y + 1, 10, 3, '#cfa64e'); rect(x + 20, y, 9, 3, '#b9a05a');
  } else if (i === 2) {   // Stone Keep: walls, two towers and a red flag
    rect(x - 14, y - 18, 28, 18, '#8e8c90'); rect(x - 14, y - 18, 28, 2, '#a9a7ab'); for (let j = 0; j < 7; j++) rect(x - 14 + j * 4, y - 21, 2, 3, '#8e8c90');
    rect(x - 20, y - 26, 8, 26, '#7c7a80'); rect(x + 12, y - 26, 8, 26, '#7c7a80');
    poly([x - 21, y - 26, x - 16, y - 34, x - 11, y - 26], '#5e3a5a'); poly([x + 11, y - 26, x + 16, y - 34, x + 21, y - 26], '#5e3a5a');
    rect(x - 3, y - 9, 6, 9, '#2a2420'); dot(x - 17, y - 18, '#2a2420'); dot(x + 15, y - 18, '#2a2420');
    line(x + 16, y - 34, x + 16, y - 40, '#4a3a2a'); rect(x + 17, y - 40, 5, 3, Math.sin(T * 5) > 0 ? '#8a3b33' : '#9a4a3e');
  } else if (i === 3) {   // Frozen Pass: two snowy peaks and a pine
    poly([x - 22, y, x - 10, y - 24, x + 2, y], '#8a96a6'); poly([x - 10, y - 24, x - 5, y - 16, x - 15, y - 16], '#f2f6f8');
    poly([x - 2, y, x + 10, y - 20, x + 22, y], '#77849a'); poly([x + 10, y - 20, x + 14, y - 14, x + 6, y - 14], '#f2f6f8');
    rect(x - 4, y - 2, 8, 2, '#eef3f6'); poly([x + 19, y - 13, x + 15, y, x + 23, y], '#3f5a48'); dot(x + 18, y - 9, '#eef3f6');
  } else if (i === 4) {   // Ice Caves: a cave mouth in blue ice with icicles
    poly([x - 20, y, x - 14, y - 18, x, y - 24, x + 14, y - 18, x + 20, y], '#9ab4c4'); poly([x - 20, y, x - 14, y - 18, x - 6, y - 21, x - 10, y], '#b8d0dc');
    poly([x - 9, y, x - 8, y - 10, x, y - 14, x + 8, y - 10, x + 9, y], '#2a3a48');
    for (const ix of [-6, -2, 3, 6]) poly([x + ix - 1, y - 12 + Math.abs(ix) * 0.4, x + ix + 1, y - 12 + Math.abs(ix) * 0.4, x + ix, y - 7], '#e4f4fa');
    rect(x - 14, y - 14, 3, 1, '#e8f4f8'); dot(x + 12, y - 10, '#e8f4f8');
  } else if (i === 5) {   // Haunted Crypt: a mausoleum, gravestones and a ghost
    for (const [gx, gh] of [[-21, 7], [-16, 5], [16, 6], [21, 8]]) { rect(x + gx - 2, y - gh, 4, gh, '#8e8890'); rect(x + gx - 1, y - gh - 1, 2, 1, '#8e8890'); }
    rect(x - 10, y - 14, 20, 14, '#7c7680'); poly([x - 13, y - 14, x, y - 22, x + 13, y - 14], '#6a6470'); rect(x - 3, y - 9, 6, 9, '#2a2430'); rect(x - 8, y - 13, 2, 13, '#8a848e'); rect(x + 6, y - 13, 2, 13, '#8a848e');
    const gy = y - 27 + Math.round(Math.sin(T * 2) * 1.5); rect(x + 13, gy, 4, 4, 'rgba(226,240,230,.85)'); dot(x + 12, gy + 4, 'rgba(226,240,230,.6)'); dot(x + 14, gy + 1, '#3a4440'); dot(x + 16, gy + 1, '#3a4440');
  } else if (i === 6) {   // Misty Swamp: still water, a dead tree, reeds and fog
    oval(x, y - 1, 18, 3, '#7a9088'); line(x - 12, y - 2, x - 3, y - 2, '#a8bcb4');
    line(x - 6, y - 2, x - 7, y - 22, '#4a4436'); line(x - 7, y - 16, x - 13, y - 21, '#4a4436'); line(x - 7, y - 12, x - 1, y - 17, '#4a4436'); line(x - 13, y - 21, x - 13, y - 17, '#6a7a4a');
    for (const rx of [8, 11, 14, 17]) line(x + rx, y - 1, x + rx + 1, y - 10 - (rx % 3) * 2, '#5a6a3a'); rect(x + 11, y - 14, 2, 4, '#6a4a2a');
    rect(x - 22, y - 8, 14, 1, 'rgba(240,244,236,.75)'); rect(x + 2, y - 5, 18, 1, 'rgba(240,244,236,.75)');
  } else if (i === 7) {   // Burning Forest: charred pines with flames and smoke
    for (const [dx, h] of [[-12, 16], [-3, 20], [7, 15], [15, 12]]) { const tx = x + dx; poly([tx, y - h, tx - 5, y, tx + 5, y], '#3a2a26'); rect(tx - 1, y, 2, 2, '#2a1e1a'); }
    for (const [dx, h] of [[-3, 20], [15, 12]]) { const tx = x + dx, fl = Math.round(Math.sin(T * 9 + dx) * 1.5); poly([tx - 3, y - h + 7, tx + fl, y - h - 4, tx + 3, y - h + 7], '#d8642a'); dot(tx, y - h + 2, '#f6c06a'); }
    for (let j = 0; j < 3; j++) { const a = (T * 0.4 + j / 3) % 1; rect(x - 4 + a * 8, y - 26 - a * 12, 2, 2, 'rgba(96,84,80,' + (0.6 * (1 - a)).toFixed(2) + ')'); }
  } else if (i === 8) {   // Volcano Forge: a smoking volcano, lava and a forge hut
    poly([x - 22, y, x - 5, y - 26, x + 5, y - 26, x + 22, y], '#5a4440'); poly([x - 22, y, x - 5, y - 26, x - 2, y - 26, x - 12, y], '#6e5650');
    rect(x - 5, y - 27, 10, 2, '#e0702a'); line(x - 2, y - 25, x - 8, y - 12, '#e0702a'); line(x + 2, y - 25, x + 6, y - 14, '#c8501e');
    for (let j = 0; j < 3; j++) { const a = (T * 0.5 + j / 3) % 1; disc(x + a * 6, y - 30 - a * 14, 1.5 + a * 2.5, 'rgba(110,100,96,' + (0.6 * (1 - a)).toFixed(2) + ')'); }
    rect(x + 14, y - 7, 9, 7, '#4a3a34'); poly([x + 13, y - 7, x + 18.5, y - 11, x + 24, y - 7], '#3a2a26'); rect(x + 16, y - 4, 3, 4, '#f0a040');
  } else {                // Shadow Castle: the dark castle under a storm cloud
    rect(x - 14, y - 16, 28, 16, '#3e3848'); for (let j = 0; j < 7; j++) rect(x - 14 + j * 4, y - 19, 2, 3, '#3e3848');
    rect(x - 21, y - 30, 8, 30, '#332e3c'); rect(x + 13, y - 30, 8, 30, '#332e3c'); rect(x - 4, y - 38, 8, 38, '#2a2632');
    poly([x - 22, y - 30, x - 17, y - 39, x - 12, y - 30], '#1e1a24'); poly([x + 12, y - 30, x + 17, y - 39, x + 22, y - 30], '#1e1a24'); poly([x - 5, y - 38, x, y - 48, x + 5, y - 38], '#1e1a24');
    rect(x - 3, y - 9, 6, 9, '#120f16'); dot(x - 17, y - 22, '#b080e0'); dot(x + 16, y - 22, '#b080e0'); dot(x, y - 30, '#b080e0');
    line(x, y - 48, x, y - 54, '#2a2632'); rect(x + 1, y - 54, 5, 3, Math.sin(T * 5) > 0 ? '#5a2a7a' : '#6a3a8a');
    oval(x + 4, y - 60, 16, 4, '#6a6276'); oval(x - 6, y - 58, 10, 3, '#5a5266'); if (Math.sin(T * 1.3) > 0.97) line(x + 10, y - 57, x + 6, y - 46, '#f0e8ff');
  }
}
function paintMap(b) {
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.fillStyle = '#e6d6ae'; b.fillRect(0, 0, MAP_FULL, MAPH); spr(b, 0, 0, 1);
  for (let i = 0; i < 360; i++) dot((hash(i) * MAP_FULL) | 0, (hash(i + 400) * MAPH) | 0, i % 3 ? '#dccb9f' : '#d0bd8e');      // parchment grain
  oval(28, 52, 30, 9, '#dac99e'); oval(132, 40, 36, 9, '#dac99e'); oval(420, 30, 30, 8, '#dac99e'); oval(540, 44, 24, 8, '#d6c094');    // hills
  for (let x = 84; x < 126; x++) dot(x, 30 + Math.round(Math.sin(x / 7) * 3) + ((x - 84) >> 1), '#93a6a8');                  // a little river
  for (const [mx, my, s] of [[186, 44, 0.9], [212, 36, 1.3], [240, 46, 1], [266, 34, 1.15], [294, 44, 0.85]]) {               // the northern mountains
    poly([mx - 10 * s, my, mx, my - 13 * s, mx + 10 * s, my], '#cdb98c'); line(mx, my - 13 * s, mx + 10 * s, my, '#b49e70'); poly([mx, my - 13 * s, mx + 3 * s, my - 9 * s, mx - 3 * s, my - 9 * s], '#f4ecd6');
  }
  for (let j = 0; j < 9; j++) rect(352 + j * 7, 36 + (j % 3) * 4, 4, 1, '#a3ae96');                                                // marsh
  oval(392, 50, 12, 3, '#b8c4b4'); rect(384, 49, 6, 1, '#d4ddd0');
  for (let j = 0; j < 5; j++) { const sx = 470 + j * 12, sy = 40 + (j % 2) * 6; line(sx, sy, sx + 4, sy - 5, '#b28a62'); }               // scorched land
  spr(b, 18, 20, 1); disc(0, 0, 8, '#dccb9f'); b.fillStyle = '#9a7a52'; ringAbs(b, 18, 20, 8); spr(b, 18, 20, 1); poly([0, -10, 2, 0, 0, 2, -2, 0], '#7a2e27'); poly([0, 10, 2, 0, 0, -2, -2, 0], '#7a5a3a'); line(-7, 0, 7, 0, '#7a5a3a');   // compass: north
  spr(b, 0, 0, 1);
  const L = mapLens(); for (let d = 0; d < L[L.length - 1]; d += 5) { const p = mapPoint(d); rect(Math.round(p[0]) - 1, Math.round(p[1]), 2, 1, '#7a5a3a'); }
  LEVELS.forEach((Lv, i) => {
    const p = MAP_PTS[MAP_AT[i]], locked = i + 1 > save.unlocked; b.globalAlpha = locked ? 0.38 : 1; landArt(i, p[0], p[1] - 8); b.globalAlpha = 1;
    if (locked) { const x = p[0], y = p[1] - 24; rect(x - 4, y, 8, 6, '#3a3532'); rect(x - 3, y - 4, 1, 4, '#2a2624'); rect(x + 2, y - 4, 1, 4, '#2a2624'); rect(x - 2, y - 5, 4, 1, '#2a2624'); dot(x, y + 2, '#c9a24e'); }
  });
  const d = mapCur(), q = mapPoint(d), moving = MapS.t < 1, face = moving && MapS.d1 < MapS.d0 ? -1 : 1, ph = T * 10, s0 = LOOKS.hero.s;
  if (save.stars[LEVELS.length - 1] > 0) { const k = mapPoint(d - face * 12); drawCat(b, { x: k[0], y: k[1], face, state: moving ? 'run' : 'sit', anim: T * 0.4, t: 0, s: 0.6 }); }   // Kitty walks along once she is home
  LOOKS.hero.s = 0.6; shadowAt(b, q[0], 6, q[1]);
  drawKnight(b, q[0], q[1], face, moving ? { feet: [Math.sin(ph) * 4, -Math.max(0, Math.cos(ph)) * 3, -Math.sin(ph) * 4, -Math.max(0, -Math.cos(ph)) * 3], cape: 0.5, weapon: 'sword', arm: 0.85, reach: 0.75, wpn: -1.1 }
    : { cape: 0.25 + Math.sin(T * 2) * 0.1, weapon: 'sword', arm: 0.35, wpn: -1.45, reach: 0.7 }, heroSword());
  LOOKS.hero.s = s0;
}
function drawMap(dt) {
  const cv = $('map'), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  const pw = Math.round(w * DPR * uiZoom), ph = Math.round(h * DPR * uiZoom); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  if (!MapS.buf) MapS.buf = mkCanvas(MAP_FULL, MAPH);
  MapS.t = Math.min(1, MapS.t + dt / 0.6);
  if (MapS.follow) MapS.tx = clamp(mapPoint(mapCur())[0] - MAPW / 2, 0, mapMaxV);   // keep the knight in view
  MapS.vx = clamp(lerp(MapS.vx, MapS.tx, 1 - Math.exp(-dt * 7)), 0, mapMaxV);
  paintMap(MapS.buf.getContext('2d'));
  const g = cv.getContext('2d'), k = pw / MAPW, ox = Math.round(-MapS.vx * k);
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, pw, ph); g.drawImage(MapS.buf, ox, 0, Math.round(MAP_FULL * k), ph);
  g.textAlign = 'center'; g.textBaseline = 'top';
  LEVELS.forEach((L, i) => {   // names and earned stars, drawn sharp at full resolution
    const p = MAP_PTS[MAP_AT[i]], x = p[0] * k + ox, y = (p[1] + 3) * k, locked = i + 1 > save.unlocked, st = save.stars[i] || 0;
    if (x < -70 * k || x > pw + 70 * k) return;
    g.font = Math.round(8 * k) + 'px "Jacquarda Bastarda 9", Georgia, serif'; g.fillStyle = locked ? 'rgba(94,36,29,.45)' : i === MapS.sel ? '#7a2e27' : '#5e241d'; g.fillText(langName(L.name), x, y);
    for (let s = 0; s < 3; s++) {
      const sx = x + (s - 1) * 7 * k, sy = y + 13 * k, r = 2.6 * k; g.fillStyle = s < st ? '#c9a24e' : 'rgba(90,77,61,.45)'; g.beginPath();
      for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + (j * Math.PI) / 5, rr2 = j % 2 ? r * 0.45 : r; g.lineTo(sx + Math.cos(a) * rr2, sy + Math.sin(a) * rr2); }
      g.closePath(); g.fill();
    }
  });
  const arrow = (x, dir) => { const cy = ph / 2, s = 6 * k; g.fillStyle = 'rgba(94,36,29,' + (0.55 + 0.25 * Math.sin(T * 4)).toFixed(3) + ')'; g.beginPath(); g.moveTo(x, cy); g.lineTo(x + dir * s, cy - s); g.lineTo(x + dir * s, cy + s); g.closePath(); g.fill(); };
  if (MapS.vx > 2) arrow(3 * k, 1);                // more of the map to the west / east
  if (MapS.vx < mapMaxV - 2) arrow(pw - 3 * k, -1);
}
