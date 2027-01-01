/* online/net/line.js: the line between two players: straight from phone to phone, or through the database (part of Net) */

  /* ---------- the line between the two ----------
     Straight from phone to phone (WebRTC) when possible, otherwise through the database (m/h and m/g of the room). Both are always listened
     to; what we send goes straight as long as an answer came straight in the last 1.7 s. Every event has a number and every packet says how
     many events have arrived (a), so nothing gets lost or comes twice when the way changes in the middle of a fight.
     A packet: { i, y, d } event number i of type y, { s, d } state number s, { p } what time is it with you, { o, q } your time p was o, I kept it for q ms, { u } no direct line here */
  function openLink(role, at, foe, onEnd, trade) {                 // (trade: unlike a fight it does not stop the save from being synced)
    const his = role === 'h' ? 'g' : 'h', out = at + '/m/' + role, sig = at + '/s/', free = hold(), born = clock(), offs = [], hs = {}, box = [], mail = [], early = {}, L = { role, code: at.slice(5), kind: 'relay', peer: foe, rtt: 0, send, state, on, close, show: (k, v) => (!db() || over ? null : v === null ? B.remove(sig + role + '/' + k) : B.set(sig + role + '/' + k, v)) };
    let pc = null, evc = null, stc = null, plain = RELAY || !window.RTCPeerConnection, hisPlain = false, direct = false, mute = false, open = false, over = false, bye = 0, left = false, deaf = false, there = true, wall = Date.now(), settle;
    let outN = 0, inN = 0, seq = 0, seen = 0, pong = -1e9, heard = born, relayed = false, pingAt = 0, beat = -1e9, due = 0, st, stT = 0, echo = 0, echoAt = 0, told = 0, deafen = null; const ready = new Promise((ok) => { settle = ok; });
    if (!trade) links++;
    const db = () => live && there, canGo = (ch) => ch && ch.readyState === 'open' && !mute, pack = (m) => { if (inN) m.a = told = inN; return JSON.stringify(m); };
    const wire = (ch, m) => { if (canGo(ch)) try { ch.send(pack(m)); return true; } catch (e) { /* it just closed */ } return false; };
    function carry(e) {                                            // one event, over the way that works now
      e.w = clock(); if (direct && wire(evc, { i: e.i, y: e.y, d: e.d })) return;
      if (db()) { e.r = true; quiet(B.set(out + '/e/e' + e.i, pack({ i: e.i, y: e.y, d: e.d }))); }
    }
    function pulse(withState) {                                    // through the database: my newest state, or only a sign of life
      if (!db()) return; const t = clock(), m = { p: Math.round(t), u: plain ? 1 : 0 }; if (echo) { m.o = echo; m.q = Math.round(t - echoAt); } if (withState) { m.s = ++seq; m.d = st; st = undefined; } beat = t; quiet(B.set(out + '/s', pack(m)));
    }
    function hear(text, relay) {
      let m; try { m = JSON.parse(text); } catch (e) { return; } if (!m || typeof m !== 'object' || over || deaf || (mute && !relay)) return; const t = clock(); heard = t; if (relay) relayed = true;
      if (m.a) while (mail.length && mail[0].i <= m.a) { const e = mail.shift(); if (e.r && db()) quiet(B.remove(out + '/e/e' + e.i)); }
      if (m.u) hisPlain = true;
      if (m.p) { if (relay) { echo = m.p; echoAt = t; } else wire(stc, { o: m.p }); }
      if (m.o) { const r = t - m.o - (+m.q || 0); if (r >= 0 && r < 30000) L.rtt = Math.round(L.rtt ? L.rtt * 0.7 + r * 0.3 : r) || 1; if (!relay) pong = t; }
      if (m.i > inN && m.i < inN + 500) { early[m.i] = m; for (let e; (e = early[inN + 1]); ) { delete early[++inN]; if (e.y === '~') { left = true; box.push(['close']); } else if (typeof e.y === 'string') box.push([e.y, e.d]); } flush(); }
      if (m.i && relay && told < inN) beat = -1e9;                 // tell him soon that it arrived
      if (left && !bye) { bye = t; if (!wire(evc, {})) pulse(); if (!open) finish(); }
      if (m.s > seen) { seen = m.s; if (open && !bye) (hs.state || []).forEach((f) => tell(f, m.d)); }
    }
    /* what arrives before the game listens waits here, in order */
    function flush() { for (let k = 0; k < box.length;) { const f = hs[box[k][0]]; if (f && open && (!bye || left)) { const d = box.splice(k, 1)[0][1]; f.forEach((g) => tell(g, d)); } else k++; } }
    function on(type, fn) { (hs[type] = hs[type] || []).push(fn); Promise.resolve().then(flush); }
    function send(type, data) { if (over || bye) return; const e = { i: ++outN, y: String(type), d: data }; mail.push(e); carry(e); }
    function state(data) { if (over || bye) return; st = data; pump(); }
    function pump() {                                              // 25 states a second straight, 8 through the database; the last one always goes out
      if (over || st === undefined) return; const t = clock(); if (t < due - 1) { if (!stT) stT = setTimeout(() => { stT = 0; pump(); }, due - t); return; }
      due = Math.max(due + (direct ? 40 : 125), t); if (!direct) pulse(true); else if (stc.bufferedAmount < 20000 && wire(stc, { s: ++seq, d: st })) st = undefined;
    }
    function close() { if (over || bye) return; bye = clock(); const e = { i: ++outN, y: '~' }; mail.push(e); carry(e); if (direct && db()) { e.r = true; quiet(B.set(out + '/e/e' + e.i, pack({ i: e.i, y: '~' }))); } if (!open) settle(false); }
    function finish() {
      if (over) return; over = true; if (!trade) links--; clearInterval(timer); clearTimeout(stT); offs.splice(0).forEach((f) => f()); window.removeEventListener('pagehide', close); if (pc) try { pc.close(); } catch (e) { /* closed already */ } settle(false); free(); onEnd();
    }
    const timer = setInterval(tick, 100);
    function tick() {
      const t = clock(), w = Date.now(), slept = w - wall > 8000; wall = w; if (over) return; if (t - pingAt > 500 && canGo(stc)) { pingAt = t; wire(stc, { p: Math.round(t) || 1 }); }
      const d = !!canGo(evc) && t - pong < 1700; if (d !== direct) { direct = d; L.kind = d ? 'p2p' : 'relay'; L.rtt = 0; if (!d) beat = -1e9; mail.forEach(carry); }
      if (deafen && direct && t - born > 12000) { deafen(); deafen = null; }                                // both know the way straight: what else is written there is for those who watch
      if (!direct && !left) { if (t - beat > 1500) pulse(); for (const e of mail) if (t - e.w > 1200) carry(e); }
      if (bye) { if (t - bye > (left ? 400 : 1500) || (!left && !mail.length)) finish(); return; }                       // a goodbye waits for its answer, but not long
      if (!open) { if (direct || (relayed && (plain || hisPlain || t - born > 6000))) { open = true; settle(true); } else if (slept || t - born > (relayed ? 14000 : 8000)) finish(); return; }      // no sign of him for 8 s: he is not there
      if (slept || t - heard > 8000) { deaf = left = true; bye = t - 9e9; box.push(['close']); flush(); }                  // nothing for 8 s: he is gone. Or this phone was locked for so long that he has given up, even if old packets of his come in now
    }
    /* the way straight: the two exchange what WebRTC needs through the room (s/h and s/g) */
    let signs = 0; const sign = (k, v) => { if (db() && !over) quiet(B.set(sig + role + '/' + k + signs++, JSON.stringify(v))); };
    if (!plain) try {
      pc = new RTCPeerConnection({ iceServers: MOCK ? [] : [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] });
      evc = pc.createDataChannel('e', { negotiated: true, id: 0 }); stc = pc.createDataChannel('s', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }); for (const ch of [evc, stc]) ch.onmessage = (e) => hear(e.data, false);
      evc.onclose = () => { heard = Math.min(heard, clock() - 4000); };      // he shut his end: if the database is silent for 4 s too, he is gone
      pc.onicecandidate = (e) => { if (e.candidate) sign('c', { candidate: e.candidate.candidate, sdpMid: e.candidate.sdpMid, sdpMLineIndex: e.candidate.sdpMLineIndex }); };
      const mine = async (d) => { await pc.setLocalDescription(d); sign('d', { type: pc.localDescription.type, sdp: pc.localDescription.sdp }); }, soon = []; let known = false, row = Promise.resolve();
      offs.push(deafen = B.on(sig + his, 'child_added', (v, k) => {
        if (k[0] === 'w') return; row = row.then(async () => {
          const m = JSON.parse(v); if (over) return;
          if (k[0] === 'd') { await pc.setRemoteDescription(m); known = true; for (const c of soon.splice(0)) await quiet(pc.addIceCandidate(c)); if (role === 'g') await mine(await pc.createAnswer()); }
          else if (known) await quiet(pc.addIceCandidate(m)); else soon.push(m);
        }).catch((e) => console.warn('direct line', e));
      }));
      if (role === 'h') pc.createOffer().then(mine).catch(() => { plain = true; });
    } catch (e) { plain = true; }
    offs.push(B.on(at + '/m/' + his + '/s', 'value', (v) => { if (v) hear(v, true); }), B.on(at + '/m/' + his + '/e', 'child_added', (v) => hear(v, true)));
    offs.push(B.on(at + '/h', 'value', (v) => { const was = there; there = !!v; if (there && !was && !direct) { beat = -1e9; mail.forEach(carry); } if (!there && !open && role === 'g') setTimeout(() => { if (!there && !open) finish(); }, 2500); }));     // the room is gone while the host has no connection: nobody could write into it, so wait until it is back
    window.addEventListener('pagehide', close); tick();
    if (TEST) L.test = { mute: (on) => { mute = on; }, mail, get inN() { return inN; } };
    return { api: L, ready, close, stop: finish, left: () => left, there: () => there };
  }
