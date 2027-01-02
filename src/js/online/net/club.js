/* online/net/club.js: VIP and ADMIN, presents, news, double coins, friends and their messages, last week's best (part of Net) */

  /* ---------- the club ----------
     OWNER: the account of the owner of the game. Only it may write what stands in "adm": the rules of the database see to that, a changed page cannot.
       adm      { vip: { uid: true }, ban: { uid: true } off the leaderboard, gold: double coins, sale: 20 % off, news: { id, m, t }, rain: { id, t } }     everybody online reads it
       seen     { uid: { n, t } }        who was here when: for "online", "last seen" and for finding a player by name
       gift     { uid: { id: { k, n, t } } }   presents that wait for a player; he takes them out himself
       friend   { uid: { other: { n, s: 'ask' he asks me | 'sent' I asked him | 'ok', t, m: his last message, r: what I have read } } }
       msg      { uid_uid: { id: { u, o, m, t } } }   what two friends write to each other (the smaller uid first) */
  const OWNER = 'n5tZs2OOg8Xfjuxa0fFOv7N3TZ92', HERE = 200000;      // HERE: whoever gave a sign in the last 200 s is online
  const owner1 = () => (MOCK ? (B && B.owner ? B.owner() : '') : OWNER);
  const CL = Object.assign({ vip: {}, ban: {}, gold: false, sale: false, news: null, rain: null, at: 0 }, shelf('club'));
  N.onClub = null; N.onPresent = null; N.onFriends = null;
  N.clubOf = (uid) => (!uid ? '' : uid === owner1() ? 'admin' : CL.vip[uid] ? 'vip' : '');
  N.meId = () => N.uid || rec.u || '';
  N.mine = () => N.clubOf(N.meId());
  N.isVip = () => !!CL.vip[N.meId()]; N.banned = (uid) => !!(CL.ban && CL.ban[uid]);
  N.ownHere = () => N.state === 'on' && !!N.uid && (rec.u ? rec.u === N.uid : !N.email);      // is what is played here the progress of the one who is logged in now?
  const fresh1 = () => Date.now() - CL.at < 36e5;                    // (double coins and the sale: not for ever when somebody goes offline meanwhile)
  N.goldOn = () => CL.gold && fresh1(); N.saleOn = () => CL.sale && fresh1(); N.news = () => CL.news; N.rain = () => CL.rain; N.time = () => Date.now() + clockAhead;
  function take(v) {
    v = v && typeof v === 'object' ? v : {}; const w = v.news, r = v.rain, yes = (o) => Object.fromEntries(Object.keys(o || {}).filter((u) => o[u] === true).map((u) => [u, true])), vip = yes(v.vip);
    Object.assign(CL, { vip, ban: yes(v.ban), gold: v.gold === true, sale: v.sale === true, news: w && typeof w.m === 'string' && w.m && typeof w.id === 'string' ? { id: w.id.slice(0, 12), m: w.m.slice(0, 240), t: +w.t || 0 } : null, rain: r && typeof r.id === 'string' && /^\w{4,12}$/.test(r.id) && typeof r.t === 'number' ? { id: r.id, t: r.t } : null, at: Date.now() });
    store.set('club', CL); tell(N.onClub);
  }
  /* somebody's look as it may be: the members' things only on members */
  N.fair = (l, uid) => { const o = unpackLook(l), m = N.clubOf(uid); for (const k of LOOK_KEYS) { const it = lookItem(k, o[k]); if (it.club && it.club !== m && !(it.club === 'vip' && CL.vip[uid])) o[k] = SHOP[k][0].id; } return packLook(o); };

  /* ---------- one visit every two minutes: what is new, presents, friends; and a sign that I am here ---------- */
  let beatT = 0, beating = null, prizeW = 0;
  N.beat = () => beating || (beating = beat().catch(() => false).then((v) => { beating = null; return v; }));
  async function beat() {
    if (!CAN || document.hidden || !(await N.ready())) return false; const free = hold(), uid = N.uid;
    try {
      if (!(await up(9000)) || N.uid !== uid) return false;
      const known1 = !N.email || (await N.sync()).ok; if (N.uid !== uid) return false;      // (what another device of this account has got already must be known first)
      if (save.nick) await quiet(named()); if (N.uid !== uid) return false;
      await Promise.all([lim(B.get('adm'), 8000).then(take), save.nick && nick1 && nick1.n ? B.set('seen/' + uid, { n: N.nick(), t: B.TS }) : null, known1 ? presents(uid) : null, N.friendsLoad()].map(quiet));
      if (known1) { vipGold(); await quiet(weekPrize()); } return true;
    } finally { free(); }
  }
  N.clubStart = () => { if (beatT || (TEST && Q.get('club') !== '1')) return; N.beat(); beatT = setInterval(() => N.beat(), 120000); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - CL.at > 60000) N.beat(); }); };

  N.clubNow = () => { if (beatT) N.beat(); };      // somebody has just logged in: look at once

  /* ---------- presents: the mark of each one goes into the save together with the thing, so nothing is given twice ---------- */
  const giftCoins = (k) => { const m = /^coins:([1-9]\d{0,6})$/.exec(String(k)); return m ? Math.min(+m[1], N.coinsMost) : 0; }; N.coinsMost = 1000000;      // coins travel as "coins:500"
  const giftOk = (k) => k === 'chest' || k === 'potion' || giftCoins(k) > 0 || (() => { const p = String(k).split(':'), L = p.length === 2 && SHOP[p[0]]; return Array.isArray(L) && L.some((q) => q.id === p[1] && q.price > 0); })();
  async function presents(uid) {
    const o = await lim(B.get('gift/' + uid), 8000); if (N.uid !== uid || !o || typeof o !== 'object') return; const got = [];
    for (const id of Object.keys(o).sort().slice(0, 20)) {
      const g = o[id], n = clamp(Math.floor(+(g && g.n)) || 1, 1, 50);
      if (/^\w{4,12}$/.test(id) && g && giftOk(g.k) && !(save.gifts || []).includes(id)) {
        save.gifts = (save.gifts || []).concat(id); const c = giftCoins(g.k); if (c) { save.coins += c; got.push({ k: 'coins', n: c }); continue; } if (g.k === 'chest') save.chests = (save.chests || 0) + n; else if (g.k === 'potion') save.potions = Math.min(SHOP.potion.max, (save.potions || 0) + n); else for (let i = 0; i < n; i++) ownMore(g.k); got.push({ k: g.k, n });
      }
    }
    if (got.length) { persist(); tell(N.onPresent, got, ''); } for (const id of Object.keys(o).slice(0, 20)) await quiet(lim(B.remove('gift/' + uid + '/' + id), 6000));
  }

  const VIP_COINS = 1500; N.vipCoins = VIP_COINS;      // for everybody who becomes VIP, once
  function vipGold() { if (!N.isVip() || (save.gifts || []).includes('vip1500')) return; save.gifts = (save.gifts || []).concat('vip1500'); save.coins += VIP_COINS; if (N.mine() === 'vip') save.look.banner = 'vip'; persist(); tell(N.onPresent, [{ k: 'coins', n: VIP_COINS }], 'vip'); }      // (the mark stays in the account, so he is told only once, not after every log-in)

  /* ---------- whoever beat the most players last week gets 20 chests. The week ends in the night to Monday ---------- */
  const WEEK_CHESTS = 20; N.weekChests = WEEK_CHESTS;
  async function weekBest(W) {
    const lo = W * 100000 + 1, hi = W * 100000 + 99999, L = [];
    for (const by of ['wk', 'pw']) { const r = await quiet(lim(B.range('board', by, lo, hi, 5), 8000)); for (const [uid, v] of r || []) if (v && typeof v === 'object') L.push({ uid, n: cleanName(v.n), kills: int(v[by], 999999999) % 100000, k: int(v.k, 999999) }); }
    return L.sort((a, b) => b.kills - a.kills || b.k - a.k || (a.uid < b.uid ? -1 : 1))[0] || null;
  }
  async function weekPrize() {
    const W = weekId() - 1, mark = 'w' + W; if (prizeW === W || (save.gifts || []).includes(mark)) return; const b = await weekBest(W); prizeW = W;
    if (!b || b.uid !== N.rowId()) return; save.gifts = (save.gifts || []).concat(mark); save.chests = (save.chests || 0) + WEEK_CHESTS; persist(); tell(N.onPresent, [{ k: 'chest', n: WEEK_CHESTS }], 'week');
  }
  N.weekTop = async (n) => { const W = weekId(), L = await board('wk', n, 20000); return L && L.filter((p) => Math.floor(p.wk / 100000) === W).map((p) => ({ uid: p.uid, n: p.n, w: p.wk % 100000, l: p.l })); };

  /* ---------- finding players by name ---------- */
  let folk1 = null, folkT = -1e9; const plain = (s) => String(s || '').toLocaleLowerCase('tr').replace(/[ıi̇]/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  /* everything that needs the line for a moment */
  async function on(fn) { if (!(await N.ready())) throw new Error('offline'); const free = hold(); try { if (!(await up(9000))) throw new Error('offline'); return await lim(fn(N.uid), 12000); } finally { free(); } }
  N.players = async (again) => {
    if (folk1 && !again && clock() - folkT < 60000) return folk1;
    try {      // whoever gave a sign of life, and whoever only stands on the leaderboard because he was not here since (nobody has to be online to be found)
      const [S, R] = await on(() => Promise.all([B.top('seen', 't', 300), B.top('board', 'm', 300).catch(() => [])])), all = new Map(); for (const [uid, v] of [...R, ...S]) if (v && typeof v === 'object' && v.n && !v.h) all.set(uid, v);
      folk1 = [...all].map(([uid, v]) => ({ uid, n: cleanName(v.n), t: +v.t || 0, on: S.some((q) => q[0] === uid) && N.time() - (+v.t || 0) < HERE, club: N.clubOf(uid) })).sort((a, b) => b.t - a.t); folkT = clock(); return folk1;
    } catch (e) { return null; }
  };
  N.find = async (name) => { const L = await N.players(), q = plain(name).trim(); return L && L.filter((p) => q && plain(p.n).includes(q)).sort((a, b) => (plain(b.n) === q) - (plain(a.n) === q) || b.t - a.t).slice(0, 12); };

  /* ---------- friends ---------- */
  const FR = new Map(), pair = (a, b) => (a < b ? a + '_' + b : b + '_' + a); N.friends = () => [...FR.values()];
  N.unread = () => N.friends().filter((f) => f.s === 'ask' || (f.s === 'ok' && f.m > f.r)).length;
  N.friendsLoad = async () => {
    const uid = N.uid, o = (await lim(B.get('friend/' + uid), 8000)) || {}; if (N.uid !== uid) return;
    const L = Object.keys(o).filter((u) => o[u] && ['ask', 'sent', 'ok'].includes(o[u].s)).slice(0, 60), T = await Promise.all(L.map((u) => (o[u].s === 'ok' ? quiet(lim(B.get('seen/' + u).then((v) => v || B.get('board/' + u).then((b) => b && { n: b.n, t: Math.min(+b.t || 0, N.time() - HERE) })), 8000)) : null))); if (N.uid !== uid) return;
    FR.clear(); L.forEach((u, i) => { const f = o[u], s = T[i]; FR.set(u, { uid: u, n: cleanName((s && s.n) || f.n), s: f.s, m: +f.m || 0, r: +f.r || 0, t: s ? +s.t || 0 : 0, on: !!s && N.time() - (+s.t || 0) < HERE, club: N.clubOf(u) }); }); tell(N.onFriends); if (beatT) listenNow();
  };
  const friendDo = (fn) => on(fn).then(() => true, () => false).then(async (ok) => { await quiet(on(() => N.friendsLoad())); return ok; });
  N.friendAdd = (u, n) => friendDo(async (me) => {
    if (u === me) throw new Error('me'); await named(); const old = await B.get('friend/' + me + '/' + u); if (old && old.s === 'ok') return;
    if (old && old.s === 'ask') { await B.update('friend/' + me + '/' + u, { s: 'ok' }); await B.set('friend/' + u + '/' + me, { n: N.nick(), s: 'ok', t: B.TS }); return; }
    await B.set('friend/' + me + '/' + u, { n: cleanName(n), s: 'sent', t: B.TS }); await B.set('friend/' + u + '/' + me, { n: N.nick(), s: 'ask', t: B.TS });
  });
  N.friendDrop = (u) => friendDo(async (me) => { await quiet(B.remove('friend/' + u + '/' + me)); await B.remove('friend/' + me + '/' + u); });
  /* the talk with one friend: fn gets every line { me, m, t }, older ones first. He need not be online: the lines wait for him */
  N.talk = (u, fn) => {
    let off = null, shut = false, free = null, n = 0; const mine = [];
    const T1 = { close() { if (shut) return; shut = true; if (off) off(); if (free) free(); }, ok: null,
      async say(text) {
        const m = cleanChat(text), me = N.uid; if (!m || shut || !live) return false; const at = 'msg/' + pair(me, u), k = B.key(at);
        try { await lim(B.set(at + '/' + k, { u: me, o: u, m, t: B.TS }), 8000); quiet(B.update('friend/' + u + '/' + me, { m: B.TS })); mine.push(k); while (mine.length > 30) quiet(B.remove(at + '/' + mine.shift())); return true; } catch (e) { return false; }
      } };
    T1.ok = (async () => {
      if (!(await N.ready())) return false; free = hold(); if (shut) { free(); return false; } if (!(await up(9000)) || shut) return false; const me = N.uid, at = 'msg/' + pair(me, u);
      off = B.on(at, 'child_added', (v, k) => {
        if (shut || !v || typeof v.m !== 'string') return; n++; if (v.u === me && !mine.includes(k)) mine.push(k); fn({ me: v.u === me, m: cleanChat(v.m), t: +v.t || 0 });
        const f = FR.get(u); if (f && v.u === u && +v.t > f.r) { f.r = Math.max(f.m, +v.t); clearTimeout(T1.rt); T1.rt = setTimeout(() => { if (live && N.uid === me) quiet(B.update('friend/' + me + '/' + u, { r: B.TS })); tell(N.onFriends); }, 400); }
      }, 60); return true;
    })().catch(() => false);
    return T1;
  };

  /* ---------- what only the owner can do ---------- */
  const mustOwn = (fn) => { if (N.meId() !== owner1() || !owner1()) return Promise.resolve(false); return on(fn).then((v) => (v === undefined ? true : v), (e) => { console.warn('admin', e); return false; }); };
  const again = (ok) => { if (ok) quiet(on(() => B.get('adm').then(take))); return ok; };
  N.admin = {
    gift: (u, k, n) => (giftOk(k) ? mustOwn(() => B.set('gift/' + u + '/p' + rid(9), { k, n: clamp(n | 0 || 1, 1, 50), t: B.TS })) : Promise.resolve(false)),
    news: (m) => mustOwn(() => (m ? B.set('adm/news', { id: 'n' + rid(7), m: String(m).slice(0, 240), t: B.TS }) : B.remove('adm/news'))).then(again),
    flag: (name, v) => mustOwn(() => B.set('adm/' + (name === 'sale' ? 'sale' : 'gold'), !!v)).then(again),
    rain: () => mustOwn(async () => { const old = CL.rain; if (old) await quiet(B.remove('rain/' + old.id)); await B.set('adm/rain', { id: 'r' + rid(7), t: N.time() + 60000 }); }).then(again),
    vip: (u, v) => mustOwn(() => (v ? B.set('adm/vip/' + u, true) : B.remove('adm/vip/' + u))).then(again),
    ban: (u, v) => mustOwn(() => (v ? B.both({ ['adm/ban/' + u]: true, ['board/' + u]: null }) : B.remove('adm/ban/' + u))).then((ok) => { tops = {}; return again(ok); }),      // off the leaderboard for good: his row is deleted and the rules take no new one
    look: (u) => mustOwn(async () => {      // everything about one player: his save (only accounts have one up there), his row, when he was here
      const [s, b, t] = await Promise.all([quiet(B.get('saves/' + u)), quiet(B.get('board/' + u)), quiet(B.get('seen/' + u))]); let p = null; try { p = s && read(JSON.parse(s.d).s); } catch (e) { /* broken */ }
      return { uid: u, save: p, row: b ? boardRow([u, b]) : null, t: t ? +t.t || 0 : 0, club: N.clubOf(u), vip: !!CL.vip[u], ban: N.banned(u) };
    })
  };
  /* the golden rain: who is first at a coin has it (the database takes only one name for each) */
  N.rainTake = (id, i) => (live && N.uid ? lim(B.set('rain/' + id + '/' + i, N.uid), 6000).then(() => true, () => false) : Promise.resolve(false));
  N.rainOn = (id, fn) => (live ? B.on('rain/' + id, 'child_added', (v, k) => fn(+k, v)) : () => {});
