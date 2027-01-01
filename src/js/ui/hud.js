/* ui/hud.js: hearts, coins, arrows, the timer, the boss and the combo */

/* ---------- HUD: heart bars, coins, arrows, timer, wave / boss ---------- */
function drawHUD(c) {
  if (G.hud) { G.hud(c); return; }
  const h = G.hero, top = 8, L = safe.l + 12; drawBreath(c, h);
  medallion(c, L + 15, top + 16, 15, 'knight');
  const n = Math.round(h.maxHp / HEART_HP), hs = 15;
  for (let i = 0; i < n; i++) {
    const frac = clamp((h.hp - i * HEART_HP) / HEART_HP, 0, 1); let s = hs, ox = 0, oy = 0;
    if (h.hp > 0 && h.hp <= HEART_HP && i === 0) { const b = 1 + Math.max(0, Math.sin(T * 9)) * 0.2; s = hs * b; ox = -(s - hs) * 0.55; oy = -(s - hs) * 0.5; }
    if (G.heartHit > 0 && frac > 0 && frac < 1) oy += Math.sin(T * 70) * 1.5;
    drawHeart(c, L + 37 + i * 19 + ox, top + 3 + oy, 'hero', s, frac);
  }
  const y2 = top + 34; let x2 = L + 42;
  if (!G.noCoins) { drawIcon(c, iconCoin(), x2, y2, 1.5); x2 += 11 + outNum(c, String(G.coins), x2 + 11, y2, '#f6dc94', 'left', 18) + 18; }
  drawIcon(c, iconArrow(), x2, y2, 1.25); x2 += 12 + outNum(c, String(h.arrows), x2 + 12, y2, h.arrows <= 3 ? '#f0a08e' : '#f2e8d0', 'left', 18) + 18;
  if (touchMode) outlined(c, lang(h.weapon === 'sword' ? 'hudSword' : 'hudBow'), x2 - 6, y2, '#d9c48e');
  else {   // with keys and mouse there are no buttons on the screen: the weapon in hand and the potions stand here
    drawIcon(c, h.weapon === 'sword' ? iconSword(heroSword()) : iconBow(), x2 + 4, y2, 0.85); x2 += 24;
    if (!G.noPotions) { c.globalAlpha = canDrink(h) ? 1 : 0.5; drawIcon(c, iconFlask(), x2, y2, 1.15); outNum(c, String(save.potions || 0), x2 + 10, y2, '#f2e8d0', 'left', 18); c.globalAlpha = 1; x2 += 32; }
    drawPower(c, h, x2, y2, 18, 1);
  }
  if (!G.noTimer) plaque(c, VW / 2, top + 15, String(Math.floor(G.time)));
  const right = VW - safe.r - 46, b = G.boss;
  if (b && b.showHud && !b.gone) {
    medallion(c, right - 15, top + 16, 15, b.type);
    const per = b.maxHp / 10, x0 = right - 36 - 10 * 15;
    for (let i = 0; i < 10; i++) drawHeart(c, x0 + i * 15, top + 5, 'boss', 12, clamp((b.hp - i * per) / per, 0, 1));
    outlined(c, langName(b.name), right - 36, top + 31, '#efe3c8', 'right');
  } else if (G.waveIdx >= 0 && G.phase !== 'victory' && G.phase !== 'bossIntro') {
    const txt = G.waveText ? G.waveText() : lang('wave', { w: G.waveIdx + 1, n: G.L.waves.length }), px = pennant(c, right, top, txt);
    if (G.phase === 'wave') {
      const left = G.queue.length + G.enemies.filter((e) => !e.boss).length;
      for (let i = 0; i < Math.min(left, 8); i++) { c.fillStyle = 'rgba(18,12,8,.85)'; circ(c, px + 6 + i * 8, top + 42, 3); c.fillStyle = '#c9a86a'; circ(c, px + 6 + i * 8, top + 42, 2); }
    }
  }
  drawCombo(c, VW - safe.r - 16, top + 72);
}
function drawPower(c, h, x, y, size, alpha) {   // the special effect with keys and mouse: its sign and how many are left. It pulses while the weapon is lit
  if (!pwShown()) return; const P = pwState(h); c.globalAlpha = alpha * (P.on || P.gone ? 1 : 0.45); drawIcon(c, fxIcon(P.id), x, y, P.lit || P.gone ? 1.3 + Math.sin(T * 9) * 0.14 : 1.05); if (P.wait) { c.globalAlpha = alpha; outNum(c, String(Math.ceil(P.wait)), x, y, '#f2e8d0', 'center', size); } outNum(c, String(P.left), x + 12, y, P.lit || P.gone ? PW_COL[P.id] : '#f2e8d0', 'left', size); c.globalAlpha = alpha;
}
/* the hit combo (from 5 hits): pops on every hit, a thin bar shows the time left, a broken combo fades out grey */
function drawCombo(c, x, y) {
  const k = G.cmb; if (!k) return;
  const live = k.n >= 5, n = live ? k.n : k.last; if (!live && k.fade <= 0) return;
  const p = live ? Math.max(0, 1 - k.pop / 0.18) : 0, s = 1 + p * p * 0.55, txt = String(n);
  const col = !live ? '#a39886' : n >= 30 ? '#f08a5a' : n >= 20 ? '#f2a64e' : n >= 10 ? '#f2c35a' : '#efe3c8';
  c.save(); c.globalAlpha = live ? 1 : k.fade / 0.45;
  c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(18,12,8,.92)'; c.fillStyle = col;
  c.font = numFont(Math.round(28 * s)); const w = c.measureText(txt).width;
  c.lineWidth = 4; c.strokeText(txt, x, y); c.fillText(txt, x, y);
  c.font = '700 ' + Math.round(14 * s) + 'px "Germania One", "Pixelify Sans", monospace'; c.lineWidth = 3; c.strokeText('x', x - w - 1, y); c.fillText('x', x - w - 1, y);
  if (live) { const bw = 30; c.fillStyle = 'rgba(18,12,8,.85)'; c.fillRect(x - bw - 1, y + 4, bw + 2, 4); c.fillStyle = col; c.fillRect(x - bw, y + 5, Math.round(bw * clamp(k.t / 3, 0, 1)), 2); }
  if (k.coinT > 0) {   // every 10th hit: a coin pops up with a twinkle
    const q = 1 - k.coinT / 0.8, cx = x - w - 26, cy = y - 12 - q * 14, r = 2 + Math.sin(q * Math.PI) * 4;
    c.globalAlpha = Math.min(1, k.coinT / 0.3); drawIcon(c, iconCoin(), cx, cy, 1.5);
    c.strokeStyle = '#fff6d0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx + 5 - r, cy - 5); c.lineTo(cx + 5 + r, cy - 5); c.moveTo(cx + 5, cy - 5 - r); c.lineTo(cx + 5, cy - 5 + r); c.stroke();
  }
  c.restore();
}
