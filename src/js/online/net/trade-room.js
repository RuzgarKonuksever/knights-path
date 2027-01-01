/* online/net/trade-room.js: where a trade is decided, so that both sides hear the same answer (part of Net) */

  /* ---------- where a trade is decided (online/trade/exchange.js) ----------
     duel/{eight letters} is a room that nobody enters: there each of the two writes the two offers he says yes to (s/h/v and s/g/v). The trade is done when both are there and
     equal, and it is off when there is no such room. Only transactions touch it, so there is one answer for both, whatever breaks. A page that was closed in that very moment
     asks again later: the room stays until both have booked the trade (z) */
  const bothYes = (v) => !!(v && v.s && v.s.h && v.s.g && v.s.h.v && v.s.h.v === v.s.g.v);
  async function decide(id, change, make) {                        // true: done, false: off, null: somebody has not said yes yet. An error: no clear answer
    if (!(await N.ready())) throw new Error('offline'); const at = 'duel/' + id, free = hold(), ask = () => lim(B.get(at), 7000);
    try {
      if (!(await up(9000))) throw new Error('offline'); const seen = await ask(); if (!seen && !make) return false; let v = null, k = 0;
      try { if (!(await lim(B.txn(at, (cur) => (v = change(k++ ? cur : cur || seen))), 9000)).ok) throw new Error('busy'); } catch (e) {     // (the first question comes before it knows what is there)
        if (!/denied/i.test(e.message)) throw e; v = await ask();  // the room is gone; or I was another guest when I made it, and then my yes cannot come any more
        if (v && !bothYes(v)) { if ([v.h, v.g].some((q) => q && q.u === N.uid) || B.time() - v.t < 60000) throw e; v = null; }
      }
      return bothYes(v) || (v ? null : false);
    } finally { free(); }
  }
  N.deal = {
    id: () => rid(8, ABC),
    /* I say yes to exactly these two offers (text). The one who asked opens the room with it, the yes of the other one decides, and it counts for 25 s only: a page that wakes up later is too late */
    say: (id, role, text, foe) => decide(id, (v) => {
      if (role === 'h') return v || { h: self(), g: { u: foe.uid, n: foe.n, l: foe.l }, t: B.TS, s: { h: { v: text } } };
      if (!v || bothYes(v)) return v; return !v.s || !v.s.h || v.s.h.v !== text || B.time() - v.t > 25000 ? null : Object.assign({}, v, { s: { h: v.s.h, g: { v: text } } });
    }, role === 'h'),
    off: (id) => decide(id, (v) => (bothYes(v) ? v : null)),       // it is off, unless both have said yes already
    wait: (id, ms) => new Promise((ok) => { let off = null, over = false; const end = (r) => { if (over) return; over = true; clearTimeout(t); if (off) off(); ok(r); }, t = setTimeout(() => end(null), ms); off = B.on('duel/' + id, 'value', (v) => { if (!v || bothYes(v)) end(!!v); }); if (over) off(); }),
    booked: (id, role) => decide(id, (v) => { const o = role === 'h' ? 'g' : 'h'; return !bothYes(v) || v.s[o].z ? null : Object.assign({}, v, { s: Object.assign({}, v.s, { [role]: { v: v.s[role].v, z: '1' } }) }); }),
    /* true: the account in the cloud knows how this trade stands, so each of its devices can end it. A guest has only this device */
    told: async (id) => {
      const knows = () => { const t = (save.trades || []).find((q) => q.id === id), c = rec.u === N.uid && rec.b && rec.b.trades.find((q) => q.id === id); return !N.email || !!(t && c && c.s === t.s && !parts(N.uid).length); };
      for (let i = 0; i < 4 && !knows(); i++) if (!(await N.sync()).ok) return false; return knows();
    },
    /* whoever has logged out goes on with a copy of the account's things. They are not for trading, or they would be there twice */
    may: () => !!N.email || !owner(rec), now: () => now()
  };
