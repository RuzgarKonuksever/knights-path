/* online/net/arena-room.js: the arena's people, chat and invitations (part of Net) */

  /* ---------- the arena: who is here, where they walk, what they say, and invitations to a duel ---------- */
  const FRESH = 90000, SEATS = 12, CALL = 30000;                   // somebody who gave no sign for 90 s is gone; people in one room; how long an invitation waits
  const num = (v, a, b) => (typeof v === 'number' && v === v ? clamp(v, a, b) : 0), r1 = (v) => Math.round(num(v, 0, 4000) * 10) / 10, r2 = (v) => Math.round(num(v, -1, 1) * 100) / 100;
  const looks = (l) => packLook(unpackLook(l)), self = () => ({ u: N.uid, n: N.nick(), l: packLook(save.look) });
  const person = (uid, v) => (v && typeof v === 'object' && typeof v.t === 'number' ? { uid, n: cleanName(v.n), l: N.fair(v.l, uid), x: num(v.x, 0, 4000), y: num(v.y, 0, 4000), dx: num(v.dx, -1, 1), dy: num(v.dy, -1, 1), f: num(v.f, -99, 99), k: int(v.k, 999999), b: v.b === true, t: v.t, age: Math.max(0, (B.time() - v.t) / 1000) } : null);
  let room = null;
  N.arenaJoin = async (me, on) => {
    if (room) await quiet(room.leave()); if (!(await N.ready())) return null;
    const free = hold(), uid = N.uid;
    try {
      if (await up(9000)) await named(); if (live) for (let i = 1; i <= 9; i++) {
        const at = 'arena/r' + i, my = at + '/p/' + uid, here = () => lim(B.get(at + '/p'), 6000).then((o) => Object.keys(o || {}).filter((u) => u !== uid && B.time() - o[u].t < FRESH).length);
        if (await here() >= SEATS) continue;
        const R = openRoom(at, my, me, on || {}, uid, free); await lim(R.enter(), 6000);
        if (await here() < SEATS) { R.listen(); return (room = R); }                                    // two came in at the same moment: try the next one
        R.drop();
      }
    } catch (e) { console.warn('arena', e); }
    free(); return null;
  };
  function openRoom(at, my, me, on, uid, free) {
    const people = {}, asked = {}, mine = [], offs = [], who = { n: N.nick(), l: looks(me.l), k: int(me.k, 999999) }; let b = false, here = true, wroteAt = 0, moveT = 0, sayAt = -1e9, out = null;
    let cur = { x: r1(me.x), y: r1(me.y), dx: 0, dy: 0, f: num(me.f, -99, 99) || 1 }, sent = cur;
    const enter = () => { wroteAt = clock(); sent = cur; quiet(B.bye(my)); return B.set(my, Object.assign({ b, t: B.TS }, who, cur)); };
    const write = () => { clearTimeout(moveT); moveT = 0; if (!here || !live) return; wroteAt = clock(); sent = cur; B.update(my, Object.assign({ t: B.TS }, cur)).catch(() => { if (here && live) quiet(enter()); }); };   // (refused: our entry got lost, so write all of it)
    const gone = (u) => {
      if (u === uid) { if (here && live) quiet(enter()); return; }                                      // the server tidied up after an old connection of ours: we are still here
      if (!people[u]) return; delete people[u]; tell(on.leave, u); if (out && out.to === u) out.left();
    };
    const see = (v, u) => { if (u === uid || !here) return; const p = person(u, v); if (!p || p.age * 1000 > FRESH) { gone(u); return; } const old = people[u]; people[u] = p; tell(old ? on.move : on.join, p); };
    const R = {
      uid, enter,
      listen() {
        const chat = at + '/chat', since = B.time(); let past = [], last = 0;
        for (const ev of ['child_added', 'child_changed']) offs.push(B.on(at + '/p', ev, see), B.on('inv/' + uid, ev, (v, u) => invited(v, u, 0)));
        offs.push(B.on(at + '/p', 'child_removed', (v, u) => gone(u)), B.on('inv/' + uid, 'child_removed', (v, u) => { goes(u); const i = asked[u]; delete asked[u]; if (i && !i.done) tell(i.gone, i); }));
        offs.push(B.on('adm', 'value', (v) => take(v)));
        const hear = (m) => tell(on.chat, m);
        offs.push(B.on(chat, 'child_added', (v) => {
          const text = v && typeof v.t === 'number' && typeof v.m === 'string' && typeof v.u === 'string' ? cleanChat(v.m) : ''; if (!text || !here || v.t < last) return; last = v.t;   // (when somebody leaves and his lines go, older ones move up into the window: they were heard already)
          const m = { uid: v.u, n: cleanName(v.n), m: text, t: v.t }; if (!past || v.t > since) { hear(m); return; }
          if (!past.length) setTimeout(() => { const P = past; past = null; if (here) P.slice(-4).forEach(hear); }, 0); past.push(m);                       // of what was said before we came only the last few lines
        }, 20));
        const line = (up) => { if (up) quiet(enter()); else mine.length = 0; }; lineSubs.add(line); offs.push(() => lineSubs.delete(line));                  // (what we said was deleted when the line broke)
        const t = setInterval(() => { for (const u in people) if (B.time() - people[u].t > FRESH) gone(u); if (clock() - wroteAt > 29000) write(); }, 5000); offs.push(() => clearInterval(t));
      },
      /* call it whenever something changes, even every frame: a new direction goes out at once (5 times a second at most), the same one again every second */
      move(m) {
        const d = { x: r1(m.x), y: r1(m.y), dx: r2(m.dx), dy: r2(m.dy), f: num(m.f, -99, 99) }; cur = d;
        const turned = Math.abs(d.dx - sent.dx) > 0.04 || Math.abs(d.dy - sent.dy) > 0.04 || (!d.dx && !d.dy) !== (!sent.dx && !sent.dy) || d.f !== sent.f; if (!turned && d.x === sent.x && d.y === sent.y) return;
        const due = wroteAt + (turned ? 200 : 1000) - clock(); clearTimeout(moveT); if (due <= 0) write(); else moveT = setTimeout(write, due);
      },
      wear(l) { who.l = looks(l); if (here && live) quiet(B.update(my, { l: who.l, t: B.TS })); },      // something else on after a trade
      busy(on, k) { if (k != null) who.k = int(k, 999999); if (b === !!on) return; b = !!on; if (here && live) B.update(my, { b, k: who.k, t: B.TS }).catch(() => { if (here && live) quiet(enter()); }); },
      say(text) {                                                  // true: it is on its way
        const m = cleanChat(text), t = clock(); if (!m || !here || !live || sayAt > t) return false; const due = Math.max(0, sayAt + 1500 - t); sayAt = t + due;
        setTimeout(() => {
          if (!here || !live) return; const p = at + '/chat/' + B.key(at + '/chat'); mine.push(p); quiet(B.set(p, { u: uid, n: who.n, m, t: B.TS }).then(() => B.bye(p)));
          if (mine.length > 15) { const o = mine.shift(); quiet(B.bye(o, true)); quiet(B.remove(o)); }
        }, due);
        return true;
      },
      /* the promise has a cancel(): you changed your mind. offer: this is no fight but a trade, and he sees what is offered (online/trade/cloud.js). An older version does not notice such an invitation (a: 'tr') */
      invite(to, offer) {
        if (out) out.stop('late'); let end; const p = new Promise((ok) => { end = ok; }), path = 'inv/' + to + '/' + uid, o = out = { to, off: null, h: null, t: 0, over: false }; const stay = hold();
        const stop = (why, link) => {
          if (o.over) return; o.over = true; if (out === o) out = null; clearTimeout(o.t); if (o.off) o.off(); if (o.h && !link) o.h.cancel(); if (o.off && live) { quiet(B.bye(path, true)); quiet(B.remove(path)); } stay();
          end({ ok: !!link, link: link || null, why: link ? null : why });
        };
        o.stop = stop; o.left = () => setTimeout(() => { if (!o.h || !o.h.claimed) stop('gone'); }, 1500);       // (he may have said yes and left for the duel)
        p.cancel = () => stop('late');
        (async () => {
          if (!people[to]) return stop('gone'); const h = await host({ only: to, once: true, offer }); if (!h) return stop('late'); o.h = h; if (o.over) return h.cancel();
          quiet(B.bye(path)); await lim(B.set(path, Object.assign({ n: who.n, c: h.code, l: who.l, t: B.TS }, offer ? { a: 'tr' } : null)), 8000); if (o.over) { quiet(B.remove(path)); return; }
          o.off = B.on(path, 'value', (v) => { if (v && v.a === 'no' && !h.claimed) stop('no'); }); o.t = setTimeout(() => { if (!h.claimed) stop('late'); }, CALL);
          const link = await h.link; stop('gone', link);
        })().catch(() => stop('late'));
        return p;
      },
      /* let the cats fight (online/arena/kitty-fight.js): the promise gives { ok, seed, why: 'no' | 'full' | 'gone' | 'late' } and has a cancel(). Both sides work out the same end from the two looks and the seed */
      cats(to) {
        if (out) out.stop('late'); let end, off = null, t = 0, over = false; const p = new Promise((ok) => { end = ok; }), path = 'inv/' + to + '/' + uid, c = rid(8, 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'), stay = hold(), o = out = { to };
        const stop = (r) => { if (over) return; over = true; if (out === o) out = null; clearTimeout(t); if (off) off(); if (live) { quiet(B.bye(path, true)); quiet(B.remove(path)); } stay(); end(r); };
        o.stop = () => stop({ ok: false, why: 'late' }); o.left = () => stop({ ok: false, why: 'gone' }); p.cancel = o.stop;
        (async () => {
          if (!people[to]) return stop({ ok: false, why: 'gone' }); quiet(B.bye(path)); await lim(B.set(path, { n: who.n, c, l: who.l, t: B.TS, a: 'kf' }), 8000); if (over) { quiet(B.remove(path)); return; }
          off = B.on(path, 'value', (v) => { const a = v && v.a; if (a === 'kfok') stop({ ok: true, seed: c }); else if (a === 'no' || a === 'full') stop({ ok: false, why: a }); }); t = setTimeout(o.stop, CALL);
        })().catch(o.stop);
        return p;
      },
      /* watch the fight of somebody here. The promise gives { ok, view, why: 'over' | 'no' | 'gone' | 'late' | 'net' } and has a cancel().
         view.first: the place and the two fighters, view.about(fn): the same again whenever it changes, view.listen(fn): every newer picture, view.lost: the room is gone (it may come back), view.shut, view.close(): I leave */
      watch(to) {
        if (view) view.close(); let end, at = '', open = false, over = false, fn = null, fn0 = null, last = null, w0 = null; const p = new Promise((ok) => { end = ok; }), path = 'inv/' + to + '/' + uid, O = [], stay = hold();
        const V = view = { first: null, lost: false, shut: false, listen(f) { fn = f; if (last) tell(f, last); }, about(f) { fn0 = f; if (w0) tell(f, w0); }, close: () => stop('late') };
        const stop = (why) => { if (over) return; over = V.shut = true; if (view === V) view = null; clearTimeout(t); O.splice(0).forEach((f) => f()); if (live) { quiet(B.bye(path, true)); quiet(B.remove(path)); } stay(); if (!open) end({ ok: false, view: null, why }); };
        const ask = () => { quiet(B.bye(path)); return B.set(path, { n: who.n, c: '*', l: who.l, t: B.TS }); }, word = (v) => { try { return typeof v === 'string' && v.length < 8000 ? JSON.parse(v) : null; } catch (e) { return null; } };
        const ready = () => { if (open || over || !V.first || !last) return; open = true; clearTimeout(t); end({ ok: true, view: V, why: null }); };
        const find = async (code) => {                                                                   // which of the two is he? His side of the room has the pictures
          at = 'duel/' + code; const h = await lim(B.get(at + '/h/u'), 7000), my = at + '/s/' + (h === to ? 'h' : 'g') + '/w'; if (over) return; if (!h) return stop('over');
          O.push(B.on(my + '0', 'value', (v) => { const m = word(v); if (m) { w0 = m; V.first = V.first || m; if (fn0) tell(fn0, m); } ready(); }), B.on(my, 'value', (v) => { const m = word(v); V.lost = open && !m; if (!m) return; last = m; if (fn) tell(fn, m); ready(); }));
        };
        const t = setTimeout(() => stop(live ? 'late' : 'net'), 10000), line = (on) => { if (on) quiet(ask()); }; lineSubs.add(line); O.push(() => lineSubs.delete(line)); p.cancel = () => stop('late');      // (my line was broken: the server has deleted my entry)
        (async () => {
          if (!people[to]) return stop('gone'); await lim(ask(), 8000); if (over) { quiet(B.remove(path)); return; }
          O.push(B.on(path, 'value', (v) => { const a = v && v.a; if (at || over || typeof a !== 'string' || !a) return; if (/^[A-Z0-9]{4}$/.test(a)) find(a).catch(() => stop('net')); else stop(a === 'over' ? 'over' : 'no'); }));
        })().catch(() => stop('net'));
        return p;
      },
      drop() { here = false; quiet(B.remove(my)); quiet(B.bye(my, true)); },
      async leave() {
        if (!here) return; here = false; if (room === R) room = null; clearTimeout(moveT); offs.splice(0).forEach((f) => f()); if (out) out.stop('late'); if (view) view.close(); crowd.clear(); faces.clear(); turns++; seats();
        const w = [post()]; if (live) for (const p of mine.concat(my)) w.push(B.remove(p), B.bye(p, true)); await quiet(lim(Promise.all(w.map(quiet)), 2500)); free();
      }
    };
    function invited(v, from, tries) {
      if (here && v && v.c === '*') { guest(v, from); return; } goes(from);          // he does not want to fight me, only to watch
      if (here && v && v.a === 'kf' && typeof v.c === 'string' && people[from] && !(asked[from] && asked[from].code === v.c) && B.time() - v.t < 40000) {
        const p = people[from], path = 'inv/' + uid + '/' + from, i = asked[from] = { uid: from, n: p.n, l: p.l, code: v.c, seed: v.c, done: false, gone: null, say(a) { if (i.done) return; i.done = true; if (live) quiet(B.update(path, { a })); setTimeout(() => { if (asked[from] === i) delete asked[from]; }, 1500); } }; tell(on.cats, i); return;
      }
      const deal = !!v && v.a === 'tr'; if (!here || !v || (v.a && !deal) || typeof v.c !== 'string' || typeof v.t !== 'number' || (asked[from] && asked[from].code === v.c)) return; const path = 'inv/' + uid + '/' + from, old = () => B.time() - v.t > 40000;
      if (old()) { quiet(B.remove(path)); return; } if (!people[from]) { if (tries < 3) setTimeout(() => invited(v, from, tries + 1), 700); return; }   // only from somebody in this room
      const p = people[from], i = asked[from] = {
        uid: from, n: p.n, l: p.l, code: v.c, trade: deal, offer: null, done: false, gone: null,                                 // gone = fn: called when the invitation is taken back
        async accept() { if (i.done || old()) return { ok: false, link: null }; i.done = true; const r = await N.duelJoin(v.c, deal); if (asked[from] === i) delete asked[from]; quiet(B.remove(path)); return { ok: r.ok, link: r.link }; },
        decline() { if (i.done) return; i.done = true; if (asked[from] === i && live) quiet(B.update(path, { a: 'no' })); }
      };
      if (!deal) { tell(on.invite, i); return; } if (/^[A-Z0-9]{4,8}$/.test(v.c)) quiet(lim(B.get('duel/' + v.c + '/s/h/wo'), 6000)).then((w) => { i.offer = w; if (here && !i.done && asked[from] === i) tell(on.invite, i); });
    }
    return R;
  }
