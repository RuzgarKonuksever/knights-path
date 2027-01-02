/* online/arena/others.js: the other people: they come, walk and leave; the statue */

/* ---------- the other people (Net) ---------- */
function arRow() { const k = save.career.kills, wk = weekId(); return { n: arName(), k, m: save.earned, s: swordRank(heroSword()) * 1000000 + k, wk: wk * 100000 + (save.career.week === wk ? save.career.weekKills : 0), l: packLook(save.look) }; }
function arJoin() {
  if (AR.room || AR.net === 'wait' || typeof Net === 'undefined') return;
  const seat = ++AR.seat, mine = () => seat === AR.seat, on = (fn) => (v) => { if (mine() && v) try { fn(v); } catch (e) { console.error(e); } }; AR.net = 'wait'; AR.hush = true; AR.said = false; arCount();
  const end = (room) => {
    if (!mine()) { if (room) room.leave(); return; }
    AR.room = room; AR.net = room ? 'on' : 'off'; if (room && !AR.duel) { AR.me.tag = null; arShow(AR.me); } AR.sent = null; AR.men.delete(room && room.uid); if (!room) arFillBots(); else { if (AR.duel) room.busy(true); const row = arRow(); if (row.k || row.m) try { Net.stats(row); } catch (e) { /* not now */ } }
    setTimeout(() => { if (mine()) AR.hush = false; }, 1500); arCount(); arList(); arBest();
  };
  setTimeout(() => { if (mine() && AR.net === 'wait') { end(null); AR.seat++; } }, 15000);   // no answer at all is an answer too
  const me = AR.me; Net.ready().then((ok) => (ok && mine() ? Net.arenaJoin({ n: arName(), l: packLook(save.look), x: Math.round(me.x), y: Math.round(me.y), k: save.career.kills }, { join: on(arNews), move: on(arNews), leave: on(arBye), chat: on(arHear), invite: on(arCalled), cats: on(kfCalled) }) : null)).then(end, () => end(null));
}
function arLeave() { trQuit('trOff'); if (AR.ask) { clearTimeout(AR.ask.to); AR.ask.stop(); } AR.seat++; const r = AR.room; AR.room = null; AR.net = 'off'; AR.men.clear(); AR.near = null; AR.ask = AR.call = null; AR.lines = []; AR.sent = null; if (r) try { r.leave(); } catch (e) { /* already gone */ } }
function arNews(p) {   // somebody came in or turned
  if (!p.uid || (AR.room && p.uid === AR.room.uid) || (typeof Net !== 'undefined' && p.uid === Net.uid)) return;
  let q = AR.men.get(p.uid); const fresh = !q || q.out;
  if (fresh) { const x = clamp(+p.x || 500, 14, 986), y = clamp(+p.y || 240, 206, AR_LOW); q = arMan({ uid: p.uid, x, y, net: { x, y }, a: 0 }); arPush(q); AR.men.set(p.uid, q); }
  if (p.n != null) { const n = cleanName(p.n); if (n !== q.n) { q.n = n; q.tag = null; } } if (p.l != null && p.l !== q.l) { q.l = packLook(unpackLook(p.l)); q.blade = ''; } if (p.k != null) q.k = Math.max(0, +p.k || 0);
  if (p.x != null) { q.net.x = clamp(+p.x || 0, 14, 986); q.net.y = clamp(+p.y || 0, arTop(q.net.x) + 1, AR_LOW); } q.dx = clamp(+p.dx || 0, -1, 1); q.dy = clamp(+p.dy || 0, -1, 1); const m = Math.hypot(q.dx, q.dy); if (m > 1) { q.dx /= m; q.dy /= m; } q.age = 0;
  const was = [q.b, q.eye, q.deal].join(), f = Math.abs(p.f || 0), eye = f > 10, deal = f % 1 === 0.5; if (f) { q.look = Math.floor(eye ? f - 10 : f); q.lookF = p.f < 0 ? -1 : 1; q.vs = eye || deal ? 0 : Math.floor((f % 1) * 1e6); } if (p.b != null) { q.b = !!p.b; q.eye = q.b && eye && !deal; q.deal = q.b && deal; }   // (f: which way he looks when he stands, 10 more while he watches a fight, 11.5 while he trades, and with the number of his fight behind the point)
  if ([q.b, q.eye, q.deal].join() !== was && AR.card && AR.card.kind === 'man' && AR.card.p === q) arOpen(q); if (fresh) { arCount(); if (!AR.hush && !AR.duel) arShow(q); }
}
function arBye(uid) { const q = AR.men.get(uid); if (!q) return; q.out = true; q.dx = q.dy = 0; arCount(); if (AR.ask && AR.ask.uid === uid && !AR.ask.trade) { arUnask(); arNote(lang('arGone', { n: q.n })); } else if (AR.call && AR.call.uid === uid && AR.card && AR.card.kind === 'call') { AR.call = null; arNote(lang('arGone', { n: q.n })); } else if (AR.call && AR.call.uid === uid && AR.call.trade) trCloudOff(lang('arGone', { n: q.n })); }
/* AR.sent is where the others believe you are: it walks on by itself with the last news. Only when that is wrong something is sent */
function arSendMe(dt, now) {
  const r = AR.room, me = AR.me; if (!r) return; let s = AR.sent; const q = (v) => Math.round(v * 20) / 20;
  if (!s) s = AR.sent = { x: me.x, y: me.y, dx: 0, dy: 0, f: 0, wait: 0, beat: 0 };
  s.wait -= dt; s.beat += dt; if (s.dx || s.dy) arStep(s, s.dx, s.dy, dt); if (s.wait > 0 && !now) return;
  const dx = q(me.dx), dy = q(me.dy), go = !!(dx || dy), f = me.f * (AR.trade ? 11.5 : AR.vs ? 1 + (AR.vs + 0.5) / 1e6 : (me.view > 2 ? me.view : 1) + (AR.eye ? 10 : 0)), was = !!(s.dx || s.dy);
  if (go !== was || Math.hypot(me.x - s.x, me.y - s.y) > 11 || (!go && f !== s.f) || s.beat > (go ? 6 : 28) || now) {
    Object.assign(s, { x: Math.round(me.x), y: Math.round(me.y), dx, dy, f, wait: 0.2, beat: 0 }); r.move({ x: s.x, y: s.y, dx, dy, f });
  }
}
function arCount() { const n = 1 + [...AR.men.values()].filter((q) => !q.out).length; arIcon($('ar-here'), 'men', lang('arHere', { n })); $('ar-here').hidden = AR.net !== 'on'; if (AR.chat) arList(); }
/* the statue shows the week's best player. The list is asked every 2 minutes, and 14 s after a duel: by then both results are on it. Your own last win counts at once */
function arBest() {
  const t = performance.now(); if (typeof Net === 'undefined' || !AR.room || t < AR.bestT) return; AR.bestT = t + 120000;
  Net.best().then((b) => { if (b) AR.king = b; arStatue(); }, () => {});
}
function arStatue() {
  const wk = weekId(), R = online() ? Net.myRow() : null, me = R && R.wk % 100000 ? { n: arName(), wk: Math.floor(R.wk / 100000), kills: R.wk % 100000, l: packLook(save.look) } : null, worth = (p) => (p ? p.wk * 1e5 + p.kills : 0);
  let b = AR.king; if (worth(me) > worth(b)) b = me; if (b && !(b.kills > 0 && b.wk >= wk - 1)) b = null;   // (last week's best stays until somebody wins in the new week)
  const l = b ? packLook(unpackLook(b.l)) : ''; if (l !== (AR.best ? AR.best.l : '')) ArenaArt.setBest(b ? unpackLook(l) : null);
  AR.best = b ? { n: cleanName(b.n), k: Math.floor(b.kills), l, last: b.wk < wk, a: AR.best ? AR.best.a : null } : null;
}
