/* online/arena/rain.js: the golden rain that the owner starts: 200 coins fall on the square, whoever is first at one has it */

/* ---------- the golden rain: RAIN_N coins worth RAIN_PAY each. Where and when each one falls follows from the name of the rain, so everybody sees the same ---------- */
const RAIN_N = 50, RAIN_PAY = 4, RAIN_STAY = 150, RN = { id: '', t: 0, now: 0, coins: [], off: null, got: 0, rang: false };      // RAIN_STAY: seconds until what nobody took is gone
function rainEnd() { if (RN.off) RN.off(); Object.assign(RN, { id: '', coins: [], off: null, got: 0, rang: false }); }
function rainStep() {
  const r = online() ? Net.rain() : null, now = online() ? Net.time() : 0; if (!r || !AR.room || now > r.t + RAIN_STAY * 1000) { if (RN.id) rainEnd(); return; }
  if (RN.id !== r.id) {
    rainEnd(); RN.id = r.id; RN.t = r.t; const R = rng([...r.id].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7)); R(); R();
    for (let i = 0; i < RAIN_N; i++) { let x = 500, y = 400; for (let q = 0; q < 60; q++) { x = 40 + R() * 920; y = 222 + R() * (AR_LOW - 236); if (!arIn(x, y)) break; } RN.coins.push({ x, y, at: i * 0.2 + R() * 0.3, gone: false, asked: false }); }
    RN.off = Net.rainOn(r.id, (i) => { const q = RN.coins[i]; if (q && !q.asked) q.gone = true; });
  }
  const t = RN.now = (now - r.t) / 1000, me = AR.me; if (t < 0) return; if (!RN.rang) { RN.rang = true; if (t < 3) { sfx('horn'); sfx('coin'); } }
  RN.coins.forEach((q, i) => {
    if (q.gone || t < q.at + 0.75) return; if (!q.fell) { q.fell = true; if (t < 14) { const d = Math.hypot(q.x - me.x, q.y - me.y); if (d < 260 && i % 2) sfx('coin'); } }
    if (Math.abs(q.x - me.x) > 17 || Math.abs(q.y - me.y) > 13 || AR.duel || AR.page) return; q.gone = q.asked = true;
    Net.rainTake(RN.id, i).then((ok) => { if (!ok) return; save.coins += RAIN_PAY; persist(); refreshCoins(); RN.got += RAIN_PAY; sfx('coin'); AR.pops.push({ x: q.x, y: q.y - 30, t: AR.t, s: '+' + RAIN_PAY }); });      // (a present, not 'earned')
  });
}
const rainCoin = (f) => pixIcon('rain' + f, 9, 10, () => { const w = [4, 3, 1.2, 3][f]; oval(4.5, 5, w + 0.6, 4.6, '#4a3210'); oval(4.5, 5, w, 3.9, '#e2b550'); if (f < 2) { oval(4, 4.6, w - 1.3, 2.4, '#f8e08e'); dot(3, 3, '#ffffff'); } });
function rainDraw(b, ox, oy, air) {      // air: what still falls comes over everybody, what lies there under their feet
  if (!RN.id || RN.now < 0) return; RN.coins.forEach((q, i) => {
    if (q.gone) return; const u = (RN.now - q.at) / 0.75; if (u < 0 || (u < 1) !== air) return; const x = Math.round(q.x + ox), y = Math.round(q.y + oy); if (x < -10 || x > b.canvas.width + 10) return;
    const h = u < 1 ? (1 - u * u) * 260 : Math.abs(Math.sin(Math.min(1, (u - 1) * 2) * Math.PI)) * 9 * (u < 1.5 ? 1 : 0); b.globalAlpha = 0.35; b.fillStyle = '#26162f'; b.fillRect(x - 3, y, 7, 2); b.globalAlpha = 1; b.drawImage(rainCoin(Math.floor(T * (u < 1 ? 12 : 3) + i) & 3), x - 4, y - 9 - Math.round(h));
    if (u > 1 && (T * 0.8 + i * 0.37) % 2 < 0.2) fxGlint(b, x + 2, y - 8, 2, '#fff0a0');
  });
}
function rainWords(c) {
  if (RN.id && RN.now < 0) outlined(c, lang('arRainSoon', { t: Math.floor(-RN.now / 60) + ':' + String(Math.floor(-RN.now % 60)).padStart(2, '0') }), VW / 2 + 46, 62, 'vip', 'center', 17);
  else if (RN.id && RN.now < 12) outlined(c, lang('arRainNow'), VW / 2 + 46, 62, 'vip', 'center', 18);
}
