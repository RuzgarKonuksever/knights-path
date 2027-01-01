/* ui/drawing.js: letters with an outline, numbers, medallions, plates, small icons */

/* ---------- small drawing helpers ---------- */
/* the font joins "fi" into a sign that reads like an A ("Aght"): an invisible character keeps the letters apart, on every canvas */
for (const fn of ['fillText', 'strokeText', 'measureText']) {
  const P = CanvasRenderingContext2D.prototype, draw = P[fn]; P[fn] = function (t, ...at) { return draw.call(this, typeof t === 'string' ? t.replace(/f(?=[fil])/g, 'f\u200c') : t, ...at); };
}
/* numbers use their own font (Germania One: old, but every digit is easy to tell apart); it only has digits, so words stay Pixelify Sans */
const numFont = (px) => '400 ' + px + 'px "Germania One", "Pixelify Sans", monospace';
function outNum(c, txt, x, y, col, align, size) { c.font = numFont(size || 16); c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.lineWidth = 3.4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(18,12,8,.92)'; c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); return c.measureText(txt).width; }
function outlined(c, txt, x, y, col, align, size) {      // col 'vip': gold, 'admin': polished steel
  c.font = '700 ' + (size || 11) + 'px "Germania One", "Pixelify Sans", monospace'; c.textAlign = align || 'left'; c.textBaseline = 'middle';
  const k = size || 11; c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = col === 'admin' ? '#050607' : col === 'vip' ? '#3a1f02' : 'rgba(18,12,8,.9)'; c.strokeText(txt, x, y);
  if (col === 'vip') { const g = c.createLinearGradient(0, y - k * 0.5, 0, y + k * 0.5); g.addColorStop(0, '#fff6b8'); g.addColorStop(0.5, '#ffcf2e'); g.addColorStop(1, '#e8a018'); c.fillStyle = g; } else c.fillStyle = col === 'admin' ? steelInk(c, y - k * 0.42, y + k * 0.42) : col; c.fillText(txt, x, y);
}
function steelInk(c, y0, y1) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#ffffff'); g.addColorStop(0.46, '#cdd6dd'); g.addColorStop(0.54, '#7f8a94'); g.addColorStop(1, '#e2e8ed'); return g; }
function medallion(c, x, y, r, who) {
  c.fillStyle = '#16110d'; circ(c, x, y, r + 3); c.fillStyle = '#8f7240'; circ(c, x, y, r + 1.8); c.fillStyle = '#5e4a2a'; circ(c, x, y, r + 0.8);
  c.fillStyle = '#2c241d'; circ(c, x, y, r - 0.2);
  c.save(); c.beginPath(); c.arc(x, y, r - 0.5, 0, Math.PI * 2); c.clip(); drawPortrait(c, who, x - r + 1, y - r + 2, (r - 1) * 2); c.restore();
  c.strokeStyle = 'rgba(236,212,150,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r + 1.3, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
}
const iconCoin = () => pixIcon('coin', 9, 9, () => { oval(4.5, 4.5, 4, 4.3, '#6e5222'); oval(4.3, 4.3, 3.3, 3.5, '#cfa64e'); dot(3, 2, '#f0d890'); dot(2, 3, '#f0d890'); dot(5, 6, '#a8822f'); });
const iconArrow = () => pixIcon('arrow', 13, 13, () => { line(2, 11, 9, 4, '#6e5236', 2); line(3, 10, 9, 4, '#d2b080'); poly([7, 2, 13, 0, 11, 6], '#e2e7e8'); line(8, 2, 12, 1, '#ffffff'); line(0, 10, 2, 8, '#b04a3e', 2); line(3, 13, 5, 11, '#e6dcc4', 2); });
const iconFlask = () => pixIcon('flask', 11, 14, () => {
  rect(4, 0, 3, 2, '#7a5a3a'); rect(3, 2, 5, 3, '#2a201a'); rect(4, 2, 3, 3, '#cfc8b6');
  disc(5.5, 9, 4.6, '#2a201a'); disc(5.5, 9, 3.7, '#cfc8b6'); oval(5.5, 10.2, 3.4, 2.6, '#a8463c'); rect(3, 8, 5, 1, '#c8604e'); dot(3, 6, '#f6f0e4'); dot(4, 5, '#f6f0e4');
});
/* the special effect of the sword or bow he carries: only then there is a button and a number for it. It is the one of the weapon in hand, dim when that has none or nothing is left */
const pwShown = () => !!pwGear() && !(G && G.noFx);
const pwState = (h) => { const id = h.weapon ? pwHand(h) : '', left = (G && G.hero ? G.fxN : FX_USES)[id ? h.weapon : heroSword().fx ? 'sword' : 'bow']; return { id: id || pwGear(), left, on: !!id && left > 0 && !(G && G.hero && pwWait(h) > 0), wait: id && left > 0 && G && G.hero ? pwWait(h) : 0, lit: !!(h.lit && h.lit[h.weapon] && id), gone: h.unseen > 0 ? h.unseen / FX.shade.time : 0 }; };
const iconSword = (sw) => pixIcon('sword' + sw.id, 24, 24, () => swordDraw(5, 18, -0.785, sw, false));
const iconBow = (bw) => { bw = bw || heroBow(); return pixIcon('bow' + bw.id, 24, 28, () => bowDraw(8, 14, 0, 0.45, true, bw)); };
function plaque(c, x, y, txt) {
  const w = 58, h = 26;
  c.fillStyle = '#120d09'; rr(c, x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, 4); c.fill();
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#5f4632'); g.addColorStop(1, '#3d2c1f');
  c.fillStyle = g; rr(c, x - w / 2, y - h / 2, w, h, 3); c.fill();
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x - w / 2 + 5, y - 4, w - 14, 1); c.fillRect(x - w / 2 + 9, y + 6, w - 20, 1);
  c.fillStyle = 'rgba(255,230,180,.12)'; c.fillRect(x - w / 2 + 3, y - h / 2 + 2, w - 6, 1);
  c.fillStyle = '#b08d4f'; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) circ(c, x + dx * (w / 2 - 4), y + dy * (h / 2 - 4), 1.4);
  c.font = numFont(21); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#16100b'; c.fillText(txt, x, y + 2); c.fillStyle = '#ead9b0'; c.fillText(txt, x, y + 1);
}
function pennant(c, xr, y, txt) {
  c.font = '700 12px "Germania One", "Pixelify Sans", monospace';
  const w = c.measureText(txt).width + 26, x = xr - w;
  c.fillStyle = '#5a1f1b'; c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x + w, y + 2); c.lineTo(x + w, y + 30); c.lineTo(x + w * 0.75, y + 26); c.lineTo(x + w / 2, y + 31); c.lineTo(x + w * 0.25, y + 26); c.lineTo(x, y + 30); c.closePath(); c.fill();
  c.fillStyle = '#7a2e27'; c.beginPath(); c.moveTo(x + 2, y + 2); c.lineTo(x + w - 2, y + 2); c.lineTo(x + w - 2, y + 27); c.lineTo(x + w * 0.75, y + 23.5); c.lineTo(x + w / 2, y + 28); c.lineTo(x + w * 0.25, y + 23.5); c.lineTo(x + 2, y + 27); c.closePath(); c.fill();
  c.fillStyle = '#3a2a1c'; rr(c, x - 5, y - 2, w + 10, 5, 2); c.fill(); c.fillStyle = '#a8864c'; circ(c, x - 5, y + 0.5, 2.4); circ(c, x + w + 5, y + 0.5, 2.4);
  c.fillStyle = 'rgba(214,180,110,.55)'; c.fillRect(x + 2, y + 4, w - 4, 1);
  outlined(c, txt, x + w / 2, y + 14, '#efe3c8', 'center', 12);
  return x;
}
