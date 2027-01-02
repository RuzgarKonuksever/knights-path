/* online/net/mock.js: only for tests: a made-up Firebase for pages opened with ?net=mock */

/* ---------- only for tests: a made-up Firebase for test pages opened with ?net=mock (the real game never gets here, see MOCK in online/net/basics.js) ----------
   The database is one JSON text in localStorage, shared by all frames and tabs; a BroadcastChannel tells the others that it changed. Every write
   goes through a copy of database.rules.json made by hand: what the real rules would refuse is refused here too and noted in KPN.test.B.refused.
   KPN.test.B: mute(true) a Wi-Fi that is dead but still looks connected, drop(ms) the connection is gone for a while.
   In the address: u=A whose device this is, db=NAME a database of its own (so that two tests do not meet), lag=40 ms on the way,
   guest=0 guest login is not switched on, relay=1 no direct line                                                                           */
function netMock(Q) {
  const OWN = Q.get('db') ? '_' + Q.get('db') : '', ME = 'kpmock_me_' + (Q.get('u') || '') + OWN, LAG = +(Q.get('lag') || 40), DB = 'kpmock_db' + OWN, USERS = 'kpmock_users' + OWN;
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, keep = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const chan = new BroadcastChannel(DB), subs = new Set(), byes = new Set(), queue = [], refused = [], userFns = [], tries = {};
  let on = false, lineFn = () => {}, me = load(ME), tail = 0, wake = 0, dead = false; const test = { lose: 0, log: null };
  const time = () => Date.now() + 100000;                          // its clock is 100 s ahead: mixing it up with the clock of the device shows at once
  const err = (code) => Object.assign(new Error(code), { code });
  const dig = (o, p) => p.split('/').reduce((v, k) => (v && typeof v === 'object' && v[k] !== undefined ? v[k] : null), o);
  const fill = (v) => { if (!v || typeof v !== 'object') return v; if (v['.sv']) return time(); const r = {}; for (const k in v) { const x = fill(v[k]); if (x === undefined) throw new Error('undefined in ' + k); if (x !== null) r[k] = x; } return Object.keys(r).length ? r : null; };
  function plant(o, p, v) { const k = p.split('/'), a = [o]; for (let i = 0; i < k.length - 1; i++) { if (!o[k[i]] || typeof o[k[i]] !== 'object') o[k[i]] = {}; a.push(o = o[k[i]]); } if (v === null) delete o[k[k.length - 1]]; else o[k[k.length - 1]] = v; for (let i = k.length - 1; i > 0; i--) if (!Object.keys(a[i]).length) delete a[i - 1][k[i - 1]]; }

  /* the rules: [the entry, who may write it (user, ids, before, after, path, the database before and after), how the whole entry has to look (after, user, the database before and after, ids, before)] */
  const str = (a, b) => (v) => typeof v === 'string' && v.length >= a && v.length <= b, nr = (a, b) => (v) => typeof v === 'number' && v >= a && v <= b, past = (v) => typeof v === 'number' && v <= time(), num = (v) => typeof v === 'number';
  const obj = (must, may) => (v, u) => !!v && typeof v === 'object' && Object.keys(must).every((k) => k in v) && Object.keys(v).every((k) => { const f = must[k] || (may && may[k]); return !!f && f(v[k], u); });
  const all = (...F) => (...a) => F.every((f) => f(...a)), called = (db, u) => (dig(db, 'nick/' + u) || {}).n, myName = (v, u, db, neu) => v.n === called(neu, u), day = () => Math.floor(time() / 864e5), yes = (v) => v === true;
  const seat = (v, u, a, db, h) => !v || ((v.u === u || (a && a.u === v.u) || (h && h === u)) && (v.n === called(db, v.u) || (!!a && a.n === v.n && a.u === v.u)));
  const fightRow = (v, u, db, neu, m, a) => {      // a row of the leaderboard: see board/$uid in the rules
    const o = a || {}, k = o.k || 0, wk = o.wk || 0, W = Math.floor((Math.floor(time() / 864e5) + 3) / 7) * 100000, F = v.f ? dig(db, 'foe/' + u + '/' + v.f) : null, mb = !a ? 0 : o.md === day() ? o.mb : o.m;
    if (v.md !== day() || v.mb !== mb || v.m > mb + 5000 || v.s % 1e6 !== v.k) return false; if (v.k === k && v.wk === wk && v.pw === o.pw) return true;
    return v.k === k + 1 && v.wk === (wk >= W ? wk + 1 : W + 1) && (v.pw === o.pw || v.pw === o.wk) && !!F && !F.u && (dig(neu, 'foe/' + u + '/' + v.f) || {}).u === true && F.t > time() - 864e5 && (F.y === true || F.t < time() - 6e4);
  };
  const kids = (f) => (v) => !!v && typeof v === 'object' && Object.values(v).every((x) => f(x)), who = obj({ u: str(0, 1e9), n: str(1, 14), l: str(0, 60) }), own = (u, m) => u === m[2], side = (f) => obj({}, { h: f, g: f });
  const boss = () => (load(USERS)['owner@example.com'] || {}).uid || '-', okFriend = (db, a, b) => (dig(db, 'friend/' + a + '/' + b) || {}).s === 'ok';      // (in the tests the account owner@example.com is the owner of the game)
  const RULES = [
    [/^(name\/([a-z0-9]+))$/, (u, m, a, b, p, db, neu) => (b ? b === u && (!a || a === u || (!(dig(db, 'nick/' + a) || {}).a && !dig(neu, 'nick/' + a) && !((dig(db, 'seen/' + a) || {}).t >= time() - 14 * 864e5))) : a === u || u === boss()), (v, u, db, neu, m) => v === u && (dig(neu, 'nick/' + u) || {}).k === m[2]],
    [/^(nick\/([^/]+))$/, (u, m, a, b, p, db, neu) => (u === m[2] && (!!b || !a || dig(neu, 'name/' + a.k) !== u)) || (!b && !!a && dig(neu, 'name/' + a.k) === u),
      (v, u, db, neu, m, a) => str(1, 14)(v.n) && /^[a-z0-9]+$/.test(v.k) && v.k === nameKey(v.n) && (u === boss() || !nameKept(v.n)) && (v.a === false || (v.a === true && !!me.email)) && dig(neu, 'name/' + v.k) === u && (!a || a.k === v.k || dig(neu, 'name/' + a.k) !== u)],
    [/^(foe\/([^/]+)\/([^/]+))$/, (u, m, a, b) => u === m[3] && m[2] !== m[3] && !!b, all(obj({ t: num, d: num, n: num }), (v, u, db, neu, m, a) => Math.abs(v.t - time()) < 50 && v.d === day() && v.n === (a && a.d === v.d ? a.n + 1 : 1) && v.n <= 20)],
    [/^(foe\/([^/]+)\/([^/]+))\/y$/, (u, m, a, b) => u === m[3] && !!a && !!b && b.y === true, () => true],
    [/^(foe\/([^/]+)\/([^/]+))\/u$/, (u, m, a, b) => (u === m[2] || u === m[3]) && !!a && !a.u && !!b && b.u === true, () => true],
    [/^(adm)(?=\/|$)/, (u) => u === boss(), obj({}, { vip: kids((x) => x === true), ban: kids(yes), gold: (v) => typeof v === 'boolean', sale: (v) => typeof v === 'boolean', news: obj({ id: str(1, 12), m: str(1, 240), t: past }), rain: obj({ id: str(4, 12), t: num }) })],
    [/^(seen\/([^/]+))/, own, all(obj({ n: str(1, 14), t: past }), myName)],
    [/^(gift\/([^/]+)\/([^/]+))/, (u, m, a, b) => u === boss() || (u === m[2] && !b), obj({ k: str(1, 24), n: nr(1, 99), t: past })],
    [/^(rain\/\w+\/(\d+))/, (u, m, a, b) => u === boss() || (!a && b === u), (v) => typeof v === 'string'],
    [/^(rain\/\w+)$/, (u, m, a, b) => u === boss() && !b, () => true],
    [/^(friend\/([^/]+)\/([^/]+))/, (u, m, a, b, p, db) => u === m[2] || (u === m[3] && (!b || (a && a.n === b.n) || b.n === called(db, u)) && (!b || (!a && b.s === 'ask') || (!!a && (a.s === b.s || (a.s === 'sent' && b.s === 'ok'))))), obj({ n: str(1, 14), s: (v) => ['ask', 'sent', 'ok'].includes(v), t: past }, { m: past, r: past })],
    [/^(msg\/([^/_]+)_([^/]+)\/([^/]+))/, (u, m, a, b, p, db) => (u === m[2] || u === m[3]) && (b ? !a && b.u === u && b.o === (u === m[2] ? m[3] : m[2]) && okFriend(db, b.o, u) : true), obj({ u: str(1, 40), o: str(1, 40), m: str(1, 80), t: past })],
    [/^(saves\/([^/]+))/, own, obj({ d: str(0, 20000), r: num, t: past })],
    [/^(board\/([^/]+))$/, (u, m, a, b, p, db) => (own(u, m) && !dig(db, 'adm/ban/' + u)) || (u === boss() && !b), all(obj({ n: str(1, 14), k: nr(0, 999999.99), m: nr(0, 99999999.99), md: num, mb: num, s: nr(0, 4999999.99), wk: nr(0, 999999999.99), l: str(0, 60), t: past }, { pw: nr(0, 999999999.99), f: str(1, 128), h: (v) => typeof v === 'boolean' }), myName, fightRow)],
    [/^(board\/([^/]+))\/h$/, own, (v) => 'md' in v],
    [/^(arena\/r[1-9]\/p\/([^/]+))/, own, all((v, u, db, neu, m, a) => (a && a.n === v.n) || myName(v, u, db, neu), obj({ n: str(1, 14), x: nr(0, 4000), y: nr(0, 4000), l: str(0, 60), t: past }, { dx: nr(-1, 1), dy: nr(-1, 1), f: num, k: num, b: (v) => typeof v === 'boolean' }))],
    [/^(arena\/r[1-9]\/chat\/([^/]+))/, (u, m, a, b) => (!a && !!b && b.u === u) || (!!a && a.u === u && !b), all(obj({ u: (v, u) => v === u, n: str(1, 14), m: str(1, 80), t: past }), myName)],
    [/^(inv\/([^/]+)\/([^/]+))/, (u, m, a, b, p, db) => (u === m[2] || u === m[3]) && (!b || (!!a && a.n === b.n) || b.n === called(db, m[3])), obj({ n: str(1, 14), c: str(0, 8), t: past }, { l: str(0, 60), a: str(0, 4) })],
    [/^(duel\/([A-Z0-9]{4,8}))(?=\/|$)/, (u, m, a, b, p) => { const h = b && b.h && b.h.u === u; return !a ? h : a.h.u === u || (!!a.g && a.g.u === u) || (a.t < time() - 900000 && h) || (/^duel\/\w+\/g(\/|$)/.test(p) && !a.g && !!b && !!b.g && b.g.u === u); },
      all((v, u, db, neu, m, a) => seat(v.h, u, a && a.h, db) && seat(v.g, u, a && a.g, db, v.h && v.h.u), obj({ h: who, t: past }, { g: who, s: side(kids(str(0, 8000))), m: side(obj({}, { s: str(0, 2000), e: kids(str(0, 2000)) })) }))]
  ];
  const READ = (p, u) => u === boss() || /^(adm|seen|rain)(\/|$)/.test(p) || /^(name|nick)\/[^/]+$/.test(p) || (/^foe\/[^/]+\/[^/]+$/.test(p) && p.split('/').includes(u)) || p.startsWith('gift/' + u) || p.startsWith('friend/' + u) || (p.startsWith('msg/') && p.split('/')[1].split('_').includes(u)) || /^(board|arena\/[^/]+\/(p|chat)|duel\/[^/]+)(\/|$)/.test(p) || p.startsWith('saves/' + u) || p.startsWith('inv/' + u) || (/^inv\/[^/]+\//.test(p) && p.split('/')[2] === u);
  function check(ops, u) {                                         // the database after these writes; an error if the rules say no
    const old = load(DB), neu = load(DB); for (const [p, v] of ops) plant(neu, p, fill(v)); if (test.log) test.log.push({ ops, u, old, neu, now: time() });
    for (const [p] of ops) {
      const r = RULES.find((q) => q[0].test(p)), m = r && p.match(r[0]), a = m && dig(old, m[1]), b = m && dig(neu, m[1]);
      if (!u || !r || !r[1](u, m, a, b, p, old, neu) || (b !== null && !r[2](b, u, old, neu, m, a))) { const why = { p, u, why: !r ? 'no such place' : !r[1](u, m, a, b, p, old, neu) ? 'not allowed' : 'wrong shape', a, b }; refused.push(why); console.warn('REFUSED', JSON.stringify(why)); throw err('PERMISSION_DENIED: Permission denied'); }
    }
    return neu;
  }
  const write = (ops, u) => { keep(DB, check(ops, u === undefined ? me.uid : u)); chan.postMessage(1); news(); };
  /* listeners: compare with what they saw last */
  const kidsOf = (v, last) => { const k = Object.keys(v && typeof v === 'object' ? v : {}).sort(); return (last ? k.slice(-last) : k).map((q) => [q, v[q], JSON.stringify(v[q])]); };
  function look(s, db) {
    const v = dig(db, s.p); if (s.ev === 'value') { const j = JSON.stringify(v); if (j !== s.was) { s.was = j; s.fn(v, s.p.split('/').pop()); } return; }
    const L = kidsOf(v, s.last), was = s.was || new Map(); s.was = new Map(L.map((q) => [q[0], q[2]]));
    if (s.ev === 'child_removed') { for (const k of was.keys()) if (!s.was.has(k)) s.fn(null, k); } else for (const [k, x, j] of L) if (s.ev === 'child_added' ? !was.has(k) : was.has(k) && was.get(k) !== j) s.fn(x, k);
  }
  function news() { if (!wake) wake = setTimeout(() => { wake = 0; if (!on || dead) return; const db = load(DB); for (const s of [...subs]) if (subs.has(s)) try { look(s, db); } catch (e) { console.error(e); } }, 0); }
  chan.onmessage = () => setTimeout(news, LAG);
  /* everything takes its time and keeps its order; without a connection it waits */
  const op = (fn) => new Promise((ok, no) => {
    const run = () => { const t = performance.now(); tail = Math.max(tail + 1, t + LAG * (0.7 + Math.random() * 0.6)); setTimeout(() => { if (!on || dead) { queue.push(run); return; } try { ok(fn()); } catch (e) { no(e); } }, tail - t); }; if (on && !dead) run(); else queue.push(run);
  });
  const mute = (v) => { dead = v; if (!v && on) { queue.splice(0).forEach((f) => f()); news(); } };      // a dead Wi-Fi: it still looks connected, but nothing gets through
  const read = (p) => { if (!READ(p, me.uid) || !me.uid) { refused.push({ p, u: me.uid, why: 'read' }); throw err('Permission denied'); } return dig(load(DB), p); };
  const goodbye = () => { const u = me.uid; for (const p of byes) try { write([[p, null]], u); } catch (e) { /* noted */ } byes.clear(); };
  function line(want) { clearTimeout(line.t); if (want === on) return; if (want) line.t = setTimeout(() => { on = true; lineFn(true); queue.splice(0).forEach((f) => f()); news(); }, LAG * 2); else { on = false; lineFn(false); goodbye(); } }
  window.addEventListener('pagehide', goodbye);
  const login = (u) => { me = u; keep(ME, me); userFns.forEach((f) => f()); }, soon = (fn) => new Promise((ok, no) => setTimeout(() => { try { ok(fn()); } catch (e) { no(e); } }, LAG * 2));
  const sign = (m, p, uid) => { const U = load(USERS), k = m.toLowerCase(); if (U[k]) throw err('auth/email-already-in-use'); if (p.length < 6) throw err('auth/weak-password'); U[k] = { uid, p }; keep(USERS, U); login({ uid, email: k }); };
  const fresh = (a) => a + Math.random().toString(36).slice(2, 10); let count = 0;
  return {
    TS: { '.sv': 'timestamp' }, time, first: soon(() => {}), onUser: (fn) => { userFns.push(fn); }, user: () => (me.uid ? { uid: me.uid, email: me.email || '' } : null),
    guest: () => soon(() => { if (Q.get('guest') === '0') throw err('auth/admin-restricted-operation'); login({ uid: fresh('guest'), email: '' }); }), create: (m, p) => soon(() => sign(m, p, fresh('user'))), link: (m, p) => soon(() => sign(m, p, me.uid)),
    forgot: (m, l) => soon(() => { window.MAILS = (window.MAILS || []).concat([[m, l]]); }),
    login: (m, p) => soon(() => { const k = m.toLowerCase(), u = load(USERS)[k]; if ((tries[k] || 0) > 4) throw err('auth/too-many-requests'); if (!u || u.p !== p) { tries[k] = (tries[k] || 0) + 1; throw err('auth/invalid-credential'); } login({ uid: u.uid, email: k }); }), logout: () => soon(() => login({})),
    get: (p) => op(() => read(p)), set: (p, v) => op(() => write([[p, v]])), remove: (p) => op(() => write([[p, null]])), both: (v) => op(() => write(Object.entries(v))), update: (p, v) => op(() => write(Object.keys(v).map((k) => [p + '/' + k, v[k]]))), key: () => '-' + time().toString(36) + String(++count).padStart(3, '0') + fresh(''),
    txn: (p, fn) => op(() => { read(p); let v = fn(null); if (v === undefined) return { ok: false }; v = fn(read(p)); if (v === undefined) return { ok: false }; write([[p, v]]); if (test.lose) { test.lose--; throw err('disconnect'); } return { ok: true }; }),      // like the real one it first asks with null, before it knows what is there
    on: (p, ev, fn, last) => { const s = { p, ev, fn, last, was: undefined }; op(() => { read(p); subs.add(s); look(s, load(DB)); }).catch(() => {}); return () => { s.fn = () => {}; subs.delete(s); }; },
    top: (p, by, n) => op(() => Object.entries(read(p) || {}).sort((a, b) => b[1][by] - a[1][by] || (a[0] < b[0] ? 1 : -1)).slice(0, n)),
    range: (p, by, lo, hi, n) => op(() => Object.entries(read(p) || {}).filter(([, v]) => v[by] >= lo && v[by] <= hi).sort((a, b) => b[1][by] - a[1][by]).slice(0, n)), owner: () => boss(),
    bye: (p, not) => op(() => { if (not) byes.delete(p); else { check([[p, null]], me.uid); byes.add(p); } }), line, onLine: (fn) => { lineFn = fn; fn(on); },
    refused, db: () => load(DB), write, seed: (ops) => { const d = load(DB); for (const [p, v] of ops) plant(d, p, fill(v)); keep(DB, d); chan.postMessage(1); news(); }, get up()      /* (seed: what the rules would not allow, for a test that needs a past) */ { return on; }, get ears() { return subs.size; }, test, mute, drop: (ms) => { line(false); line.t = setTimeout(() => line(true), ms); }, rules: check
  };
}
