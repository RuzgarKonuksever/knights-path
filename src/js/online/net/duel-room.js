/* online/net/duel-room.js: a room for two, with a code (part of Net) */

  /* ---------- meeting for a duel: one makes a room with a code, the other enters the code ---------- */
  const CODE = 4, ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', OLD = 900000;      // letters of a code (the rules allow 4 to 8), without 0 O 1 I L; an older room is dead
  const foeOf = (v) => (v && typeof v === 'object' && typeof v.u === 'string' ? { uid: v.u.slice(0, 128), n: cleanName(v.n), l: looks(v.l) } : null);
  /* o.only: the only one who may come in (an invitation), o.once: give up when the line to the first guest does not work, o.offer: it is for a trade, and this is offered */
  async function host(o) {
    if (!(await N.ready())) return null; const free = hold(); if (!(await up(9000))) { free(); return null; } await quiet(named());
    const me = self(), offs = [], put = (g) => B.set(at, Object.assign({ h: me, t: B.TS }, g ? { g } : null, o && o.offer ? { s: { h: { wo: o.offer } } } : null)); let at = '', code = '', over = false, given = false, guest = null, link = null, end;
    for (let k = 0; ; k++) {
      do code = rid(CODE, ABC); while (cleanChat(code) !== code); at = 'duel/' + code;
      try { await lim(put(), 6000); break; } catch (e) { if (k > 3 || !live || !/denied/i.test(e.message)) { quiet(B.remove(at)); free(); return null; } }     // the rules refuse a code that is in use: draw another one. No answer at all: my line is dead
    }
    quiet(B.bye(at)); hosts++; const H = { code, claimed: false, link: new Promise((ok) => { end = ok; }), cancel() { if (given) return; if (link) link.close(); finish(null); } };
    const finish = (L) => { if (over) return; over = true; hosts--; clearTimeout(tooLong); offs.splice(0).forEach((f) => f()); end(L); if (live) { quiet(B.remove(at)); quiet(B.bye(at, true)); } free(); };
    /* our line was broken (a phone that switched to the messenger to send the code): if the server has deleted the room, put it back */
    const again = async () => { if (over || !live) return; const v = await lim(B.get(at), 7000); if (!v && !over) await put(guest); if (!over) await B.bye(at); };
    const tooLong = setTimeout(() => { if (!link) finish(null); }, OLD - 60000), line = (on) => { if (on) quiet(again()); }; lineSubs.add(line); offs.push(() => lineSubs.delete(line));
    let quit = false, there = true; offs.push(B.on(at + '/h', 'value', (v) => { there = !!v; if (!v && live) quiet(again()); }), B.on(at + '/g', 'value', (v) => {
      if (link && !given && !v && live && there) { quit = true; link.stop(); }                            // he could not wait any longer (my phone slept), but he may come again
      const foe = foeOf(v); if (over || link || !foe || (o && o.only && foe.uid !== o.only)) return;
      H.claimed = true; guest = v; quit = false; const L = link = openLink('h', at, foe, () => { if (given) finish(null); }, !!(o && o.offer));
      L.ready.then((ok) => { if (link !== L || over) return; if (ok) { given = true; end(L.api); return; } link = null; guest = null; H.claimed = false; if (o && o.once) finish(null); else quiet(quit ? B.update(at, { s: null, m: null }) : put()); });      // he came and vanished: the seat is free again
    }));
    return H;
  }
  N.duelHost = () => host(null).catch(() => null); let sat = '';     // sat: the code where my last try may still hold the seat
  N.duelJoin = async (code, trade) => {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); const no = (err) => { if (free) free(); return { ok: false, link: null, err }; }; let free = null;
    if (code.length < 4 || code.length > 8) return no('nocode');
    try {
      if (!(await N.ready())) return no('net'); free = hold(); if (!(await up(9000))) return no('net'); await named();
      const at = 'duel/' + code, stand = () => B.update(at, { g: null, s: null, m: null }); let seat = '';  // I stand up again and leave the room as clean as it was
      const look = async () => { const v = await lim(B.get(at), 7000), foe = v && foeOf(v.h); seat = (v && v.g && v.g.u) || ''; return !foe || B.time() - v.t > OLD ? 'nocode' : seat ? 'full' : foe; };
      let foe = await look(); if (seat === N.uid && sat === code) { await lim(stand(), 7000); foe = await look(); }      // (only what this page did: on my other device I may be fighting there)
      if (typeof foe === 'string') return no(foe);
      sat = code; try { await lim(B.set(at + '/g', self()), 7000); } catch (e) { foe = await look(); return no(typeof foe === 'string' ? foe : 'net'); }                       // somebody else was quicker
      const L = openLink('g', at, foe, () => {}, trade); if (await L.ready) { sat = ''; free(); return { ok: true, link: L.api, err: null }; }
      if (L.left()) return no('nocode'); if (L.there()) quiet(stand()); return no((await N.reach()) ? 'away' : 'net');      // the server answers me but he does not: his phone is locked, or he is still sending the code
    } catch (e) { return no('net'); }
  };
