/* online/net/whose-progress.js: whose progress is on this device: logging out takes it along, several windows, presents, and the sync (part of Net) */
  /* ---------- whose progress is this? ----------
     Progress that belongs to an account (rec.u) never becomes somebody else's. When he logs out it leaves this device, and a new account starts empty instead of with a copy.
       left  news that are a thing of their own: { account: [parts] }: what an account had not heard of when its progress had to leave, and what one window has written and another one goes on with.
             The next sync counts every part in, exactly once: its number goes into the account together with it (by)
       bye   when an account was logged out here: { account: time }. Another window, or an older version of the game, may still write the old progress back
       own   { number of a progress: account }: a guest's progress that has gone into an account. A second window may still play it as a guest */
  const shelf = (k) => { const o = store.get(k, {}); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }, parts = (uid) => { const a = shelf('left')[uid]; return (Array.isArray(a) ? a : []).filter((e) => e && typeof e.id === 'string' && e.s); };
  function lay(uid, L) { const o = shelf('left'); if (L.length) o[uid] = L; else delete o[uid]; store.set('left', o); }
  const addPart = (uid, e) => { const L = parts(uid); if (!L.some((q) => q.id === e.id)) lay(uid, L.concat(e)); }, idle = (s, r) => !!r.b && !r.q.length && same(s, r.b);      // idle: no news
  /* a prize of the chest that still waits for an answer goes into the bag (prizeOnce: unless another window has answered it) */
  function bagIn(s, k) { const l = LOTS.find((q) => lotKey(q) === k); if (!l) return; if (l.coins) s.coins += l.coins; else if (s.owned.includes(k)) { s.extra = s.extra || {}; s.extra[k] = (s.extra[k] || 0) + 1; } else s.owned.push(k); }
  function prizeIn() { if (!save.prize) return false; if (prizeOnce(save)) bagIn(save, save.prize); save.prize = ''; return true; }
  /* Two windows write into the same storage. Before one writes over what another one has written, the news in it become a part: that window may be gone already */
  function guard() {
    const r = store.get('net', {}) || {}; if (!r.u || typeof r.w !== 'string' || r.w === rec.w) return r; const k = known(r), o = store.get('save', {}) || {}, s = read(o), t = { tl: k.tl, tn: k.tn };
    if (!idle(s, k)) addPart(k.u, Object.assign({ id: k.w, s, b: k.b, q: k.q }, t));
    if (o.prize && o.pn && o.pn !== save.pn && prizeOnce(o)) { const p = read(o); bagIn(p, o.prize); addPart(k.u, Object.assign({ id: o.pn, s: p, b: s, q: [] }, t)); }      // its waiting prize is a part of its own
    return r;
  }
  /* and the other way round: when somebody has written over what this window wrote last, the news in it are a part by now, so count from there */
  function settle() { const r = rec.u && wrote && store.get('net', null); if (r && typeof r.w === 'string' && r.w !== rec.w) { rec.b = wrote; rec.q = []; rec.w = rid(7); wrote = null; } }
  function aside() {                                               // makes the news of this window a part, and gives it a number of its own. keep() has to follow
    if (rec.u) { settle(); const s = read(save); if (!idle(s, rec)) addPart(rec.u, { id: rec.w, s, b: rec.b, q: rec.q, tl: rec.tl, tn: rec.tn }); rec.b = s; rec.q = []; } rec.w = rid(7); wrote = null;
  }
  function fill(s) {                                               // the game goes on with this progress, whatever was there before; without s like a new guest
    for (const k of Object.keys(save)) if (!DEVICE.includes(k)) delete save[k]; put(read(s)); save.prize = s && typeof s.prize === 'string' ? s.prize : ''; save.pn = (s && s.pn) || ''; era++;
    save.tally = Object.assign({ kills: 0, wolves: 0, bandits: 0, arrows: 0, blocks: 0, bosses: 0 }, save.tally); checkpoint = null; deathCount.fill(0); TRV.mine = []; TRV.news = []; TRV.told = false; ARM.sel = ''; seen.l = packLook(save.look); seen.n = save.nick;
  }
  function empty(out) {                                            // rec first: if the page is closed in between, the start of the next one goes on here
    if (!rec.empty) {
      if (rec.u) prizeIn(); aside(); const s = read(save), K = rec.lock || { d: 0, n: 0, p: 0 }; rec.lock = Object.assign(s.free.d >= K.d ? { d: s.free.d, n: s.free.n } : { d: K.d, n: K.n }, { p: Math.max(K.p, s.plate), f: s.gifts.includes('f1') || !!K.f });
      Object.assign(rec, { u: '', m: '', b: null, had: [], q: [], tl: 0, tn: 0, l: rid(6), w: rid(7), out: !!out || rec.out, empty: true }); keep();
    }
    guard(); fill(); const K = rec.lock; if (K) { save.free = { d: K.d, n: K.n }; save.plate = K.p; if (K.f) save.gifts = save.gifts.concat('f1'); } store.set('save', save); rec.empty = false; keep();
  }
  const owner = (r) => r.u || shelf('own')[r.l] || '', ownIt = (uid) => { const o = shelf('own'); if (o[rec.l] !== uid) { o[rec.l] = uid; store.set('own', Object.fromEntries(Object.entries(o).slice(-12))); } };
  /* he has just logged in: an account comes back with its own name and wears what it wore, whatever was changed here while he was not logged in (his login may have ended by itself, after a
     new password for example). What he has earned meanwhile does count */
  function itsOwn() {
    if (rec.u !== N.uid) return; const B = rec.b; if (B) { if (B.nick) save.nick = seen.n = B.nick; save.look = Object.assign({}, B.look); seen.l = packLook(save.look); applyLooks(); }
    const L = parts(rec.u); for (const e of L) if (e.b) { if (e.b.nick) e.s.nick = e.b.nick; if (e.b.look) e.s.look = Object.assign({}, e.b.look); } if (L.length) lay(rec.u, L); keep();
  }
  const isOut = (r) => +shelf('bye')[owner(r)] > r.li;      // was the account of this progress logged out here since he came in?
  /* this window goes on with what is in the storage. Whoever wrote it may still be there and have the same news: so they become a part, for both */
  function goOn(r) { fill(store.get('save', {})); Object.assign(rec, r, { out: false }); wrote = null; aside(); keep(); }
  function follow(u) {                                             // the account of this window was logged out in another one. u: who is logged in now, if anybody
    const r = known(store.get('net', {})); clearTimeout(syncT); syncT = 0; if (room) quiet(room.leave()); row = null; posted = ''; tops = {};
    if (isOut(r)) empty(); else { if (rec.u) prizeIn(); aside(); goOn(r); }      // (the other window has emptied the storage already: go on with what is there)
    N.uid = u && !u.email ? u.uid : null; N.email = rec.m || null; inHere = false; setState(N.uid ? 'on' : 'off'); tell(N.onSaved); tell(N.onOut);
  }
  /* another window has written something, or this one has slept: whose is the progress here now? true: it has changed */
  function windows() {
    settle(); if (isOut(rec)) { follow(); return true; } const his = owner(rec); if (rec.u || !his) return false;      // his: what this window still plays as a guest has gone into an account in another one
    const r = known(store.get('net', {})), s = read(save), z = { l: 0, n: 0 }; rec.u = his; rec.b = null; rec.q = [];
    if (r.u === his) goOn(r); else { rec.b = s; rec.q = [{ id: rid(8), s }]; rec.w = rid(7); }      // (this window has written over it already. The next sync tells whether the account has heard of all this)
    if (r.u === his && read(save).trades.every((t) => s.trades.some((q) => q.id === t.id))) put(merge(read(save), s, null, z, z));      // what only this window knew
    const at = B && B.user(); N.email = (!at || at.uid === his) && rec.m ? rec.m : null; inHere = !!N.email; tell(N.onSaved); if (N.email) later(800); return true;      // (at: the login of this window may take a moment longer to change, then took() does the rest)
  }
  N.windows = windows;
  window.addEventListener('storage', windows); Promise.resolve().then(() => { if (rec.empty) { empty(); tell(N.onSaved); return; } if (!rec.m) windows(); aside(); keep(); });
  /* presents: [name of the present, account ('*': every account), coins, and perhaps an item]. Each account gets each one once */
  const GIFTS = [['t3', 'zVlSYCcImDOTNvOSJhuJOFuzdFf1', 0, 'sword:ice']];   // can go out again when it has arrived. Used names never again: g1 (see given()), t1, t2, t3, f1
  function gift(st) {
    for (const [id, who, n, item] of GIFTS) if (N.email && (who === '*' || who === N.uid) && !(save.gifts || []).includes(id)) { save.gifts = (save.gifts || []).concat(id); save.coins = Math.max(0, save.coins + n); if (item) ownMore(item); st.changed = st.gave = true; persist(); tell(N.onGift, n, item); }   // (not 'earned': a present is no money for the leaderboard)
  }
  /* brings the account and this device to the same state. Only an account has a save in the cloud, a guest's stays on the device */
  N.sync = () => {
    if (syncing) return syncing;
    if (!CAN || !N.email) return Promise.resolve({ ok: false, changed: false });
    clearTimeout(syncT); syncT = 0; const st = { changed: false };
    syncing = syncAll(st).then(() => { fails = 0; gift(st); return true; }, (e) => { if (N.email) later(/user/.test(e.message) ? 1000 : Math.min(300000, 15000 * 2 ** fails++)); return false; })
      .then((ok) => { syncing = null; if (ok && news()) later(st.gave ? 60 : 0); if (st.changed) tell(N.onSaved); return { ok, changed: st.changed }; });      // (he went on playing meanwhile)
    return syncing;
  };
  async function syncAll(st) {
    windows();
    if (!(await N.ready()) || !N.email) throw new Error('offline');
    for (let i = 0; links && i < 1200; i++) await nap(1000);      // never change his sword in the middle of a duel
    const free = hold(); try { if (!(await up(10000))) throw new Error('offline'); try { await syncOnce(st); } catch (e) { if (!/denied/i.test(e.message)) throw e; await nap(400); await syncOnce(st); } } finally { free(); }   // (right after a login the server may need a moment to know who we are)
  }
  /* A page of an older version may still be open somewhere, and it would bring back what was given away in a trade. So an account that has traded is closed for them: they count
     with tl, and with this in its place their sync stops before it changes anything, until the page is loaded again. (The real time is in lk) */
  const SHUT = { valueOf: 0, toString: 0 };
  async function syncOnce(st) {
    const uid = N.uid, at = 'saves/' + uid, my = era;
    for (let go = 0; go < 8; go++) {
      const row = await lim(B.get(at), 10000); if (N.uid !== uid || !N.email || era !== my) throw new Error('user'); settle();
      let raw = null; try { raw = row && JSON.parse(row.d); } catch (e) { /* broken: the save of this device takes its place */ } if (!raw || typeof raw !== 'object' || !raw.s) raw = null;
      const mine = rec.u === uid; if (raw && mine && rec.b) for (const k in GONE) if (Array.isArray(raw.s.owned) && raw.s.owned.includes(k) && !rec.had.includes(k)) raw.s.gifts = (Array.isArray(raw.s.gifts) ? raw.s.gifts : []).concat(goneMark(k));   // paid back long ago, only the thing itself was still lying in the account
      const old = !!raw && Object.keys(GONE).some((k) => Array.isArray(raw.s.owned) && raw.s.owned.includes(k)), c = raw && read(raw.s), r0 = (row && +row.r) || 0, by = raw && Array.isArray(raw.by) ? raw.by.filter((q) => typeof q === 'string').slice(-39) : [], ct = { l: raw ? int(typeof raw.tl === 'number' ? raw.tl : raw.lk, now() + 1000) : 0, n: raw ? int(raw.tn, now() + 1000) : 0 };
      const at2 = raw && raw.at && typeof raw.at === 'object' ? Object.entries(raw.at).filter(([k, v]) => /^d\w{5}$/.test(k) && typeof v === 'string' && v.length < 20) : [], mark = at2.find(([k]) => k === rec.d);
      const sent = mine && rec.q.slice().reverse().find((q) => by.includes(q.id) || (mark && mark[1] === q.id)); if (sent) rec.b = sent.s;      // that upload arrived, only its answer got lost
      if (rec.u && !mine) { prizeIn(); aside(); rec.l = rid(6); } const more = parts(uid).filter((e) => !by.includes(e.id)), full = more.reduce((a, e) => { const q = (Array.isArray(e.q) ? e.q : []).slice().reverse().find((x) => x && (by.includes(x.id) || (mark && mark[1] === x.id))), b = q ? q.s : e.b; return a ? merge(a, read(e.s), b ? read(b) : null, ct, { l: +e.tl || 0, n: +e.tn || 0 }) : read(e.s); }, c);      // the account, and what it had not heard of when it left this device
      const s0 = read(save), l = read(save), K = rec.lock; if (full && !rec.u && K) { if (l.free.d === K.d) l.free = { d: 0, n: 0 }; if (l.plate === K.p) l.plate = 0; }      // (what somebody else has got here does not count for this account)
      const mix = (x) => (rec.u && !mine ? x || read({}) : !x ? l : merge(x, l, mine ? rec.b : null, ct, { l: rec.tl, n: rec.tn })), m = mix(c), all = more.length ? mix(full) : m;             // (the save of another account is replaced, not mixed in)
      if (c && same(m.look, c.look)) rec.tl = ct.l; if (c && m.nick === c.nick) rec.tn = ct.n;
      rec.u = uid; rec.b = c; ownIt(uid); if (!same(m, s0)) { put(m); seen.l = packLook(save.look); seen.n = save.nick; st.changed = true; }
      const done = () => { const L = parts(uid), K = L.filter((e) => !by.includes(e.id) && !more.some((q) => q.id === e.id)); if (K.length < L.length) lay(uid, K); };
      if (c && !old && same(all, c)) { rec.q = []; done(); keep(); return; }
      const q = { id: rid(8), s: m }; rec.q = rec.q.slice(-2).concat(q); keep(); const w = rec.w;
      const s = Object.assign({}, raw && raw.s, all);               // what a newer version of the game put there stays there
      if (raw) {                                                   // ... but only what this version does not know: a thing it knows and misses was given away in a trade
        const R = raw.s, isNew = (x) => { const p = String(x).split(':'), L = SHOP[p[0]]; return typeof x === 'string' && x.length < 40 && !(x in GONE) && !(Array.isArray(L) && L.some((q) => q.id === p[1])); };
        if (Array.isArray(R.owned)) s.owned = all.owned.concat(R.owned.filter(isNew).slice(0, 60)); if (R.extra && typeof R.extra === 'object') for (const k of Object.keys(R.extra).filter(isNew).slice(0, 60)) s.extra = Object.assign({}, s.extra, { [k]: R.extra[k] });
        if (Array.isArray(R.trophies)) s.trophies = all.trophies.concat(R.trophies.filter((x) => typeof x === 'string' && x.length < 40 && !all.trophies.includes(x)).slice(0, 60)); if (Array.isArray(R.trades)) s.trades = all.trades.concat(R.trades.filter((t) => t && typeof t === 'object' && !trClean(t)).slice(-8));
      }
      const shut = all.trades.length || (raw && raw.tl && typeof raw.tl === 'object'), d = (x) => JSON.stringify(Object.assign({ v: 1, by: by.concat(more.map((e) => e.id), q.id), at: Object.fromEntries(at2.filter(([k]) => k !== rec.d).slice(-11).concat([[rec.d, q.id]])), tl: rec.tl, tn: rec.tn, s: x }, shut ? { v: 2, tl: SHUT, lk: rec.tl } : null)), text = d(s).length < 20000 ? d(s) : d(all);
      const t = await lim(B.txn(at, (cur) => (cur && cur.r !== r0 ? undefined : { d: text, r: r0 + 1, t: B.TS })), 12000);
      if (era !== my) throw new Error('user'); if (t.ok) { if (rec.w === w) { rec.b = m; rec.q = []; } rec.had = []; done(); keep(); if (!more.length) return; }        // (w: else these news became a part meanwhile, and the base is further already.) Another device was quicker, or parts have come in: once more with the news
    }
    throw new Error('busy');
  }
