/* online/net/login.js: the Firebase SDK, guests, accounts, the connection (part of Net) */

  /* ---------- the SDK, the login and the connection ---------- */
  const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-', PARTS = [
    ['app', 'sha384-+qAK62g9QN3/svEPVxD7iHwif8nebCQV1sf/iTpd2MAi6+M44jT/dtvLhVKmWuwg'], ['auth', 'sha384-K+SxO5bp1Ly6lZn4IFTEJfX5qYj0HF1mKtpUWL7YolF8aUpkBaOIiYnzqd8CGtcT'], ['database', 'sha384-SKonVbo1tCsvry6ZCgM9JmXTt9UyAp+E5vGTTUJcpcroO0xnr99QVPWaBZjbOFwV']];
  function loadSdk() {
    const has = (n) => window.firebase && (n === 'app' || firebase[n]);
    return Promise.all(PARTS.filter((p) => !has(p[0])).map((p) => new Promise((ok, no) => {
      const s = document.createElement('script'); s.async = false; s.crossOrigin = 'anonymous'; s.integrity = p[1]; s.src = SDK + p[0] + '-compat.js';      // async = false: they run in this order
      s.onload = () => (has(p[0]) ? ok() : no(new Error('sdk'))); s.onerror = () => { s.remove(); no(new Error('sdk')); }; document.head.append(s);
    })));
  }
  /* everything the game asks of Firebase, in a few words. netMock() in online/net/mock.js answers the same questions for the tests */
  function fire() {
    const C = FIREBASE_CONFIG, cfg = { apiKey: C.apiKey, databaseURL: C.databaseURL, projectId: C.projectId, appId: C.appId };      // without authDomain: phones would load Google's login window first, and we never use it
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg), au = app.auth(), db = app.database(), R = (p) => db.ref(p); let ahead = rec.o;
    try { au._delegate._popupRedirectResolver = null; } catch (e) { /* only slower */ }
    db.goOffline(); R('.info/serverTimeOffset').on('value', (s) => { ahead = rec.o = clockAhead = Math.round(s.val() || 0); });
    return {
      TS: firebase.database.ServerValue.TIMESTAMP, time: () => Date.now() + ahead,
      first: new Promise((ok) => { au.onAuthStateChanged(() => ok()); }), onUser: (fn) => { au.onAuthStateChanged(() => fn()); },
      user: () => { const u = au.currentUser; return u ? { uid: u.uid, email: u.isAnonymous ? '' : u.email || '-' } : null; },
      guest: () => au.signInAnonymously(), create: (m, p) => au.createUserWithEmailAndPassword(m, p), login: (m, p) => au.signInWithEmailAndPassword(m, p), logout: () => au.signOut(),
      forgot: (m, l) => { au.languageCode = l; return au.sendPasswordResetEmail(m); },
      link: (m, p) => au.currentUser.linkWithCredential(firebase.auth.EmailAuthProvider.credential(m, p)),
      get: (p) => R(p).get().then((s) => s.val()), set: (p, v) => R(p).set(v), update: (p, v) => R(p).update(v), remove: (p) => R(p).remove(), both: (v) => db.ref().update(v), key: (p) => R(p).push().key,
      txn: (p, fn) => R(p).transaction(fn, undefined, false).then((r) => ({ ok: r.committed })),
      on: (p, ev, fn, last) => { const q = last ? R(p).limitToLast(last) : R(p), f = (s) => fn(s.val(), s.key); q.on(ev, f, () => {}); return () => q.off(ev, f); },
      top: (p, by, n) => R(p).orderByChild(by).limitToLast(n).get().then((s) => { const a = []; s.forEach((x) => { a.push([x.key, x.val()]); }); return a.reverse(); }),
      range: (p, by, lo, hi, n) => R(p).orderByChild(by).startAt(lo).endAt(hi).limitToLast(n).get().then((s) => { const a = []; s.forEach((x) => { a.push([x.key, x.val()]); }); return a.reverse(); }),
      bye: (p, not) => (not ? R(p).onDisconnect().cancel() : R(p).onDisconnect().remove()),                  // what the server deletes when we are suddenly gone
      line: (on) => { if (on) db.goOnline(); else db.goOffline(); }, onLine: (fn) => { R('.info/connected').on('value', (s) => fn(!!s.val())); }
    };
  }
  /* The free plan lets 100 people be connected at once: whoever needs the line holds it, and 4 s after the last one let go we hang up */
  let live = false, holds = 0, downT = 0, asleep = false, links = 0, hosts = 0; const waiting = new Set(), lineSubs = new Set();
  function hold() {
    holds++; clearTimeout(downT); asleep = false; B.line(true); let gone = false;
    return () => { if (gone) return; gone = true; if (--holds === 0) { clearTimeout(downT); downT = setTimeout(() => { if (!holds) B.line(false); }, 4000); } };
  }
  function lineIs(on) { if (live === on) return; live = on; for (const f of [...lineSubs]) f(on); if (on) for (const f of [...waiting]) f(); }
  const up = (ms) => (live ? Promise.resolve(true) : new Promise((ok) => { const f = () => { clearTimeout(t); waiting.delete(f); ok(live); }, t = setTimeout(f, ms); waiting.add(f); }));

  function setState(s) { N.state = s; tell(N.onState, s); }
  let starting = null, entering = null, acting = null, inHere = false;      // inHere: this page has seen him logged in
  /* the SDK is there and knows who was logged in last time */
  const start = () => starting || (starting = (async () => {
    if (!CAN) throw new Error('test page'); if (MOCK) B = B || netMock(Q); else { await loadSdk(); B = B || fire(); }
    B.onLine(lineIs); await B.first; await ended();
    B.onUser(() => { if (!entering && !acting) { took(); if (news()) later(800); } });         // logged in or out in another tab
  })().catch((e) => { starting = null; throw e; }));
  function took() {                                                // who are we now?
    const u = B.user(), m = (u && u.email) || ''; N.uid = u ? u.uid : null; const had = N.email && inHere; N.email = m || null; inHere = !!m; if (m && !had) { rec.li = Date.now(); rec.out = false; keep(); const o = shelf('bye'); if (o[N.uid]) { delete o[N.uid]; store.set('bye', o); } } if (!m && isOut(rec)) { follow(u); return; } if (rec.m !== m) { rec.m = m; keep(); } setState(u ? 'on' : 'off');
  }
  async function ended() { if (rec.out) { await B.logout(); rec.out = false; keep(); } }      // a log-out that got stuck
  async function enter() { await start(); await ended(); if (!B.user()) await B.guest(); took(); }
  N.ready = () => {
    if (!CAN || (!MOCK && navigator.onLine === false)) return Promise.resolve(false);
    if (N.state === 'on' && N.uid) return Promise.resolve(true);
    if (!entering) {
      setState('loading'); const p = enter(); p.catch(() => {});   // (it may still work out after the 12 s: the next question finds it ready)
      entering = lim(p, 12000).then(() => true, (e) => { setState(/operation-not-allowed|restricted|configuration|api-key/.test(e.code) ? 'error' : 'off'); return false; }).then((ok) => { entering = null; return ok; });
    }
    return entering;
  };
  /* does the server answer me right now? A dead Wi-Fi may look connected for a minute, so ask it for something nobody listens to (what is listened to would come from memory) */
  N.reach = async () => {
    if (!B || !live || !N.uid || navigator.onLine === false) return false; const free = hold();
    try { await lim(B.get('board/' + N.uid + '/t'), 4000); return true; } catch (e) { return /denied/i.test(e.message); } finally { free(); }
  };
  const ERR = { email: 'invalid-email missing-email', taken: 'email-already-in-use credential-already-in-use account-exists-with-different-credential', weak: 'weak-password missing-password password-does-not-meet-requirements',
    wrong: 'wrong-password user-not-found invalid-credential invalid-login-credentials user-disabled', many: 'too-many-requests quota-exceeded' };
  const errOf = (e) => { const c = String((e && e.code) || '').replace('auth/', ''); for (const k in ERR) if (k === c || ERR[k].split(' ').includes(c)) return k; return 'net'; };
  const fail = (code) => Object.assign(new Error(code), { code });
  /* one login action at a time; it always answers { ok, err } */
  function act(fn) {
    const p = (acting || Promise.resolve()).then(() => lim(fn(), 30000)).then(() => ({ ok: true, err: null }), (e) => ({ ok: false, err: errOf(e) })).then((r) => { if (acting === p) acting = null; if (B && B.user) took(); return r; }); acting = p; return p;
  }
  const mailOk = (m) => { m = String(m || '').trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) throw fail('email'); return m; };
  N.signUp = (mail, pass) => act(async () => {
    mail = mailOk(mail); if (String(pass || '').length < 6) throw fail('weak'); await lim(start(), 12000); windows(); let u = B.user();
    if (u && u.email) { if (u.email.toLowerCase() === mail.toLowerCase()) return; u = null; }
    try { await (u ? B.link(mail, pass) : B.create(mail, pass)); }  // the guest becomes the account and keeps its uid
    catch (e) { if (!u || !/token|user-not-found|user-mismatch|requires-recent|already-linked/.test(e.code)) throw e; await B.create(mail, pass); }
    const uid = B.user().uid, his = owner(rec); N.fresh = !!his && his !== uid; if (N.fresh) { rec.u = his; empty(); } rec.u = uid; rec.b = null; rec.q = []; ownIt(uid); took(); tell(N.onSaved); await quiet(lim(N.sync(), 9000));      // what a guest has played on this device now belongs to the account; what belongs to another account does not
  });
  /* forgot the password: Firebase sends a link to choose a new one, in the player's language. It never tells whether an e-mail has an account */
  N.forgot = (mail) => act(async () => { mail = mailOk(mail); await lim(start(), 12000); try { await B.forgot(mail, save.lang === 'tr' ? 'tr' : 'en'); } catch (e) { if (!/user-not-found/.test(e.code)) throw e; } });
  N.logIn = (mail, pass) => act(async () => {
    mail = mailOk(mail); if (!pass) throw fail('wrong'); await lim(start(), 12000); windows(); const u = B.user(), at = u && 'board/' + u.uid; let old = '';
    if (room) await quiet(lim(room.leave(), 2500)); row = null;
    if (u && !u.email) { const free = hold(); if (await up(5000)) { if (rec.g === u.uid) { old = at; await quiet(lim(B.set(at + '/h', true).catch(() => B.remove(at)), 4000)); } await quiet(nameOff()); } free(); }      // the guest stays behind: nobody should meet it on the leaderboard, and its name is free
    try { await B.login(mail, String(pass)); } catch (e) { if (u && !u.email) { const free = hold(); if (old) await quiet(lim(B.remove(at + '/h'), 5000)); if (save.nick) await quiet(named()); free(); } throw e; }
    if (old) rec.g = ''; took(); itsOwn(); await quiet(lim(N.sync(), 9000));
  });
  /* Logging out: first the account has to have everything, then the progress leaves this device. If that does not work he stays logged in, and nothing is lost.
     still(): false when he has gone on to something else meanwhile */
  N.logOut = async (still) => {
    if (!N.email) return { ok: true }; for (let i = 0; i < 50 && TR && TR.work; i++) await nap(200); if (TR && TR.work) return { ok: false, err: 'net' }; if (prizeIn()) persist();      // (a trade that is just being decided comes first)
    if (room) await quiet(lim(room.leave(), 2500)); await quiet(lim(post(), 2500)); for (let i = 0; i < 4 && news(); i++) { const r = await quiet(lim(N.sync(), 25000)); if (!r || !r.ok) break; }
    if (!N.email) return { ok: true }; if (news()) return { ok: false, err: 'net' }; if (still && !still()) return { ok: false, err: 'on' };
    const o = shelf('bye'); o[rec.u] = Math.max(Date.now(), rec.li + 1); store.set('bye', Object.fromEntries(Object.entries(o).slice(-8)));
    let done; const p = acting = new Promise((ok) => { done = ok; }); empty(true); deafNow(); FR.clear(); folk1 = null; N.uid = N.email = null; inHere = false; clearTimeout(syncT); syncT = 0; row = null; posted = ''; tops = {};
    await quiet((B ? lim(B.logout(), 6000) : Promise.reject(new Error('later'))).then(() => { rec.out = false; keep(); })); done(); if (acting === p) acting = null; setState('off'); tell(N.onSaved); return { ok: true };      // (else it is ended at the next start: rec.out)
  };
  N.copy = () => !N.email && !!owner(rec);                              // this progress belongs to an account, but he is not logged in
