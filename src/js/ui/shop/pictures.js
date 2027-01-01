/* ui/shop/pictures.js: the pictures of the things in the shop, the chest and the inventory */
function shopPaint(b, w, h, o) {   // the knight and/or Kitty in the equipped look, drawn with the game's own art
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, w, h);
  const gy = h - 3;
  if (o.kx != null) {
    shadowAt(b, o.kx, 10, gy);
    const P = { cape: 0.3 + Math.sin(T * 2.4) * 0.12, arm: 0.35, wpn: -1.45, reach: 0.7, weapon: 'sword', off: 'down', bob: Math.sin(T * 2.2) > 0.6 ? 1 : 0 };
    if (o.bow) Object.assign(P, { weapon: 'bow', bow: heroBow(), arm: 0.75, wpn: 0.15, reach: 0.8 });
    drawKnight(b, o.kx, gy, 1, P, heroSword());
  }
  if (o.cx != null) drawCat(b, { x: o.cx, y: gy, face: -1, state: 'sit', anim: T, t: 0 });
}
/* a picture of one thing for the shop, the chest and the inventory: painted once on a clear background, always on the same plain knight and cat, never on what the player wears now */
const PLAIN = { armor: 'steel', cape: 'crimson', sword: 'iron', bow: 'b1', kitty: 'none' }, THUMB_T = { 'sword:fire': 3.59, 'sword:storm': 3.96, 'sword:shade': 4.33, 'sword:ice': 3.94, 'bow:fire': 3.59, 'armor:dragon': 4.69, 'armor:storm': 5.1, 'armor:shade': 1.82, 'armor:ice': 3.46, 'armor:holy': 4.28, 'cape:flame': 1.87, 'cape:night': 4.19, 'cape:gold': 2.16 };   // the moment at which an effect looks best
function shopThumb(kind, id) {
  const key = kind + ':' + id; if (SHOPV.thumbs[key]) return SHOPV.thumbs[key];
  if (kind === 'banner') { const cv = mkCanvas(BAN_W, BAN_H), T0 = T; T = 1.62; try { bannerDraw(cv.getContext('2d', { willReadFrequently: true }), id); } finally { T = T0; } return (SHOPV.thumbs[key] = cv.toDataURL()); }
  const man = kind === 'armor' || kind === 'cape', cv = mkCanvas(man ? 48 : 40, man ? 62 : 40), x = cv.getContext('2d', { willReadFrequently: true }), it = lookItem(kind, id), T0 = T; T = THUMB_T[key] || 1.3;   // (read back at once: much quicker from ordinary memory)
  try {
    if (kind === 'sword') {   // the blade itself, large and on a slant
      const len = Math.round(it.len * 1.45), a = -0.75, dx = Math.cos(a), dy = Math.sin(a); spr(x, 0, 0, 1);
      if (it.fx !== 'ice') line(5 + dx * 4, 34 + dy * 4 - 1, 5 + dx * len, 34 + dy * len - 1, it.mid, 2);
      swordDraw(5, 34, a, Object.assign({}, it, { len }), true); fxHeld(x, it, it.fx === 'ice' ? 0.35 : 0.8);
      if (it.glow && !it.fx) for (const [q, r, s] of it.sparkle ? [[30, 9, 3], [19, 18, 2], [34, 16, 2], [12, 26, 2]] : [[28, 12, 2], [16, 22, 1]]) fxGlint(x, q, r, s, it.glow);
    } else if (kind === 'bow') {
      spr(x, 0, 0, 1, { s: 1.4 }); bowDraw(17.5, 11.5, -0.6, 0.35, true, it); if (it.fx === 'ice') { for (const [q, r] of [[31, 24], [9, 27], [24, 4]]) fxFlake(x, q, r, true); fxArrow(x, 'ice', ...HELD.arrow); } else fxHeld(x, it, 0.4);
      if (it.sparkle) for (const [q, r, s] of [[29, 9, 3], [9, 6, 2], [31, 27, 2]]) fxGlint(x, q, r, s, it.glow);
    } else if (kind === 'kitty') drawCat(x, { x: 20, y: 37, face: 1, s: 1.45, state: 'sit', anim: 0.4, t: 0, gear: id });
    else { const kit = lookKit(Object.assign({}, PLAIN, { [kind]: id })); drawHuman(x, kind === 'cape' ? 22 : 20, 59, 1, { cape: kind === 'cape' ? 1.2 : 0.55, arm: 0.35, wpn: -1.2, reach: 0.7, weapon: 'sword', off: 'down' }, kit.K, kit.sword); }
  } finally { T = T0; }
  return (SHOPV.thumbs[key] = cv.toDataURL());
}
