/* online/arena/gate.js: the castle gate: which fights are going on, and going to watch one */
/* ---------- the castle gate: whoever walks into it (or taps it) sees a fight. Only one is going on: at once. Several: he picks one from a small list ----------
   Who fights whom: during a fight the entry of a knight carries a number in f, behind the point (older pages do not notice it): the same one for both, made out of their two ids.
   AR.vs, q.vs: this number, or one of the two below: he fights a computer knight, or his fight is over and he only reads the result */
const AR_VSBOT = 950000, AR_VSEND = 960000;
function arPair(a, b) { let h = 7; for (const ch of a < b ? a + b : b + a) h = (h * 131 + ch.charCodeAt(0)) % 899981; return h + 1; }
function arFights() {   // the fights in this room: [[knight, the other one, if he is known]]
  const F = [...AR.men.values()].filter((q) => q.b && !q.eye && !q.deal && !q.out && q.vs !== AR_VSEND), L = [];
  while (F.length) { const p = F.shift(), i = F.findIndex((q) => { const n = arPair(p.uid, q.uid); return n === p.vs || n === q.vs; }); L.push(i < 0 ? [p] : [p, F.splice(i, 1)[0]]); } return L;
}
const arVs = (f) => (f[1] ? f[0].n + ' - ' + f[1].n : f[0].vs === AR_VSBOT ? f[0].n + ' - ' + lang('arBot') : f[0].n);
function arGate() { const L = arFights(); if (AR.duel || AR.ask || AR.call) return; if (!L.length) arNote(lang('arNoFight')); else if (L.length === 1) arView(L[0][0], { other: L[0][1] }); else arGateList(L, AR.me.x, AR.me.y); }
function arGateList(L, x, y) { arCard('gate', { list: true, title: lang('arWatch'), x, y, now: L.map(arVs).join(), acts: L.map((f) => [arVs(f), 'fight', () => arView(f[0], { other: f[1] })]).concat([[lang('arClose'), 'wood', arShut]]) }); }
function arGateNews(C) {   // the list is open: a fight has begun or ended, or he walks away
  if (Math.hypot(AR.me.x - C.x, AR.me.y - C.y) > 60) { arShut(); return; } const L = arFights(); if (L.map(arVs).join() === C.now) return; if (L.length) arGateList(L, C.x, C.y); else arNote(lang('arNoFight'));
}
function arEnded() { if (AR.vs) { AR.vs = AR_VSEND; if (AR.me) arSendMe(0, true); } }   // (online/duel/) nobody can watch it any more
function arOff(eye) {   // away to a fight, your own one or one to watch (eye): for the others you are busy now, and you come back to this very spot
  AR.duel = true; AR.eye = eye; AR.call = AR.ask = null; arShut(); arChat(false); arPage(''); AR.me.dx = AR.me.dy = 0; arSendMe(0, true); if (AR.room) AR.room.busy(true); AR.stay = 0;
}
function arFight(o) {   // off to the duel
  if (Trans.blocking) { AR.ask = AR.call = null; arShut(); if (o.link) o.link.close(); return; }   // you were just leaving
  AR.vs = o.link ? arPair(AR.room ? AR.room.uid : '', o.foe.uid || '') : AR_VSBOT; arOff(false);
  if (o.link) arCard('wait', { lines: [lang('arSoon')] });   // until both have heard each other
  startDuel({ link: o.link || null, bot: o.bot || null, foe: { uid: o.foe.uid || '', n: o.foe.n, l: o.foe.l }, from: 'arena' });
}
