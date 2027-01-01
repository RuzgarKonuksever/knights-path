/* online/trade/cloud.js: trading: asking a player, and the small cloud when somebody asks you */
/* ---------- asking somebody, and being asked ---------- */
function trAsk(uid) {
  const q = AR.men.get(uid), mine = TRV.mine.slice(); if (TRV.at !== 'pick' || AR.ask || AR.call || TR) return; if (!mine.length) { trSay('trFirst'); trPaint(); return; }
  if (!AR.room || !q || q.out) { trSay(AR.room ? 'arGone' : 'trNoNet', { n: q ? q.n : '' }); trPaint(); return; } if (q.b) { trSay('trIsBusy', { n: q.n }); trPaint(); return; }
  const ask = AR.ask = { uid, n: q.n, l: q.l, trade: true }, done = (r) => {
    clearTimeout(ask.to); const link = r && r.ok && r.link; if (AR.ask !== ask) { if (link) link.close(); return; }   // you had changed your mind
    AR.ask = null; if (link) { trMeet({ link, foe: ask, host: true, mine }); return; } trSay(r && r.why === 'no' ? 'arSaidNo' : r && r.why === 'gone' ? 'arGone' : 'arLate', { n: ask.n }); trOpenAt('pick');
  };
  trSay(''); ask.to = setTimeout(() => done(null), (AR_CALL + 9) * 1000); const p = AR.room.invite(uid, JSON.stringify(mine)); ask.stop = () => p.cancel(); p.then(done, () => done(null)); trOpenAt('ask');
}
function trCalled(i, foe, no) {   // the cloud: who wants to trade, and what he offers
  let L = []; try { L = JSON.parse(i.offer); } catch (e) { /* then without pictures */ } L = (Array.isArray(L) ? L : []).slice(0, TR_MAX).filter(trItem); if (!Net.deal.may()) { no(); return; }
  trBind(); AR.call = i; i.foe = foe; i.no = no; arChat(false); arShut(); sfx('clouds', true); sfx('love', 2); buzz(60); i.gone = () => { if (AR.call === i) trCloudOff(lang('arBack', { n: foe.n })); };
  const [a, b] = lang('trWants', { n: '\u0001' }).split('\u0001'), p = $('tr-ask'), box = $('tr-cloud'); p.replaceChildren(a, arEl('b', '', foe.n), b || ''); trPut2('tr-pics', L.map((k) => trSlot(k, '')).join('')); $('tr-pics').hidden = !L.length; box.hidden = false; trCloudArt(); box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  clearTimeout(TRV.cloudT); TRV.cloudT = setTimeout(() => { if (AR.call === i) trCloudOff(''); }, AR_CALL * 1000);
}
function trCloudOff(text) { clearTimeout(TRV.cloudT); $('tr-cloud').hidden = true; if (AR.call && AR.call.trade) AR.call = null; if (text) arNote(text); }
function trNo() { const i = AR.call; trCloudOff(''); sfx('ui'); if (i && i.no) i.no(); }
function trYes(i, foe) {
  if (AR.ask && AR.ask.trade) { const a = AR.ask; AR.ask = null; clearTimeout(a.to); a.stop(); } clearTimeout(TRV.cloudT); trBind(); $('tr-cloud').hidden = true; AR.call = i; arCard('wait', { lines: [lang('arSoon')] });   // (when two ask each other at the same moment, what you had put in stays)
  const mine = AR.page === 'trade' ? TRV.mine.slice() : [], done = (r) => { const link = r && r.ok && r.link; if (AR.call !== i) { if (link) link.close(); return; } AR.call = null; arShut(); if (link) trMeet({ link, foe, host: false, mine }); else { arNote(lang('arFail')); if (AR.page === 'trade') trOpenAt('pick'); } };
  i.accept().then(done, () => done(null));
}
function trMeet(o) { if (Trans.blocking || state !== 'arena' || AR.duel) { o.link.close(); return; } trBind(); AR.trade = true; AR.room.busy(true); arSendMe(0, true); trSay(''); TRV.at = 'deal'; trBegin(o); trOpenAt('deal'); }
/* the other side has gone, or you have: nothing was traded, and what you had put in stays there for the next one */
function trEnd(X, why) {
  if (X.over) return; X.over = true; clearTimeout(X.free); TRV.mine = X.mine; X.link.close(); if (TR === X) TR = null; trFree(); if (AR.page !== 'trade') return; if (why) { trSay(why, { n: X.foe.n }); sfx('ui'); } trOpenAt('pick');
}
function trFree() { AR.trade = false; if (AR.room) AR.room.busy(false); if (AR.me && state === 'arena') arSendMe(0, true); }
