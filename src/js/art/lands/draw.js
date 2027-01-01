/* art/lands/draw.js: draws a land behind and in front of the fight */

/* ---------- drawing a land into the buffer ---------- */
function drawLayer(b, L, camX, Y, W, M) {
  const P = L.P, off = Math.floor(camX * L.f + T * L.drift) - M, x0 = -(((off % P) + P) % P), y = L.y0 - Y;
  for (let x = x0; x < W; x += P) b.drawImage(L.cv, x, y);
  if (L.props) for (let x = x0 - P; x < W + P; x += P) for (const p of L.props) { const px = x + p.x; if (px > -40 && px < W + 40) drawProp(b, p, px, p.y - Y); }
}
function drawCelestial(b, th, x, y) {
  const S = th.cel;
  const g = b.createRadialGradient(x, y, S.r * 0.6, x, y, S.hr);
  g.addColorStop(0, rgba(S.halo, S.ha)); g.addColorStop(0.5, rgba(S.halo, S.ha * 0.3)); g.addColorStop(1, rgba(S.halo, 0));
  b.fillStyle = g; b.fillRect(x - S.hr, y - S.hr, S.hr * 2, S.hr * 2);
  spr(b, x, y, 1);
  disc(0, 0, S.r + 1, S.rim); disc(-0.5, -0.5, S.r, S.col);
  if (S.moon && !S.cut) { disc(-4, -3, 3, S.rim); disc(4, 3, 2.4, S.rim); disc(-1, 6, 1.6, S.rim); dot(6, -5, S.rim); }
  if (S.cut) disc(3.5, -2.5, S.r, S.cut);
}
function drawSceneBack(b, th, camX) {
  const W = WB.w, M = WB.M, Y = VIEW_Y0 - M;
  for (let x = 0; x < W; x += th.skyCv.width) b.drawImage(th.skyCv, x, SKY_Y0 - Y);
  if (th.starCv) {
    const P = th.starCv.width, off = Math.floor(camX * 0.02);
    for (let x = -(((off % P) + P) % P); x < W; x += P) b.drawImage(th.starCv, x, SKY_Y0 - Y);
    for (let i = 0; i < 7; i++) { const a = Math.sin(T * 1.7 + i * 2.1); if (a < 0.55) continue; const x = Math.round(hash(i * 3.1) * W), y = Math.round(SKY_Y0 + Math.pow(hash(i * 7.7), 1.6) * 130 - Y); b.fillStyle = '#f3f0e4'; b.fillRect(x, y, 1, 1); b.fillStyle = 'rgba(200,208,224,.6)'; b.fillRect(x - 1, y, 3, 1); b.fillRect(x, y - 1, 1, 3); }
  }
  if (th.cel) drawCelestial(b, th, Math.round(M + (W - 2 * M) * th.cel.x), Math.round(th.cel.y - Y));
  if (th.cloudL) drawLayer(b, th.cloudL, camX, Y, W, M);
  for (const L of th.L) drawLayer(b, L, camX, Y, W, M);
  drawLayer(b, th.groundL, camX, Y, W, M);
}
function drawSceneFront(b, th, camX, amb) {
  const Y = VIEW_Y0 - WB.M;
  if (amb) drawAmbient(b, amb, Y, th);
  drawLayer(b, th.foreL, camX, Y, WB.w, WB.M);
}
/* gentle vignette on the main canvas (hi-res) */
function vignette(c, a) {
  if (!a) return;
  const g = c.createRadialGradient(VW / 2, H * 0.55, H * 0.35, VW / 2, H * 0.55, Math.max(VW, H) * 0.75);
  g.addColorStop(0, 'rgba(10,8,12,0)'); g.addColorStop(1, 'rgba(10,8,12,' + a + ')');
  c.fillStyle = g; c.fillRect(0, 0, VW, H);
}
