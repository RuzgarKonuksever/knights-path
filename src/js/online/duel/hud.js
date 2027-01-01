/* online/duel/hud.js: hearts, names and signs on the screen of a 1v1 */

/* ---------- what stands on the screen ---------- */
function dlCloseUp(c, z) {   // nearer to the cats: the finished picture of the world once more, larger, the ground stays below
  const k = 1 + 1.15 * z, y = (GROUND - VIEW_Y0) * ZOOM; c.save(); c.translate(VW / 2, lerp(y, 296, z)); c.scale(k, k); c.translate(-VW / 2, -y); blitWorld(c, G.camX, 0, 0); c.restore(); vignette(c, G.th.vig); drawWeather(c, 0);
}
function dlSide(c, x, dir, h, who, name, col) {   // a portrait, hearts and a name; dir 1 to the right (mine), -1 to the left (his)
  medallion(c, x, 24, 15, who); const n = Math.round(h.maxHp / HEART_HP);
  for (let i = 0; i < n; i++) {
    const f = clamp((h.hp - i * HEART_HP) / HEART_HP, 0, 1); let s = 15, y = 11; if (h.hp > 0 && h.hp <= HEART_HP && !i) s *= 1 + Math.max(0, Math.sin(T * 9)) * 0.2; if ((h === G.hero ? G.heartHit : h.flash) > 0 && f > 0 && f < 1) y += Math.sin(T * 70) * 1.5;
    drawHeart(c, x + dir * (29.5 + i * 19) - s / 2, y - (s - 15) / 2, 'hero', s, f);
  }
  outlined(c, name, x + dir * 22, 41, col, dir > 0 ? 'left' : 'right', 13);
}
const dlLineIcon = () => pixIcon('dl-line', 13, 11, () => { const g = '#e9dcbc'; rect(0, 8, 2, 3, g); rect(3, 6, 2, 5, g); rect(6, 3, 2, 8, '#8a7f6a'); rect(9, 0, 2, 11, '#8a7f6a'); line(7, 1, 12, 6, '#d0503e'); line(12, 1, 7, 6, '#d0503e'); });
const DL_MINE = '#f6dc94', DL_HIS = '#efe3c8';
/* names over the heads; when the two stand close, his moves up a line. who: his portrait, for when he is outside the picture */
function dlNames(c, h, R, mine, his, col, who, club) {
  const at = (e) => (e.x - G.camX) * ZOOM, up = (e) => (e.y - (e.block || e.roll ? 44 : 55) - VIEW_Y0) * ZOOM, x1 = at(h), x2 = at(R), y1 = up(h); let y2 = up(R); c.font = '700 11px "Germania One", "Pixelify Sans", monospace';
  const w = (c.measureText(mine).width + c.measureText(his).width) / 2 + 6; if (Math.abs(x1 - x2) < w && Math.abs(y1 - y2) < 13) y2 = y1 - 13;
  outlined(c, mine, x1, y1, col, 'center', 11); if (R.dead || (R.unseen > 0 && who === 'rival')) return; if (x2 > 6 && x2 < VW - 6) outlined(c, his, x2, y2, club || DL_HIS, 'center', 11); else dlAway(c, x2 < 6, y2, who);
}
/* how many people are watching: an eye and a number, top middle, only when somebody does. It swells for a moment when one more comes */
const dlEyeIcon = () => pixIcon('dl-eye', 17, 11, () => { poly([0, 5.5, 4, 1.4, 8.5, 0, 13, 1.4, 17, 5.5, 13, 9.6, 8.5, 11, 4, 9.6], '#2a1e15'); poly([1.6, 5.5, 4.6, 2.5, 8.5, 1.2, 12.4, 2.5, 15.4, 5.5, 12.4, 8.5, 8.5, 9.8, 4.6, 8.5], '#efe6d0'); disc(8.5, 5.5, 3.4, '#4f7d96'); disc(8.5, 5.5, 1.7, '#17130f'); dot(7, 4, '#ffffff'); });
function dlEyes(c, D) {
  if (!(D.eyes > 0)) return; const u = clamp((T - D.eyeT) / 0.45, 0, 1), k = 1 + Math.sin(u * Math.PI) * 0.32 * (1 - u * 0.5), txt = String(D.eyes); c.save(); c.translate(VW / 2, 23); c.scale(k, k); c.font = numFont(18); const w = c.measureText(txt).width;
  drawIcon(c, dlEyeIcon(), -w / 2 - 3, 0, 1.3); outNum(c, txt, 12 - w / 2, 1, '#f2e8d0', 'left', 18); c.restore();
}
function dlHud(c) {
  const D = G.duel, h = G.hero, R = D.R, z = easeInOut(D.zoom), L = safe.l + 27, E = VW - safe.r - 61, mine = save.nick || 'Knight', p = G.phase;
  if (z > 0.01) dlCloseUp(c, z); if (z > 0.98) { if (p === 'cats') dlSkipSign(c, D); dlEyes(c, D); return; }
  c.save(); c.globalAlpha = 1 - z;
  if (p === 'fight') { drawBreath(c, h); c.globalAlpha = 1 - z; } if (p === 'fight' || p === 'cats' || p === 'intro') dlNames(c, h, R, mine, D.n, online() && Net.mine() || DL_MINE, 'rival', D.club);
  dlSide(c, L, 1, h, 'knight', mine, online() && Net.mine() || DL_MINE); dlSide(c, E, -1, R, 'rival', D.n, D.club || DL_HIS);
  drawIcon(c, iconArrow(), L + 29, 60, 1.2); const w = outNum(c, String(h.arrows), L + 40, 60, h.arrows <= 3 ? '#f0a08e' : '#f2e8d0', 'left', 17); drawIcon(c, h.weapon === 'sword' ? iconSword(heroSword()) : iconBow(), L + 58 + w, 60, 0.8);
  if (!touchMode && !G.noPotions) { c.globalAlpha = (1 - z) * (canDrink(h) ? 1 : 0.5); drawIcon(c, iconFlask(), L + 84 + w, 59, 1.1); outNum(c, String(save.potions || 0), L + 94 + w, 60, '#f2e8d0', 'left', 17); c.globalAlpha = 1 - z; }   // (on a phone the flask and the effect are buttons)
  if (!touchMode) drawPower(c, h, L + (G.noPotions ? 84 : 122) + w, 60, 17, 1 - z);
  if (D.link && !D.over && p !== 'intro' && T - D.heard > 1 && (T * 2.4 | 0) % 2) drawIcon(c, dlLineIcon(), E - 28, 62, 1.6);   // nothing heard from the other side for a second
  c.restore(); dlEyes(c, D); if (p === 'cats') dlSkipSign(c, D); else drawCombo(c, VW - safe.r - 16, 92);
}
function dlSkipSign(c, D) {   // two arrow heads, one for each player: lit when that one has seen enough of the cats
  const x = VW / 2, y = 340; c.save(); c.globalAlpha = clamp((G.phaseT - 0.5) * 3, 0, 1); c.fillStyle = 'rgba(18,13,9,.55)'; rr(c, x - 21, y - 11, 42, 22, 11); c.fill();
  chevron(c, x - 6, y, Math.PI / 2, D.skip); chevron(c, x + 6, y, Math.PI / 2, D.link ? D.skip2 : D.skip); c.restore();
}
function dlAway(c, left, y, who) {   // he is outside the picture: his portrait at the edge, on that side and as high as he is
  const x = left ? safe.l + 26 : VW - safe.r - 26; y = clamp(y + 30, 104, 196); medallion(c, x, y, 11, who); chevron(c, x + (left ? -19 : 19), y, left ? -Math.PI / 2 : Math.PI / 2, true);
}
