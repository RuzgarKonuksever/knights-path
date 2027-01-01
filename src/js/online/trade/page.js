/* online/trade/page.js: trading: the page with your things, the players and the two offers */

/* ---------- the page ----------
   TRV.at   pick: put things in and choose a player, ask: waiting for his answer, deal: the two offers, got: what you got, one thing after the other */
const TEXT_TRADE = {
  en: {
    trTitle: 'Trade', trGive: 'You give', trGives: '{n} gives', trWho: 'Trade with', trHint: 'Tap your things to put them in.', trPick: 'Now pick a player.', trFirst: 'Put something in first.', trMax: 'You can put in {n} things.',
    trNone: 'You have nothing to trade yet. Things from the shop and the chest can be traded.', trNoNet: 'No connection right now. Try again later.', trIsBusy: '{n} is busy right now.', trLogin: 'Log in to your account to trade.',
    trWants: '{n} wants to trade with you.', trChoosing: '{n} is choosing...', trYou: 'Your turn: tap what you want to give.', trLook: 'Look at both sides, then confirm.', trOk: 'Confirm', trOkd: 'Confirmed', trHeOk: 'Confirmed', trWaitOk: 'Waiting for {n}...', trWork: 'One moment...', trSlow: 'No connection. It goes on by itself as soon as it is back.',
    trLeft: '{n} left. You both keep your things.', trOff: 'The trade is off. You both keep your things.', trOpenYet: 'Your last trade is still open. It ends by itself as soon as there is a connection.', trFail: 'That did not work. You both keep your things.', trDoneYes: 'Your trade with {n} is done. Look into your inventory.', trDoneNo: 'Your trade with {n} did not work. You have your things back.'
  },
  tr: {
    trTitle: 'Takas', trGive: 'Sen veriyorsun', trGives: '{n} veriyor', trWho: 'Kiminle takas?', trHint: 'Vermek istediğin eşyalara dokun.', trPick: 'Şimdi bir oyuncu seç.', trFirst: 'Önce bir eşya koy.', trMax: 'En fazla {n} eşya koyabilirsin.',
    trNone: 'Henüz takas edecek eşyan yok. Dükkândan ve sandıktan gelen eşyalar takas edilebilir.', trNoNet: 'Şu an bağlantı yok. Sonra tekrar dene.', trIsBusy: '{n} şu an meşgul.', trLogin: 'Takas için hesabına giriş yap.',
    trWants: '{n} seninle takas yapmak istiyor.', trChoosing: '{n} seçiyor...', trYou: 'Sıra sende: vermek istediğine dokun.', trLook: 'İki tarafa da bak, sonra onayla.', trOk: 'Onayla', trOkd: 'Onayladın', trHeOk: 'Onayladı', trWaitOk: '{n} bekleniyor...', trWork: 'Bir saniye...', trSlow: 'Bağlantı yok. Gelince kendiliğinden devam eder.',
    trLeft: '{n} gitti. İkinizin eşyaları da duruyor.', trOff: 'Takas iptal oldu. İkinizin eşyaları da duruyor.', trOpenYet: 'Son takasın hâlâ açık. Bağlantı gelince kendiliğinden biter.', trFail: 'Olmadı. İkinizin eşyaları da duruyor.', trDoneYes: '{n} ile takasın tamam. Envanterine bak.', trDoneNo: '{n} ile takasın olmadı. Eşyaların geri geldi.'
  }
};
const TRV = { at: '', mine: [], note: '', foe: '', bound: false, got: [], k: 0, news: [], told: false, pics: new Map(), timer: 0, cloudT: 0 };
const trMine = () => (TR ? TR.mine : TRV.mine), trSay = (key, v) => { TRV.note = key ? lang(key, v) : ''; };
const trPut2 = (id, html) => { const e = $(id); if (e.trHtml !== html) { e.trHtml = html; e.innerHTML = html; } };   // (only what changed is written again, so nothing flickers and nothing loses its place)
function trSlot(k, act, o) {
  const [kind, id] = k.split(':'), it = lookItem(kind, id); o = o || {};
  return '<' + (act ? 'button type="button" data-' + act + '="' + k + '"' : 'span role="img"') + ' class="slot' + (o.cls || '') + '"' + tint(kind, it) + ' aria-label="' + fullName(kind, it) + '"><span class="ip">' + thumbImg(kind, id) + '</span>' + (o.n > 1 ? '<i class="n">x' + o.n + '</i>' : '') + (o.on ? '<i class="eq">' + lang('equipped') + '</i>' : '') + '</' + (act ? 'button' : 'span') + '>';
}
const trSix = (L, act) => Array.from({ length: TR_MAX }, (_, i) => (L[i] ? trSlot(L[i], act) : '<span class="no"></span>')).join('');
function trPic(l) {   // a knight from the front, cut out of the arena's pictures
  if (!TRV.pics.has(l)) { if (TRV.pics.size > 40) TRV.pics.clear(); const A = ArenaArt, cv = mkCanvas(34, 54), x = cv.getContext('2d'); x.drawImage(A.frame(l, 3, 8), 17 - A.CX, 52 - A.CY); TRV.pics.set(l, cv.toDataURL()); } return TRV.pics.get(l);
}
function openTrade() {
  trBind(); if (TR) { trOpenAt('deal'); return; } if (typeof Net !== 'undefined' && !Net.deal.may()) { arNote(lang('trLogin')); return; }   // (TR: one is still being decided)
  trSay(''); trOpenAt('pick');
}
function trOpenAt(at) { TRV.at = at; if (AR.page !== 'trade') { arInside('trade', $('tr-page'), trBack); $('tr-bag').scrollTop = 0; } trPaint(); }
function trBack() {   // back to the square. Before both have confirmed nothing has happened; while it is being decided you wait for the moment that takes
  if (TR && TR.work && !TR.slow) return; if (TRV.at === 'got') { trNext(); return; } trQuit(); arOutside();
}
function trQuit(why) { if (AR.ask && AR.ask.trade) { const a = AR.ask; AR.ask = null; clearTimeout(a.to); a.stop(); if (why) { trSay(''); trOpenAt('pick'); } } if (AR.call && AR.call.trade) trCloudOff(''); if (TR && !TR.work) trEnd(TR, AR.page === 'trade' ? why : ''); }
function trPaint() {
  clearTimeout(TRV.timer); if (AR.page !== 'trade') return; if (TR ? !TR.work && !TR.over && !trFits(TR.mine) : !trFits(TRV.mine)) { if (TR) { trPut(trFit(TR.mine)); return; } TRV.mine = trFit(TRV.mine); }   // (another device of the account may have sold or traded something)
  const X = TR, at = TRV.at, mine = trMine(), L = bag('all').filter((q) => q.it.price), n = (k) => mine.filter((q) => q === k).length, busy = at === 'ask' || (X && X.work);
  $('tr-n').textContent = mine.length + ' / ' + TR_MAX; trPut2('tr-mine', trSix(mine, 'out'));
  trPut2('tr-bag', L.length || mine.length ? '<div class="inv">' + L.map((q) => trSlot(q.key, 'in', { n: q.n - n(q.key), cls: q.n > n(q.key) ? '' : ' used', on: save.look[q.kind] === q.it.id })).join('') + '</div>' : '<p>' + lang('trNone') + '</p>');
  $('tr-note').textContent = TRV.note || (at === 'pick' && L.length ? lang(mine.length ? 'trPick' : 'trHint') : ''); $('tr-page').classList.toggle('busy', !!busy);
  $('tr-men').hidden = at !== 'pick'; $('tr-wait').hidden = at !== 'ask'; $('tr-his').hidden = $('tr-end').hidden = at !== 'deal'; $('tr-hok').hidden = !(X && X.hok);
  if (at === 'pick') {
    $('tr-who').textContent = lang('trWho'); const M = AR.room ? [...AR.men.values()].filter((q) => !q.out && !q.b).sort((a, b) => (a.n < b.n ? -1 : a.n > b.n ? 1 : a.uid < b.uid ? -1 : 1)) : [], box = $('tr-men'), key = JSON.stringify([save.lang, !!AR.room, !mine.length, M.map((q) => [q.uid, q.n, q.l])]);
    if (box.trKey !== key) {
      box.trKey = key; const g = arEl('div', 'tr-men'); for (const q of M) { const b = arEl('button', 'tr-man'), im = arEl('img'); b.type = 'button'; b.dataset.uid = q.uid; b.disabled = !mine.length; im.alt = ''; im.src = trPic(q.l); b.append(im, arEl('span', '', q.n)); g.append(b); } box.replaceChildren(M.length ? g : arEl('p', '', lang(AR.room ? 'arAlone' : 'trNoNet')));
    }
  } else if (at === 'ask') { $('tr-who').textContent = lang('trWho'); $('tr-wtext').textContent = lang('arWait', { n: AR.ask ? AR.ask.n : '' }); if (AR.ask) $('tr-wpic').src = trPic(AR.ask.l); }
  else if (at === 'deal' && X) {
    const who = { n: X.foe.n }, wait = X.till - performance.now(), full = X.mine.length && X.his.length, b = $('tr-ok'); $('tr-who').textContent = lang('trGives', who); $('tr-hok').textContent = '\u2713 ' + lang('trHeOk'); trPut2('tr-his', trSix(X.his, 'look'));
    $('tr-state').textContent = X.work || (X.ok && X.hok) ? lang(X.slow ? 'trSlow' : 'trWork') : !X.mine.length ? lang('trYou') : !X.his.length ? lang('trChoosing', who) : X.ok ? lang('trWaitOk', who) : lang('trLook');
    b.disabled = !trReady(X); b.className = 'btn leaf' + (X.ok ? ' done' : ''); trPut2('tr-ok', (X.ok ? '\u2713 ' + lang('trOkd') : lang('trOk')) + (full && !X.ok && wait > 0 ? '<i style="animation-delay:-' + Math.round(TR_LOCK - wait) + 'ms"></i>' : ''));
  }
  if (at === 'pick' || at === 'deal') TRV.timer = setTimeout(trPaint, 500);   // (people come and go)
}
function trTap(k, take) {   // a thing goes in or out; while something is on its way nothing can be changed
  if (TRV.at === 'ask' || (TR && TR.work)) return; const L = trMine().slice(), [kind, id] = k.split(':'), it = lookItem(kind, id);
  if (take) { const i = L.lastIndexOf(k); if (i < 0) return; L.splice(i, 1); } else if (trHas(k) <= L.filter((q) => q === k).length) return; else if (L.length >= TR_MAX) { sfx('ui'); trSay('trMax', { n: TR_MAX }); trPaint(); return; } else L.push(k);
  sfx('ui'); TRV.note = take ? '' : trAbout(kind, it); if (TR) trPut(L); else { TRV.mine = L; trPaint(); }
}
const trAbout = (kind, it) => [fullName(kind, it)].concat(itemLines(kind, it)).join('  \u00b7  ');
