/* art/lands/thumbs.js: a small picture of a land */

/* ---------- little scene thumbnails for the level cards ---------- */
function themeThumb(name) {
  const th = buildTheme(name);
  if (th.thumb != null) return th.thumb;
  const W = 300, Hh = 96, Y = name === 'keep' ? 170 : 204, cv = mkCanvas(W, Hh), b = cv.getContext('2d');
  for (let x = 0; x < W; x += th.skyCv.width) b.drawImage(th.skyCv, x, SKY_Y0 - Y);
  if (th.cel) drawCelestial(b, th, Math.round(W * (th.cel.x + 0.1)), clamp(th.cel.y - Y, 16, 60));
  if (th.cloudL) drawLayer(b, th.cloudL, 140, Y, W, 0);
  for (const L of th.L) drawLayer(b, L, 140, Y, W, 0);
  drawLayer(b, th.groundL, 140, Y, W, 0);
  LIGHTS.length = 0;
  try { th.thumb = cv.toDataURL(); } catch (e) { th.thumb = ''; }
  return th.thumb;
}
