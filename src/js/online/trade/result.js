/* online/trade/result.js: trading: what you got, one thing after the other; trades that were cut off are finished later */
/* ---------- it is decided: what you got, one thing after the other like at the chest ---------- */
function trAfter(X, yes, got) {
  const away = AR.page !== 'trade';   // he did not want to wait for it any longer
  if (!yes) { X.work = false; X.id = ''; if (away || X.gone) { trEnd(X, 'trLeft'); if (away) trNews({ n: X.foe.n }, false); return; } trSay('trFail'); trChanged(X); trPaint(); return; }
  X.over = true; X.link.close(); if (TR === X) TR = null; TRV.mine = []; if (away) { trFree(); trNews({ n: X.foe.n }, true); return; }
  TRV.got = got; TRV.k = 0; TRV.at = 'got'; trShow();
}
function trShow() {
  const g = TRV.got[TRV.k], [kind, id] = g.key.split(':'), it = lookItem(kind, id), r = rareOf(it), N = TRV.got.length, had = g.had && copies(g.key) > 0, R = $('tr-res'); R.className = 'ch-res r' + r; R.setAttribute('style', tint(kind, it).slice(8, -1)); $('tr-ov').hidden = false; R.style.animation = 'none'; void R.offsetWidth; R.style.animation = '';
  $('tr-item').innerHTML = thumbImg(kind, id); $('tr-name').textContent = fullName(kind, it); $('tr-leg').hidden = !it.sp; $('tr-leg').textContent = lang('chestLeg'); $('tr-sub').textContent = (N > 1 ? [TRV.k + 1 + ' / ' + N] : []).concat(lang(had ? 'chestHave' : 'chestNew'), itemLines(kind, it)).join('  \u00b7  '); $('tr-sub').className = had ? '' : 'new';
  $('tr-acts').innerHTML = (had ? '<button type="button" class="btn brass small" data-tr="sell">' + lang('chestSell', { n: halfOf(it) }) + '</button>' : '') + '<button type="button" class="btn leaf small" data-tr="keep">' + lang('chestKeep') + '</button>'; sfx('chestwin', r);
}
function trNext(sell) {   // sell: only what you have more than once
  const g = TRV.got[TRV.k]; if (!g) return; const [kind, id] = g.key.split(':'); if (sell && g.had && copies(g.key)) { trLose(g.key); save.coins += sellPrice(lookItem(kind, id)); persist(); sfx('coin'); } else { ARM.sel = g.key; sfx('ui'); }
  if (++TRV.k < TRV.got.length) { trShow(); return; } $('tr-ov').hidden = true; TRV.got = []; TRV.at = ''; trFree(); arOutside();
}
/* a trade that was cut off and has been decided since: told in one line, as soon as there is a place for it */
function trNews(t, yes) { TRV.news.push(lang(yes ? 'trDoneYes' : 'trDoneNo', { n: t.n })); trTell(); }
function trTell() {
  clearTimeout(TRV.newsT); if (!TRV.news.length) return; const quiet = !Trans.blocking; if (quiet && state === 'menu') menuNote(TRV.news.shift()); else if (quiet && state === 'arena' && !AR.page && !AR.duel && !AR.card && !AR.call) arNote(TRV.news.shift()); if (state === 'armory') buildArmory(); if (TRV.news.length) TRV.newsT = setTimeout(trTell, 2500);
}
function trCloudArt() {   // a cloud around whatever stands in it: puffs in whole pixels, bright above and in the shade below
  const box = $('tr-cloud'), cv = $('tr-puff'), S = 2, w = Math.ceil(box.offsetWidth / S), h = Math.ceil(box.offsetHeight / S), m = 9, W = w + m * 2, H2 = h + m * 2, r = rng(w * 31 + h), P = [], x = cv.getContext('2d'); cv.width = W; cv.height = H2; cv.style.width = W * S + 'px'; cv.style.height = H2 * S + 'px'; cv.style.left = cv.style.top = -m * S + 'px';
  const row = (n, y, r0, r1, a, b) => { for (let i = 0; i < n; i++) { const q = r0 + r() * (r1 - r0); P.push([m + w * (a + ((b - a) * (i + 0.5)) / n) + (r() - 0.5) * 4, y + (r() - 0.5) * 3, q]); } }, k = h * 0.3;
  row(Math.max(3, Math.round(w / 34)), m + k * 0.95, k * 0.9, k * 1.22, 0.1, 0.9); row(Math.max(4, Math.round(w / 26)), m + h - k * 0.72, k * 0.68, k * 0.86, 0.06, 0.94); row(1, m + h * 0.52, k, k * 1.12, -0.02, 0.16); row(1, m + h * 0.52, k, k * 1.12, 0.84, 1.02);
  const img = x.createImageData(W, H2), C = ['#c3b494', '#dccfb0', '#efe6cf', '#fbf6e8'].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  for (let j = 0; j < H2; j++) for (let i = 0; i < W; i++) {
    let v = i > m + w * 0.09 && i < m + w * 0.91 && j > m + k && j < m + h - k * 0.7 ? 0.62 : -1; for (const [a, b, q] of P) { const dx = (i + 0.5 - a) / q, dy = (j + 0.5 - b) / q, d = dx * dx + dy * dy; if (d < 1) v = Math.max(v, 0.66 - dy * 0.44 - d * 0.16); } if (v < 0) continue;
    v = Math.min(v, 1.02 - Math.max(0, (j - m - h * 0.72) / h) * 1.5); const c = C[clamp(Math.floor(v * 4 + bay(i, j) - 0.5), 0, 3)], o = (j * W + i) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
  } x.putImageData(img, 0, 0);
}
function trBind() {
  if (TRV.bound) return; TRV.bound = true; $('scr-arena').append($('tr-page'), $('tr-cloud')); const tap = (id, fn) => $(id).addEventListener('click', (e) => { e.currentTarget.blur(); fn(e); });
  tap('tr-back', () => { sfx('ui'); trBack(); }); tap('tr-cancel', () => { sfx('ui'); trQuit(); trSay(''); trOpenAt('pick'); }); tap('tr-ok', () => { if (TR && trReady(TR)) { sfx('ui'); TRV.note = ''; trConfirm(); } }); tap('tr-no', trNo); tap('tr-yes', () => { const i = AR.call; if (i && i.trade) { sfx('ui'); trYes(i, i.foe); } });
  $('tr-page').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-in], button[data-out], button[data-look], button[data-uid], button[data-tr]'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.in) trTap(d.in); else if (d.out) trTap(d.out, true); else if (d.look) { const [kind, id] = d.look.split(':'); TRV.note = trAbout(kind, lookItem(kind, id)); sfx('ui'); trPaint(); } else if (d.uid) { sfx('ui'); trAsk(d.uid); } else if (d.tr) trNext(d.tr === 'sell');
  });
}
/* at the start of the game and whenever the connection comes back */
setTimeout(trHeal, 2500); window.addEventListener('online', () => { trHealT = setTimeout(trHeal, 1500); }); window.addEventListener('storage', trOther); document.addEventListener('visibilitychange', () => { if (!document.hidden) { trOther(); trHeal(); } });
if (window.KP_TEST) window.KPT = { get TR() { return TR; }, TRV, open: openTrade, begin: trBegin, put: trPut, tap: trTap, ask: trAsk, yes: trYes, no: trNo, back: trBack, next: trNext, confirm: trConfirm, heal: trHeal, settle: trSettle, aside: trAside, openId: trOpen, has: trHas, other: trOther, end: trEnd, ready: trReady, cloud: trCalled, art: trCloudArt };
