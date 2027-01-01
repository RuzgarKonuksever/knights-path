/* online/arena/invite.js: the small card: asking for a fight, being asked, watching */

/* ---------- the small card: who is this, waiting, the answer, somebody asks you ---------- */
function arCard(kind, o) {
  const el = $('ar-card'), who = arEl('div', 'who'), acts = arEl('div', 'acts'); clearTimeout(AR.cardTo); AR.card = Object.assign({ kind }, o); el.replaceChildren(); el.className = 'ar-card' + (o.wide ? ' wide' : o.list ? ' list' : ''); el.hidden = false;
  if (o.sword) { const i = arEl('img'); i.src = shopThumb('sword', o.sword.id); i.alt = ''; el.append(i); }
  if (o.title) { const t = arEl('b', o.club ? 'cl-' + o.club : '', o.title); if (o.bot) t.append(arEl('span', 'bot', lang('arBot'))); who.append(t); } for (const s of o.lines || []) who.append(arEl('span', '', s)); el.append(who);
  for (const [txt, cls, fn, off] of o.acts || []) { const a = arEl('button', 'btn small ' + cls, txt); a.type = 'button'; a.disabled = !!off; a.addEventListener('click', () => { a.blur(); sfx('ui'); fn(); }); acts.append(a); } if (acts.childNodes.length) el.append(acts);
  if (o.secs) el.append(arEl('i', 'time')); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
}
function arShut() { clearTimeout(AR.cardTo); AR.card = null; $('ar-card').hidden = true; }
function arNote(text) { arCard('note', { lines: [text], acts: [[lang('arClose'), 'wood', arShut]] }); AR.cardTo = setTimeout(() => { if (AR.card && AR.card.kind === 'note') arShut(); }, 3600); }
function arOpen(q) {
  if (AR.ask || AR.call || q.out) return; const sw = lookItem('sword', unpackLook(q.l).sword), go = q.eye || q.deal ? null : () => (q.b ? arView(q) : arAsk(q)), watch = q.b && !q.eye && !q.deal;
  const real = !q.bot && !q.eye && !q.deal && !q.b && !!AR.room, fr = real && Net.friends().find((f) => f.uid === q.uid);      // (with real players also: the cats fight, and friends)
  arCard('man', { p: q, go, sword: sw, club: arClub(q), wide: real, title: q.n, bot: !!q.bot, lines: [langName(sw.name), q.eye ? lang('arWatching') : q.deal ? lang('arTrades') : q.b ? lang('arIsBusy') : q.bot ? lang('arLvl' + q.bot) : lang('arBeaten', { n: arNum(q.k) })], acts: [[lang(watch ? 'arWatch' : 'arFight'), 'fight', go, !go]].concat(real ? [[lang('kfName'), 'brass', () => kfAsk(q)]] : [], real && !(fr && fr.s !== 'ask') ? [[lang(fr ? 'frYes' : 'frAdd'), 'leaf', () => { arNote(lang('arSoon')); Net.friendAdd(q.uid, q.n).then((ok) => { if (AR.card && AR.card.kind === 'note') arNote(lang(ok ? (fr ? 'frNow' : 'frSent') : 'frFail', { n: q.n })); }); }]] : [], [[lang('arClose'), 'wood', arShut]]) });
}

/* ---------- asking for a fight, and being asked ---------- */
function arAsk(q) {
  if (q.b || AR.duel) return; if (q.bot) { arFight({ bot: { lvl: q.bot }, foe: { n: q.n, l: q.l } }); return; }
  if (!AR.room || q.out) { arNote(lang('arGone', { n: q.n })); return; }
  const ask = AR.ask = { uid: q.uid, n: q.n, l: q.l }, done = (r) => {
    clearTimeout(ask.to); const link = r && r.ok && r.link; if (AR.ask !== ask) { if (link) link.close(); return; }   // you had changed your mind
    AR.ask = null; if (link) arFight({ link, foe: ask }); else { arNote(lang(r && r.why === 'no' ? 'arSaidNo' : r && r.why === 'gone' ? 'arGone' : 'arLate', { n: ask.n })); }
  };
  arCard('ask', { lines: [lang('arWait', { n: q.n })], acts: [[lang('arCancel'), 'wood', arUnask]] });
  ask.to = setTimeout(() => done(null), (AR_CALL + 9) * 1000); const p = AR.room.invite(q.uid); ask.stop = () => { if (p.cancel) p.cancel(); }; p.then(done, () => done(null));
}
function arUnask() { const a = AR.ask; AR.ask = null; if (a) { clearTimeout(a.to); a.stop(); } arShut(); }
function arCalled(i) {
  const no = () => { try { i.decline(); } catch (e) { /* gone already */ } }, n = cleanName(i.n), foe = { uid: i.uid, n, l: i.l };
  if (state !== 'arena' || AR.duel || AR.call || AR.trade || AR.kf || (AR.ask && AR.ask.cats)) { no(); return; }
  if (AR.ask && AR.ask.look) { no(); return; }   // you are just going to watch a fight
  if (AR.ask && !AR.ask.trade !== !i.trade) { no(); return; }   // (one of you wants to fight, the other one to trade)
  if (AR.ask) {   // you asked somebody yourself. If two ask each other at the same moment, the invitation of the smaller id counts and the other one says yes to it
    if (AR.ask.uid !== i.uid || AR.room && AR.room.uid < i.uid) { no(); return; } if (i.trade) { trYes(i, foe); return; } arUnask(); arAccept(i, foe); return;
  }
  if (i.trade) { trCalled(i, foe, no); return; }
  const sw = lookItem('sword', unpackLook(i.l).sword); AR.call = i; arChat(false); sfx('horn'); buzz(80);
  i.gone = () => { if (AR.call === i && AR.card && AR.card.kind === 'call') { AR.call = null; arNote(lang('arBack', { n })); } };   // taken back
  arCard('call', { sword: sw, wide: true, title: n, lines: [lang('arCall'), langName(sw.name)], secs: true, acts: [[lang('arYes'), 'fight', () => arAccept(i, foe)], [lang('arNo'), 'wood', () => { AR.call = null; arShut(); no(); }]] });
  clearTimeout(AR.callTo); AR.callTo = setTimeout(() => { if (AR.call === i && AR.card && AR.card.kind === 'call') { AR.call = null; arShut(); } }, AR_CALL * 1000);
}
function arAccept(i, foe) {
  AR.call = i; arCard('wait', { lines: [lang('arSoon')] });
  const done = (r) => { const link = r && r.ok && r.link; if (AR.call !== i) { if (link) link.close(); return; } AR.call = null; if (link) arFight({ link, foe }); else arNote(lang('arFail')); };
  i.accept().then(done, () => done(null));
}
/* he is fighting: ask his game to show you the fight (it answers by itself, he is not disturbed) */
function arView(q, gate) {   // gate: he came through the castle gate; gate.other: the second one of the fight, if he is here too
  if (!q.b || q.eye || AR.duel) return; if (!AR.room || q.out) { arNote(lang('arGone', { n: q.n })); return; }
  const ask = AR.ask = { uid: q.uid, n: q.n, l: q.l, look: true }, done = (r) => {
    const view = r && r.ok && r.view; if (AR.ask !== ask) { if (view) view.close(); return; }   // you had changed your mind
    AR.ask = null; if (!view && gate && gate.other && gate.other.b && !(r && r.why === 'over')) { arView(gate.other, {}); return; }
    if (!view) { arNote(lang({ over: 'arWOver', no: 'arWNo', gone: 'arGone', net: 'err_net' }[r && r.why] || 'arFail', { n: ask.n })); return; }
    if (Trans.blocking) { arShut(); view.close(); return; } if (gate && AR.me.y < 206) AR.back = [ArenaArt.SX + rand(-26, 26), rand(236, 246)]; AR.vs = 0; arOff(true); startWatch(view);   // (AR.back: out of the gate again, a few steps in front of it)
  };
  arCard('ask', { lines: [lang('arSoon')], acts: [[lang('arCancel'), 'wood', arUnask]] });
  const p = AR.room.watch(q.uid); ask.stop = () => p.cancel(); p.then(done, () => done(null));
}
