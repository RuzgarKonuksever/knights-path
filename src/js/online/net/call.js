/* online/net/call.js: calling a friend to play Endless together (part of Net) */

  /* ---------- calling a friend ----------
     The call is an invitation like those of the arena (inv/{to}/{from}) with a: 'en'. c is the code of a room that only he may enter. Answers: 'no', 'busy'.
     Whoever has friends keeps his line while he looks at the game, so that a call arrives at once */
  N.onCall = null; let earU = '', earOff = null; const called = new Map(), dear = (u) => FR.has(u) && FR.get(u).s === 'ok';
  function deafNow() { earU = ''; if (earOff) { const f = earOff; earOff = null; f(); } for (const i of called.values()) tell(i.gone, i); called.clear(); }
  function listenNow() {
    const uid = N.uid; if (!uid || !B || !N.friends().some((f) => f.s === 'ok')) { deafNow(); return; } if (earU === uid) return; deafNow(); earU = uid; const free = hold(), offs = ['child_added', 'child_changed'].map((ev) => B.on('inv/' + uid, ev, rings));
    offs.push(B.on('inv/' + uid, 'child_removed', (v, u) => { const i = called.get(u); if (i) { called.delete(u); if (!i.done) tell(i.gone, i); } })); earOff = () => { offs.forEach((f) => f()); free(); };
  }
  function rings(v, u) {
    if (!v || v.a !== 'en' || typeof v.c !== 'string' || !/^[A-Z0-9]{4,8}$/.test(v.c) || typeof v.t !== 'number' || !dear(u) || (called.has(u) && called.get(u).code === v.c)) return; const path = 'inv/' + N.uid + '/' + u; if (B.time() - v.t > 60000) { quiet(B.remove(path)); return; }
    const i = { uid: u, n: FR.get(u).n, code: v.c, done: false, gone: null, say(a) { if (i.done) return; i.done = true; called.delete(u); quiet(B.update(path, { a })); },
      async accept() { if (i.done) return { ok: false, link: null }; i.done = true; const r = await N.duelJoin(v.c); called.delete(u); quiet(B.remove(path)); return { ok: r.ok, link: r.link }; } }; called.set(u, i); if (N.onCall) tell(N.onCall, i); else i.say('busy');
  }
  /* the promise gives { ok, link, why: 'no' | 'busy' | 'late' | 'net' } and has a cancel() */
  N.callFriend = (to) => {
    let end, off = null, h = null, t = 0, over = false; const p = new Promise((ok) => { end = ok; }), path = 'inv/' + to + '/' + N.uid;
    const stop = (why, link) => { if (over) return; over = true; clearTimeout(t); if (off) off(); if (h && !link) h.cancel(); if (live) { quiet(B.bye(path, true)); quiet(B.remove(path)); } end({ ok: !!link, link: link || null, why: link ? null : why }); }; p.cancel = () => stop('late');
    (async () => {
      h = await host({ only: to, once: true }); if (!h) return stop('net'); if (over) return h.cancel(); quiet(B.bye(path)); await lim(B.set(path, { n: N.nick(), c: h.code, l: packLook(save.look), t: B.TS, a: 'en' }), 8000); if (over) { quiet(B.remove(path)); return; }
      off = B.on(path, 'value', (v) => { if (v && (v.a === 'no' || v.a === 'busy') && !h.claimed) stop(v.a); }); t = setTimeout(() => { if (!h.claimed) stop('late'); }, 45000); stop('net', await h.link);
    })().catch(() => stop('net')); return p;
  };
  N.friendsNow = () => quiet(on(() => N.friendsLoad()));
