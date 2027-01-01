/* online/trade/books.js: trading: how often each thing is there, and what a trade does to it */

/* =====================================================================
   TRADING HOUSE — the left house in the arena: put things in, pick a
   player, he puts in his, both confirm, and the things change hands.
     the books   how often each thing is there and what a trade does to it
                 (read() and merge() in online/net/ count with them too)
     the trade   the two offers over the line of a 1v1, and the exchange
     the page    pages/trade.html, and the cloud somebody sees who is asked
   ===================================================================== */

/* ---------- the books ----------
   A thing is 'kind:id'. The first piece of it is in save.owned, more pieces are counted in save.extra. save.trades is the memory of the trades:
     { id, r: 'h' I asked, 'g' I was asked, s: state, z: 1 the room of the trade knows that it is booked, give: [...], get: [...], n: his name, t: when }
     s 0  my part lies aside, until it is certain that both said yes      1  done      2  it came to nothing, my part is back
   Nothing leaves the bag without such an entry, and each entry counts once, however many devices of an account hear of it.
   So a page that is closed in the middle of a trade ends it later, and nothing is doubled or lost */
const TR_MAX = 6, TR_KEEP = 24;   // pieces in one offer; so many finished trades are remembered
const trItem = (k) => { const p = typeof k === 'string' ? k.split(':') : [], L = p.length === 2 && LOOK_KEYS.includes(p[0]) ? SHOP[p[0]] : null; return (L && L.find((q) => q.id === p[1] && q.price > 0)) || null; };   // null: there is no such thing, or everybody has it from the start
const trOffer = (L) => Array.isArray(L) && L.length > 0 && L.length <= TR_MAX && L.every(trItem);
function trClean(t) {   // one entry, whatever it was: a clean one, or null
  if (!t || typeof t !== 'object' || typeof t.id !== 'string' || !/^[A-Z2-9]{8}$/.test(t.id) || !trOffer(t.give) || !trOffer(t.get)) return null;
  return { id: t.id, r: t.r === 'g' ? 'g' : 'h', s: t.s === 1 || t.s === 2 ? t.s : 0, z: t.z ? 1 : 0, give: t.give.slice(), get: t.get.slice(), n: dlKnown(t.n), t: typeof t.t === 'number' && t.t > 0 && t.t < 1e14 ? Math.floor(t.t) : 0 };
}
function trList(L) {   // the open ones and the last finished ones, the oldest first
  const had = new Set(), A = (Array.isArray(L) ? L.slice(-80) : []).map(trClean).filter((t) => t && !had.has(t.id) && had.add(t.id)).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)), old = A.filter((t) => t.s).slice(-TR_KEEP); return A.filter((t) => !t.s || old.includes(t));
}
function trMove(n, t, k) {   // what a trade does to the numbers n of a bag (k -1: as if it had not been)
  if (t.s !== 2) for (const q of t.give) n[q] = (n[q] || 0) - k; if (t.s === 1) for (const q of t.get) n[q] = (n[q] || 0) + k;
}
/* the things of an account from two sides: c in the cloud, l on this device, b what both had when they last met (null: they never met, then the most of both).
   Every piece is counted three-way like the coins, and a trade that both know counts once. back: coins for what was bought on both devices */
function trMerge(c, l, b) {
  if (b && b.owned.length && !l.owned.length && !l.trades.length) l = b;   // (all things gone without a single trade: the storage of this device was emptied, and that must not empty the account)
  const bag = (s) => { const n = {}; if (s) for (const k of s.owned) n[k] = 1 + (s.extra[k] || 0); return n; }, C = bag(c), L = bag(l), B = bag(b), at = (s, id) => (s ? s.trades.find((t) => t.id === id) : null), rank = (t) => (!t ? 0 : t.s === 1 ? 3 : t.s === 2 ? 2 : 1), all = [], open = []; let back = 0;
  for (const id of new Set(c.trades.concat(l.trades).map((t) => t.id))) {
    const x = at(c, id), y = at(l, id), z = at(b, id), t = Object.assign({}, rank(x) >= rank(y) ? x : y, { z: (x && x.z) || (y && y.z) ? 1 : 0 });
    if (b && !(z && z.s)) {   // (finished when they last met: then it is in all three numbers)
      if (x) trMove(C, x, -1); if (y) trMove(L, y, -1); if (z) trMove(B, z, -1); if (z && !(x && y)) continue;   // one of them has long forgotten it, so his numbers contain it
      open.push(t);
    }
    all.push(t);
  }
  const keys = [...new Set(c.owned.concat(l.owned, Object.keys(B), ...open.map((t) => t.give.concat(t.get))))], n = {};
  for (const k of keys) {
    const x = C[k] || 0, y = L[k] || 0, z = B[k] || 0; if (!b) { n[k] = Math.max(x, y); continue; }
    n[k] = x + y - z;
    if (z < 1 && x > 0 && y > 0) { n[k]--; back += trItem(k).price; }
  }
  for (const t of open) trMove(n, t, 1);
  for (const k of keys) for (let i = open.length - 1; i >= 0 && n[k] < 0; i--) { const t = open[i]; if (!t.s && t.give.includes(k)) { trMove(n, t, -1); t.s = 2; } }   // the same piece on its way on two devices: what is not certain yet is called off
  const owned = keys.filter((k) => n[k] > 0), extra = {}; for (const k of owned) if (n[k] > 1) extra[k] = n[k] - 1; return { owned, extra, trades: all, back };
}
