/* ui/shop/chest.js: the chest: the lots, the running strip, the prize */

/* ---------- the chest: 1000 lots, each as likely as the other ---------- */
const LOTS = (() => {
  const L = []; for (const kind of LOOK_KEYS.slice().sort((a, b) => KINDS.indexOf(a) - KINDS.indexOf(b))) for (const it of SHOP[kind]) if (it.price) for (let i = 0; i < SHOP.chest.lots[rareOf(it) > 1 ? rareOf(it) : it.price >= 80 ? 1 : 0]; i++) L.push({ kind, id: it.id });
  for (const [coins, n] of SHOP.chest.coins) for (let i = 0; i < n; i++) L.push({ coins }); return L;
})();
const CH = { busy: false, home: null };   // home: the page the chest stands on (its overlay moves there), painted again when you have chosen
function chestAt(el, home) { el.append($('chest-ov')); $('chest-ov').hidden = true; CH.busy = false; CH.home = home; }
function anyLot() { const N = LOTS.length, top = 4294967296 - (4294967296 % N); let n; try { const a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= top); n = a[0]; } catch (e) { n = Math.floor(Math.random() * top); } return LOTS[n % N]; }
const lotKey = (l) => (l.coins ? 'coins:' + l.coins : l.kind + ':' + l.id);
/* what was drawn stays in save.prize until you have chosen: closing the page loses nothing and cannot draw again */
function prizeLot() { const k = save.prize || ''; if (!k) return null; const l = LOTS.find((q) => lotKey(q) === k); if (!l) { save.prize = ''; persist(); } return l || null; }
/* but it is answered once, also when the game is open in two windows: the number of a prize (o.pn; o: any save) is noted on this device. false: another window was quicker */
function prizeOnce(o) { const n = o.pn || 'old ' + o.prize, a = store.get('prized', []), L = Array.isArray(a) ? a : []; if (L.includes(n)) return false; store.set('prized', L.concat(n).slice(-40)); return true; }
const lotRare = (l) => (l.coins ? (l.coins >= 250 ? 2 : l.coins >= 150 ? 1 : 0) : rareOf(lookItem(l.kind, l.id)));
const lotPic = (l) => (l.coins ? '<img class="k-coins" src="' + coinPile(l.coins) + '" alt="">' : thumbImg(l.kind, l.id));
const lotName = (l) => (l.coins ? lang('chestCoins', { n: l.coins }) : fullName(l.kind, lookItem(l.kind, l.id)));
const lotTint = (l) => (l.coins ? ' style="--c:' + RARE[lotRare(l)] + ';--g:#e0b44c3a"' : tint(l.kind, lookItem(l.kind, l.id)));
const lotSp = (l) => (!l.coins && lookItem(l.kind, l.id).sp ? ' sp' : '');   // legendary things have a small circle in the chest
function chestAbout(key) { if (key === 'coins') return lang('chestAnyCoins'); const l = LOTS.find((q) => lotKey(q) === key); return !l ? '' : [lotName(l)].concat(l.coins ? [] : itemLines(l.kind, lookItem(l.kind, l.id))).join('  \u00b7  '); }
function chestPage() {
  const seen = new Set(), L = LOTS.filter((l) => !l.coins && !seen.has(lotKey(l)) && seen.add(lotKey(l))).sort((a, b) => lotRare(b) - lotRare(a)).concat({ coins: 250 });   // 36 pictures: four full rows; one stands for all coins
  return '<div class="ch"><div class="ch-l"><span class="ch-pic"><img src="' + chestArt(false) + '" alt=""></span><button type="button" class="btn brass ch-open" data-act="chest">' + (save.chests ? lang('chestFree', { n: save.chests }) : lang('chestOpen') + ' ' + priceTag(SHOP.chest.price)) + '</button><span class="ch-luck">' + lang('chestLuck', { n: shopNum(Math.round(LOTS.filter((l) => lotSp(l)).length / LOTS.length * 1000) / 10) }) + '</span></div>' +
    '<div class="ch-r"><h3>' + lang('chestIn') + '</h3><div class="ch-scr"><div class="ch-grid">' + L.map((l) => '<button type="button" class="slot' + lotSp(l) + '" data-act="about:' + (l.coins ? 'coins' : lotKey(l)) + '"' + lotTint(l) + ' aria-label="' + (l.coins ? lang('chestAnyCoins') : lotName(l)) + '"><span class="ip">' + lotPic(l) + '</span></button>').join('') + '</div></div></div></div>';
}
function chestPay() {
  if (CH.busy) return; const p = prizeLot(); if (p) return chestShow(p);
  const C = SHOP.chest, free = save.chests > 0; const cost = priceOf(C.price); if (!free && save.coins < cost) { sfx('ui'); return buildShop(lang('chestPoor', { need: cost - save.coins })); }
  const lot = anyLot(); if (free) save.chests--; else save.coins -= cost;   // the claimed ones from the gift place first
  save.prize = lotKey(lot); save.pn = Math.random().toString(36).slice(2, 10); persist(); refreshCoins(); chestSpin(lot);
}
function chestSpin(lot) {   // the strip runs past the mark, gets slower and stops on what was drawn
  const strip = $('ch-strip'), W = 46, cards = Array.from({ length: 52 }, (_, i) => (i === W ? lot : anyLot())); CH.busy = true;
  strip.innerHTML = cards.map((l) => '<span class="slot' + lotSp(l) + '"' + lotTint(l) + '><span class="ip">' + lotPic(l) + '</span></span>').join(''); strip.style.transform = 'none';
  $('ch-res').hidden = true; $('ch-run').hidden = false; $('chest-ov').hidden = false; sfx('chestopen');
  const cw = strip.children[1].offsetLeft - strip.children[0].offsetLeft, view = $('ch-run').clientWidth, end = strip.children[W].offsetLeft + strip.children[W].offsetWidth / 2 + (Math.random() - 0.5) * strip.children[W].offsetWidth * 0.8 - view / 2;
  const ms = media('(prefers-reduced-motion: reduce)') ? 1200 : 6400, t0 = performance.now(); let last = -1, tick = 0;
  const step = () => {
    if (!CH.busy) return; const now = performance.now(), u = Math.min(1, (now - t0) / ms), x = (1 - Math.pow(1 - u, 4)) * end, i = Math.floor((x + view / 2) / cw); strip.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
    if (i !== last) { last = i; if (now - tick > 45) { tick = now; sfx('chesttick', 1 - u); } }
    if (u < 1) requestAnimationFrame(step); else setTimeout(() => { if (CH.busy) { strip.children[W].classList.add('won'); setTimeout(() => { if (CH.busy) chestShow(lot); }, 520); } }, 160);
  }; requestAnimationFrame(step);
}
function chestShow(lot) {   // what you got, and what to do with it
  CH.busy = false; const r = lotRare(lot), it = lot.coins ? null : lookItem(lot.kind, lot.id), had = it && owns(lot.kind, it), sty = lotTint(lot).slice(8, -1);
  $('ch-run').hidden = true; const R = $('ch-res'); R.hidden = false; R.className = 'ch-res r' + r; R.setAttribute('style', sty); $('chest-ov').hidden = false;
  $('ch-item').innerHTML = lotPic(lot); $('ch-name').textContent = lot.coins ? lang('chestGot', { n: lot.coins }) : fullName(lot.kind, it);
  $('ch-sub').textContent = lot.coins ? '' : (r === 3 ? [] : [rareName(it)]).concat(had ? lang('chestHave') : lang('chestNew'), itemLines(lot.kind, it)).join('  \u00b7  '); $('ch-sub').className = had ? '' : 'new';
  $('ch-leg').hidden = r < 3; $('ch-leg').textContent = lang('chestLeg');
  $('ch-acts').innerHTML = lot.coins ? '<button type="button" class="btn brass small" data-ch="take">' + lang('chestTake') + '</button>'   // only what you have already can be sold
    : (had ? '<button type="button" class="btn brass small" data-ch="sell">' + lang('chestSell', { n: halfOf(it) }) + '</button>' : '') + '<button type="button" class="btn leaf small" data-ch="keep">' + lang('chestKeep') + '</button>';
  sfx('chestwin', r);
}
function chestAct(what) {
  const lot = prizeLot(); if (CH.busy) return; if (!lot || !prizeOnce(save)) { save.prize = ''; persist(); $('chest-ov').hidden = true; return; } const it = lot.coins ? null : lookItem(lot.kind, lot.id); let note, go;
  if (lot.coins) { save.coins += lot.coins; note = lang('chestGot', { n: lot.coins }); sfx('coin'); }
  else if (what === 'sell' && owns(lot.kind, it)) { save.coins += sellPrice(it); note = lang('chestSold', { n: sellPrice(it) }); sfx('coin'); }
  else { ownMore(lotKey(lot)); ARM.sel = lotKey(lot); note = lang('chestKept', { item: fullName(lot.kind, it) }); go = 'all'; sfx('ui'); }
  save.prize = ''; persist(); $('chest-ov').hidden = true; refreshCoins(); CH.home(note, go);   // (prizes and sold things are not 'earned': they do not count on the leaderboard)
}
function chestArt(open) {   // 48x40
  return SHOPV.thumbs['chest' + open] || (SHOPV.thumbs['chest' + open] = (() => {
    const cv = mkCanvas(48, 40), x = cv.getContext('2d', { willReadFrequently: true }); spr(x, 0, 0, 1); const wood = ['#8a5a34', '#74492a', '#5b3820'], O = '#1c1109', B = ['#f0cf78', '#c99b40', '#8a6426'];
    rect(4, 18, 40, 20, O); rect(5, 19, 38, 18, wood[1]); for (let k = 0; k < 3; k++) { rect(5, 20 + k * 6, 38, 1, wood[0]); rect(5, 25 + k * 6, 38, 1, wood[2]); }
    if (open) {   // the lid stands up, nothing left inside
      poly([3, 14, 5, 3, 9, 1, 39, 1, 43, 3, 45, 14], O); poly([5, 12.5, 6.6, 4.4, 10, 2.6, 38, 2.6, 41.4, 4.4, 43, 12.5], wood[2]); rect(7, 6, 34, 1, wood[1]); rect(5, 13, 38, 6, '#0e0805'); rect(7, 14, 34, 4, '#1c110a'); for (const a of [9, 35]) { rect(a - 1, 1, 6, 13, O); rect(a, 2, 4, 11, B[2]); rect(a - 1, 18, 6, 20, O); rect(a, 19, 4, 18, B[1]); rect(a, 19, 1, 18, B[0]); }
      rect(4, 18, 40, 2, O); rect(5, 18, 38, 1, B[2]); return cv.toDataURL();
    }
    poly([3, 19, 3, 11, 8, 4, 40, 4, 45, 11, 45, 19], O); poly([5, 18, 5, 11.5, 9, 6, 39, 6, 43, 11.5, 43, 18], wood[0]); rect(6, 13, 36, 1, wood[1]); rect(8, 9, 32, 1, '#a87246'); rect(5, 16, 38, 2, wood[2]);
    for (const a of [9, 35]) { rect(a - 1, 5, 6, 33, O); rect(a, 6, 4, 31, B[1]); rect(a, 6, 1, 31, B[0]); rect(a + 3, 6, 1, 31, B[2]); for (const b of [9, 22, 33]) dot(a + 1, b, '#fff2c0'); }
    rect(4, 18, 40, 2, O); rect(5, 18, 38, 1, B[1]); rect(19, 13, 10, 12, O); rect(20, 14, 8, 10, B[1]); rect(20, 14, 8, 1, B[0]); rect(20, 14, 1, 10, B[0]); rect(27, 15, 1, 9, B[2]); rect(23, 17, 2, 2, O); rect(23, 18, 2, 4, O);
    return cv.toDataURL();
  })());
}
function coinPile(n) {   // the more coins, the bigger the pile (26x26)
  const key = 'coins' + n; return SHOPV.thumbs[key] || (SHOPV.thumbs[key] = (() => {
    const cv = mkCanvas(26, 26), x = cv.getContext('2d', { willReadFrequently: true }); spr(x, 0, 0, 1); const k = n >= 250 ? 4 : n >= 150 ? 3 : n >= 75 ? 2 : 1;
    const at = [[[13, 20], [7, 21], [19, 21]], [[13, 14], [7, 20], [19, 20], [13, 21]], [[9, 13], [17, 13], [5, 19], [21, 19], [13, 19], [9, 21], [17, 21]], [[13, 6], [8, 11], [18, 11], [13, 12], [4, 17], [22, 17], [9, 17], [17, 17], [13, 19], [6, 21], [20, 21], [13, 21]]][k - 1];
    for (const [a, b] of at) { disc(a, b, 4.4, '#4a3210'); disc(a, b, 3.6, '#a87c2c'); disc(a, b - 0.5, 3.1, '#e2b550'); disc(a - 0.6, b - 1, 1.7, '#f6dc8c'); dot(a - 2, b - 2, '#fff6d0'); }
    return cv.toDataURL();
  })());
}
