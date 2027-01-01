/* online/trade/exchange.js: trading: the two offers and the exchange */

/* ---------- the trade: both can change their side until both have confirmed the same two offers ----------
   Over the line go: of [number, things] my side, ok [my number, his number] I confirm exactly these two, go [id, text] from the one who asked: both have confirmed,
   say yes now, stop [id] it does not work. What happens then is decided in one place (Net.deal), and nobody's things move before it is decided:
     1  my part goes from the bag into an entry of save.trades (and an account in the cloud hears of it)
     2  I say yes there. When both have, the trade is done, otherwise it is off; there is only one answer, for both
     3  his things come into my bag, or mine come back */
const TR_LOCK = 1500;   // after every change nobody can confirm for this long (ms), so that nothing can be swapped away in the last moment
let TR = null;          // the trade that is going on, see trBegin
const trHas = (k) => (save.owned.includes(k) ? 1 + copies(k) : 0), trFits = (L) => L.every((k) => trHas(k) >= L.filter((q) => q === k).length);   // do I have every piece of this?
const trFit = (L) => L.filter((k, i) => trItem(k) && trHas(k) >= L.slice(0, i + 1).filter((q) => q === k).length);   // the part of it that I have
const trOpen = (id) => (save.trades || []).find((t) => t.id === id && !t.s) || null;
const trText = (X) => { const a = X.mine.slice().sort(), b = X.his.slice().sort(); return JSON.stringify(X.host ? [a, b] : [b, a]); };   // the same on both sides
function trLose(k) { if (copies(k)) { if (!--save.extra[k]) delete save.extra[k]; } else save.owned = save.owned.filter((q) => q !== k); }
function trAside(id, role, give, get, n) {   // 1: false when I do not have it (any more), or when this is the number of an old trade
  if (!trOffer(give) || !trOffer(get) || !trFits(give) || (save.trades || []).some((t) => t.id === id)) return false; for (const k of give) trLose(k);
  save.trades = trList(save.trades).concat({ id, r: role, s: 0, z: 0, give: give.slice(), get: get.slice(), n, t: Net.deal.now() }); persist(); return true;
}
function trSettle(id, yes) {   // 3: what I got: [{ key, had: I had one already }]
  const t = trOpen(id), got = []; if (!t) return got;
  for (const k of yes ? t.get : t.give) { if (yes) got.push({ key: k, had: trHas(k) > 0 }); ownMore(k); }
  t.s = yes ? 1 : 2; save.trades = trList(save.trades); trWear(); persist(); return got;
}
function trWear() {   // whoever gave away what he wears has the first thing of that kind on again
  let off = false; for (const k of LOOK_KEYS) { const it = lookItem(k, save.look[k]), key = k + ':' + it.id; if (it.price && !save.owned.includes(key) && !save.trades.some((t) => !t.s && t.give.includes(key))) { save.look[k] = SHOP[k][0].id; off = true; } }
  if (off) { applyLooks(); if (AR.me) { AR.me.l = packLook(save.look); AR.me.blade = ''; } if (AR.room) AR.room.wear(packLook(save.look)); }
}
function trBegin(o) {   // o: { link, foe: { uid, n, l }, host: I asked him, mine: what I put in before }
  const X = TR = { link: o.link, foe: o.foe, host: !!o.host, mine: (o.mine || []).slice(), his: [], v: 1, hv: 0, ok: false, hok: false, till: 0, work: false, slow: false, id: '', halt: null, over: false }, L = X.link;
  const on = (type, fn) => L.on(type, (m) => { if (TR === X && !X.over) fn(m); });
  on('of', (m) => {
    if (!Array.isArray(m) || !Number.isInteger(m[0]) || m[0] <= X.hv || !Array.isArray(m[1])) return;
    X.hv = m[0]; X.his = m[1].slice(0, TR_MAX).filter(trItem); trChanged(X); if (X.hv > 1) sfx('type'); trPaint();
  });
  on('ok', (m) => { if (Array.isArray(m) && m[0] === X.hv && m[1] === X.v && !X.work) { X.hok = true; trPaint(); trTry(X); } });
  on('go', (m) => { if (Array.isArray(m) && typeof m[0] === 'string' && /^[A-Z2-9]{8}$/.test(m[0]) && !X.work && X.ok && X.hok && m[1] === trText(X) && trFits(X.mine)) trDeal(X, m[0], 'g'); else L.send('stop', Array.isArray(m) ? m[0] : ''); });
  on('stop', (m) => { if (X.halt && m === X.id) X.halt(); else if (!X.work) { if (X.ok) trSay('trFail'); trChanged(X); trPaint(); } });
  on('close', () => { if (X.halt) X.halt(); X.gone = true; if (!X.work) trEnd(X, 'trLeft'); });
  L.send('of', [X.v, X.mine]); trPaint(); return X;
}
const trChanged = (X) => { X.ok = X.hok = false; X.till = performance.now() + TR_LOCK; clearTimeout(X.free); X.free = setTimeout(() => { if (TR === X) trPaint(); }, TR_LOCK + 20); };
function trPut(L) { const X = TR; if (!X || X.work || X.over) return; X.mine = L; X.v++; trChanged(X); X.link.send('of', [X.v, X.mine]); trPaint(); }
const trReady = (X) => !X.work && !X.ok && performance.now() >= X.till && trOffer(X.mine) && trOffer(X.his) && trFits(X.mine);   // may I confirm?
function trConfirm() { const X = TR; if (!X || X.over || !trReady(X)) return; X.ok = true; X.link.send('ok', [X.v, X.hv]); trPaint(); trTry(X); }
function trTry(X) {   // the one who asked begins as soon as both have confirmed; if the other one never hears of it, his confirmation is over after a while
  if (!X.ok || !X.hok || X.work) return; if (X.host) { trDeal(X, Net.deal.id(), 'h'); return; }
  clearTimeout(X.free); X.free = setTimeout(() => { if (TR === X && !X.work && X.ok && X.hok) { trChanged(X); trPaint(); } }, 20000);
}
async function trDeal(X, id, role) {
  const text = trText(X), halt = new Promise((ok) => { X.halt = () => ok(null); }); let r = null; clearTimeout(X.free); X.work = true; X.id = id; trPaint();
  const slow = setTimeout(() => { X.slow = true; trPaint(); }, 7000);   // (then he may leave the page: it goes on without him)
  if (trAside(id, role, X.mine, X.his, X.foe.n)) {
    try {
      if ((await Net.deal.told(id)) && trOpen(id)) {   // (the account may have called it off: the thing was given away on another device)
        r = await Net.deal.say(id, role, text, X.foe); if (role === 'h' && r === null) { X.link.send('go', [id, text]); r = await Promise.race([Net.deal.wait(id, 15000), halt]); }
      }
    } catch (e) { console.warn('trade', e.message); }
    r = await trSure(id, r);
  } else r = false;
  const got = trSettle(id, r); clearTimeout(slow); X.slow = false; X.halt = null; if (!r) X.link.send('stop', id); trHeal(); trAfter(X, r, got);
}
async function trSure(id, r) {   // without a clear answer it is off, unless both have said yes. Only the room of the trade can tell, so ask until it does
  while (r !== true && r !== false) { try { r = await Net.deal.off(id); } catch (e) { await new Promise((ok) => setTimeout(ok, 1500)); } } return r;
}
/* trades that were cut off, by a closed page or a broken line: ask how they ended. And of the ones that are done the room has to know that they are booked */
let trHealing = false, trHealT = 0;
async function trHeal() {
  const left = () => (save.trades || []).filter((t) => (t.s ? t.s === 1 && !t.z : !(TR && TR.work && TR.id === t.id))); clearTimeout(trHealT); if (trHealing || !left().length) return; trHealing = true;
  try {
    const now = () => Net.deal.now(), old = (t) => Math.abs(now() - t.t) > 30000;   // (a young one may still be going on, on another device of the account)
    if (left().some((t) => !t.s && old(t)) && Net.email && !(await Net.sync()).ok) throw new Error('offline');   // another device may have ended it long ago
    for (const { id } of left()) {
      const t = (save.trades || []).find((q) => q.id === id); if (!t) continue;
      if (!t.s) { if (!old(t)) continue; const r = await Net.deal.off(id); if (!trOpen(id)) continue; trSettle(id, r); trNews(t, r); if (!r) continue; }
      if (!(await Net.deal.told(id))) continue; try { await Net.deal.booked(id, t.r); } catch (e) { if (!/denied/i.test(e.message) && now() - t.t < 6e8) throw e; } const q = save.trades.find((k) => k.id === id); if (q) { q.z = 1; persist(); }
    }
  } catch (e) { if (!TRV.told && left().some((t) => !t.s)) { TRV.told = true; TRV.news.push(lang('trOpenYet')); trTell(); } }   // no connection: later
  trHealing = false; if (left().length) trHealT = setTimeout(trHeal, 20000);
}
/* two windows of one browser share the storage. The one that did not trade takes over what the other one wrote; and if a window of an older version, which knows nothing of trades,
   has written the old things back, this one puts it right. (Only for guests: the devices and windows of an account sort that out in the cloud. And first of all: does this progress still belong to this window?) */
function trOther() {
  if (Net.windows() || Net.email || (TR && TR.work)) return; const s = store.get('save', null), mine = trList(save.trades); if (!s) return; const his = trList(s.trades), knows = (L, t) => L.some((q) => q.id === t.id && (q.s || !t.s));
  if (his.some((t) => !knows(mine, t))) { for (const k of ['owned', 'extra', 'trades', 'look', 'coins']) if (s[k] != null) save[k] = s[k]; applyLooks(); } else if (mine.some((t) => !knows(his, t))) persist();
}
