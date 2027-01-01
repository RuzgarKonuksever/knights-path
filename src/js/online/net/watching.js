/* online/net/watching.js: others watch my fight, and I watch theirs (part of Net) */

  /* ---------- others watch my fight ----------
     Whoever wants to watch me writes a '*' where an invitation has its code (Room.watch). My game answers with the code of the room where it shows
     the fight, and as long as somebody is there it writes the newest picture 8 times a second: duel/{code}/s/{my side}/w, and w0 with what hardly ever
     changes (land, names, looks, who sits where). One message serves all of them; nobody there: nothing is written. A fight against a computer knight has no room, it gets one for this */
  const crowd = new Map(), faces = new Map(); let stage = null, view = null, turns = 0;          // who wants to watch me: uid → '' (waits for an answer), the code he has got, or '-' (nothing to see), and their names and looks; the fight they see; the one I watch; turns grows whenever somebody comes or goes
  const reply = (u, a) => { if (live) quiet(B.update('inv/' + N.uid + '/' + u, { a })); }, turnAway = (why) => { for (const [u, a] of crowd) if (!a) { crowd.set(u, '-'); reply(u, why); } };
  const seats = () => { if (stage) stage.look(); else turnAway('over'); };                                  // somebody came or went
  const goes = (u) => { if (crowd.delete(u)) { faces.delete(u); turns++; seats(); } };
  function guest(v, u) { faces.set(u, { u, n: cleanName(v.n), l: looks(v.l) }); turns++; crowd.set(u, !v.a ? '' : stage && v.a === stage.code ? v.a : '-'); seats(); }
  /* the duel calls it when it begins (link: the line of the two, null against a computer knight), then on(first, now) when both stand on the field: two
     functions that give w0 and w. n: how many watch, guests: who they are, turns: grows when somebody comes or goes, fresh(): w0 has changed, flush(): show this
     moment at once, stop(): the fight is over */
  N.show = (link) => {
    let first = null, now = null, code = '', own = '', timer = 0, over = false, busy = false, out = 0, last = '', wait = 0; if (stage) stage.stop();
    const text = (f) => { try { const m = f(); return m ? JSON.stringify(m) : ''; } catch (e) { console.error(e); return ''; } };
    const put = (k, v) => (link ? link.show(k, v) : !live || !own ? null : v === null ? B.remove(own + '/s/h/' + k) : B.set(own + '/s/h/' + k, v));
    const beat = () => {                                           // the newest picture; when the line is so slow that four are still on their way, this one is left out
      const s = out < 4 ? text(now) : ''; if (!s || s === last || s.length > 7900) return; const p = put('w', s); if (!p) return;
      last = s; out++; p.then(() => { out--; }, (e) => { out--; if (/denied/i.test(e.message)) back(); });
    };
    const seat = () => { const me = self(); return { h: me, g: me, t: B.TS }; };                             // both seats are mine, so nobody can come in here by accident
    const back = () => { if (over || !own || !live || clock() < wait) return; wait = clock() + 3000; quiet(B.set(own, seat()).then(() => { quiet(B.bye(own)); if (timer) { quiet(put('w0', text(first))); last = ''; } })); };      // my line was broken and the server has deleted the room
    const open = async () => {
      for (let k = 0; k < 5 && live && !over; k++) {
        const q = rid(CODE, ABC); if (cleanChat(q) !== q) continue;
        try { await lim(B.set('duel/' + q, seat()), 6000); own = 'duel/' + q; code = q; quiet(B.bye(own)); return; } catch (e) { if (!/denied/i.test(e.message)) return; }
      }
    };
    const wipe = () => { const at = own; own = ''; if (at) setTimeout(() => { if (live) { quiet(B.remove(at)); quiet(B.bye(at, true)); } }, 2500); }, line = (on) => { if (on) back(); };      // (the last picture may still be on its way to them)
    const S = {
      get code() { return code; }, get n() { let n = 0; if (code) for (const a of crowd.values()) if (a === code) n++; return n; },
      get turns() { return turns; }, get guests() { const L = []; if (code) for (const [u, a] of crowd) if ((!a || a === code) && faces.has(u)) L.push(faces.get(u)); return L; },
      fresh() { if (timer && !over) quiet(put('w0', text(first))); },
      on(f, w) { first = f; now = w; S.look(); },
      async look() {
        if (over || !now || busy) return;
        if (![...crowd.values()].some((a) => !a || a === code)) { if (timer) { clearInterval(timer); timer = 0; last = ''; quiet(put('w', null)); quiet(put('w0', null)); } return; }
        if (!code && link) code = link.code; else if (!code) { busy = true; await open(); busy = false; if (over) { wipe(); return; } if (!code) { turnAway('no'); return; } }
        const come = [...crowd].filter((q) => !q[1]), w0 = come.length ? put('w0', text(first)) : null; if (w0) { quiet(w0); last = ''; beat(); for (const [u] of come) { crowd.set(u, code); reply(u, code); } }      // (the room may be missing for a moment: then the next beat tries again)
        if (!timer) timer = setInterval(() => { beat(); if ([...crowd.values()].includes('')) S.look(); }, 125);
      },
      flush() { if (timer && !over) beat(); },
      stop() {
        if (over) return; S.flush(); over = true; clearInterval(timer); timer = 0; lineSubs.delete(line); if (stage === S) stage = null;
        turnAway('over'); for (const u of crowd.keys()) crowd.set(u, '-'); wipe();
      }
    };
    lineSubs.add(line); return (stage = S);
  };
