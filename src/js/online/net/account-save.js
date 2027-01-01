/* online/net/account-save.js: the save of an account: cleaning, merging two devices, bringing both up to date (part of Net) */

  /* ---------- the save: what an account keeps. Sound, language and controls belong to the device and are not in here ---------- */
  function int(v, hi, lo) { v = Math.floor(+v); return v > (lo || 0) ? Math.min(v, hi) : lo || 0; }    // whatever v is: a whole number from lo to hi
  function counts(o, hi) { const r = {}; if (o && typeof o === 'object') for (const k of Object.keys(o).filter((q) => /^[a-zA-Z]\w{0,15}$/.test(q)).sort().slice(0, 40)) r[k] = int(o[k], hi); return r; }
  function list(a, ok) { return [...new Set(Array.isArray(a) ? a : [])].filter((v) => typeof v === 'string' && ok(v)); }
  /* presents that are over: every save counts them as received, so no older page that is still open somewhere can give them out again */
  function given() { return ['g1']; }
  /* a clean copy of the progress in o, whatever o is: from the account, from the storage or the game's own save. A new field of the save belongs here and in merge() */
  function read(o) {
    o = o && typeof o === 'object' ? o : {};
    const land = (a, hi) => LEVELS.map((L, i) => int(Array.isArray(a) ? a[i] : 0, hi)), C = o.career || {}, D = o.daily || {}, Y = o.day || {}, E = o.endless || {}, F = o.free || {}, now = dayId() + 1, look = {}, trades = trList(o.trades);
    const owned = list(o.owned, (s) => { const p = s.split(':'), it = SHOP[p[0]]; return p.length === 2 && Array.isArray(it) && it.some((q) => q.id === p[1] && q.price > 0); });
    const [back, marks] = payGone(o);   // no longer sold: its price comes back, once
    const extra = {}; for (const k of owned.slice().sort()) { const n = int((o.extra || {})[k], 999); if (n) extra[k] = n; }   // further copies out of the chest
    for (const k of LOOK_KEYS.concat('banner')) { const it = lookItem(k, (o.look || {})[k]); const key = k + ':' + it.id; look[k] = !it.price || owned.includes(key) || trades.some((t) => !t.s && t.give.includes(key)) ? it.id : SHOP[k][0].id; }   // (what lies aside for a trade is still worn)
    return { unlocked: int(o.unlocked, LEVELS.length, 1), stars: land(o.stars, 3), bestCombo: land(o.bestCombo, 9999), coins: int(int(o.coins, 9999999) + back, 9999999), earned: int(o.earned, 99999999), potions: int(o.potions, SHOP.potion.max), chests: int(o.chests, 999),
      owned, extra, trophies: list(o.trophies, (t) => TROPHIES.some((q) => q.id === t)), endless: { wave: int(E.wave, 9999), coins: int(E.coins, 9999999) }, tally: counts(o.tally, 9999999),
      career: { kills: int(C.kills, 999999), wins: int(C.wins, 999999), streak: int(C.streak, 999999), best: int(C.best, 999999), week: int(C.week, weekId() + 1), weekKills: int(C.weekKills, 99999), pw: int(C.pw, 999999999), combo: int(C.combo, 9999) },
      daily: { last: int(D.last, now), streak: int(D.streak, 9999) }, day: { d: int(Y.d, now), c: counts(Y.c, 99999), got: list(Y.got, (g) => /^[\w:-]{1,24}$/.test(g)).slice(0, 24) }, free: { d: int(F.d, now), n: int(F.n, 5) }, plate: past(o.plate), trades,
      look, gifts: list(given().concat(Array.isArray(o.gifts) ? o.gifts : [], marks), (g) => /^\w{1,12}$/.test(g)), nick: typeof o.nick === 'string' && o.nick ? cleanName(o.nick) : '', tutorial: o.tutorial === true, introSeen: o.introSeen === true, bowTip: o.bowTip === true, moveTip: o.moveTip === true, fxTip: o.fxTip === true };
  }
  function past(v) { const t = Date.now() + clockAhead; v = int(v, 1e14); return v > t + 60000 ? t - (t % 108e5) : v; }      // a moment that cannot lie ahead (in whole 3 hours, so that it does not look new every time)
  function put(p) { Object.assign(save, JSON.parse(JSON.stringify(p))); applyLooks(); }                 // into the running game
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);                                        // both from read(), so in the same order
  /* c: the account's progress, l: this device's, b: what the two had in common when they last met, null: they never met, so the best of both counts.
     ct, lt: { l, n } when look and name were chosen */
  function merge(c, l, b, ct, lt) {
    const O = b || read({}), add = (x, y, z) => (b ? Math.max(0, x + y - z) : Math.max(x, y)), all = (x, y) => [...new Set(x.concat(y))], top = (x, y) => x.map((v, i) => Math.max(v, y[i]));
    const sum = (x, y, z) => { const r = {}; for (const k of all(Object.keys(x), Object.keys(y))) r[k] = add(x[k] || 0, y[k] || 0, z[k] || 0); return r; };
    const side = (x, y, z, tx, ty) => (!b ? x : same(y, z) ? x : same(x, z) ? y : ty > tx ? y : x);      // the one that was changed; both were: the newer one
    const T = trMerge(c, l, b), fc = c.free, fl = l.free;   // the things, piece by piece (online/trade/books.js). What was bought on both devices is paid once
    const C = c.career, L = l.career, P = O.career, newer = (x, y) => (x > y ? c : l), dc = c.daily, dl = l.daily, last = Math.max(dc.last, dl.last);
    const dayOf = () => { const x = c.day, y = l.day, z = O.day; return x.d !== y.d ? newer(x.d, y.d).day : { d: x.d, c: sum(x.c, y.c, z.d === x.d ? z.c : {}), got: all(x.got, y.got) }; };
    const twice = c.plate > O.plate && l.plate > O.plate && c.plate !== l.plate && Math.abs(c.plate - l.plate) < 108e5 ? 5 : 0;      // the statue's coins, taken on two devices within the same 3 hours: they count once
    /* days in a row: two runs that touch become one */
    const run = (() => { const a = dc.last >= dl.last ? dc : dl, o = a === dc ? dl : dc, from = a.last - a.streak + 1; return o.streak && a.streak && o.last >= from - 1 ? Math.max(a.streak, last - (o.last - o.streak + 1) + 1) : a.streak; })();
    return read({ unlocked: Math.max(c.unlocked, l.unlocked), stars: top(c.stars, l.stars), bestCombo: top(c.bestCombo, l.bestCombo), coins: b ? Math.max(0, c.coins + l.coins - b.coins + T.back - twice) : Math.max(c.coins, l.coins),
      earned: add(c.earned, l.earned, O.earned), potions: add(c.potions, l.potions, O.potions), chests: add(c.chests, l.chests, O.chests), owned: T.owned, extra: T.extra, trades: T.trades, trophies: all(c.trophies, l.trophies), gifts: all(c.gifts, l.gifts),
      endless: { wave: Math.max(c.endless.wave, l.endless.wave), coins: Math.max(c.endless.coins, l.endless.coins) }, tally: sum(c.tally, l.tally, O.tally),
      career: { kills: add(C.kills, L.kills, P.kills), wins: add(C.wins, L.wins, P.wins), streak: b ? side(C.streak, L.streak, P.streak, 0, L.streak - C.streak) : Math.max(C.streak, L.streak), best: Math.max(C.best, L.best), combo: Math.max(C.combo, L.combo),
        week: Math.max(C.week, L.week), weekKills: C.week !== L.week ? newer(C.week, L.week).career.weekKills : add(C.weekKills, L.weekKills, P.week === C.week ? P.weekKills : 0), pw: Math.max(C.pw, L.pw, ...[C, L].map((x) => (x.week < Math.max(C.week, L.week) && x.weekKills ? x.week * 100000 + x.weekKills : 0))) },
      daily: { last, streak: run }, day: dayOf(), plate: Math.max(c.plate, l.plate), free: fc.d !== fl.d ? newer(fc.d, fl.d).free : { d: fc.d, n: Math.min(5, add(fc.n, fl.n, O.free.d === fc.d ? O.free.n : 0)) }, look: side(c.look, l.look, O.look, ct.l, lt.l), nick: side(c.nick, l.nick, O.nick, ct.n, lt.n) || l.nick || c.nick,
      tutorial: c.tutorial || l.tutorial, introSeen: c.introSeen || l.introSeen, bowTip: c.bowTip || l.bowTip, moveTip: c.moveTip || l.moveTip, fxTip: c.fxTip || l.fxTip });
  }
  /* what this device remembers about the account: u whose progress is in the save, m the e-mail while logged in, b the base (see merge), q uploads whose
     answer never came, tl / tn when look and name were chosen, o how far the server's clock is ahead, g the guest that has a row on the leaderboard, d the name of this device: the account notes the last upload of each device (at),
     li when he was last seen logged in here, out: the login still has to be ended, empty: the progress still has to leave this device,
     w the number of the news: what has changed in this window since b (see left; every window has its own), l the number of this progress (see own), lock what the last player here has already got today (the free chests, the statue's coins): logging out does not bring it back */
  const known = (r) => {
    r = r || {}; const s = (v) => (typeof v === 'string' ? v : ''), sign = (n) => { if (!r.d) return rid(n); let a = 7, b = 11; for (const ch of JSON.stringify(r)) { a = (a * 131 + ch.charCodeAt(0)) % 2147483629; b = (b * 137 + ch.charCodeAt(0)) % 2147483587; } return (a.toString(36) + b.toString(36) + '0000000').slice(0, n); };      // (an older version has written this: two windows that open at the same moment must come to the same number, and no other device: d is in it)
    return { u: s(r.u), m: s(r.m), b: r.b ? read(r.b) : null, had: r.b && Array.isArray(r.b.owned) ? r.b.owned.filter((k) => k in GONE) : [], q: (Array.isArray(r.q) ? r.q : []).filter((q) => q && s(q.id)).map((q) => ({ id: q.id, s: read(q.s) })), tl: +r.tl || 0, tn: +r.tn || 0, o: +r.o || 0, g: s(r.g), d: /^d\w{5}$/.test(r.d) ? r.d : 'd' + rid(5), l: /^\w{6}$/.test(r.l) ? r.l : sign(6), w: /^\w{7}$/.test(r.w) ? r.w : sign(7), li: +r.li || 0, out: !!r.out, empty: !!r.empty, lock: r.lock && typeof r.lock === 'object' ? { d: +r.lock.d || 0, n: +r.lock.n || 0, p: +r.lock.p || 0, f: !!r.lock.f } : null };
  }, rec = known(store.get('net', {}));
  let wrote = null; const keep = () => { settle(); const r = guard(); store.set('net', rec); if (rec.u || r.u || r.l !== rec.l) store.set('save', save); wrote = rec.u ? read(save) : null; }, now = () => Date.now() + rec.o, seen = { l: packLook(save.look), n: save.nick };
  N.email = rec.m || null; clockAhead = rec.o;

  let syncT = 0, syncAt = 0, syncing = null, fails = 0, era = 0;      // era: another progress is played here since
  const news = () => !!N.email && (!(rec.u === N.uid && rec.b && !rec.q.length && same(read(save), rec.b)) || parts(N.uid).length > 0);      // is there something the account does not know yet?
  function later(ms) { const t = clock(); if (!syncT) syncAt = t; clearTimeout(syncT); syncT = setTimeout(() => { syncT = 0; if (news()) N.sync(); }, ms || clamp(syncAt + 20000 - t, 0, 4000)); }   // 4 s after the last change, 20 s after the first one
  onPersist = () => {
    const l = packLook(save.look); if (l !== seen.l) { seen.l = l; rec.tl = now(); } if (save.nick !== seen.n) { seen.n = save.nick; rec.tn = now(); }
    settle(); guard(); store.set('net', rec); wrote = rec.u ? read(save) : null; if (N.email) later();      // (persist() writes the save right after this: the progress of an account and what is known about it always belong together, see keep(). Two windows of one guest: the save only goes with persist())
  };
