/* online/duel/page.js: the 1v1 page: make a code or enter one */

/* ---------- the page: make a code or enter one ---------- */
const dlTidy = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
const dlSay = (side, key, bad) => { const el = $('dl-say' + side); el.textContent = key ? lang(key) : ''; el.classList.toggle('bad', !!bad); };
function openVersus() { dlBind(); dlDrop(); state = 'versus'; Input.reset(); $('dl-in').value = ''; dlSay('l', ''); dlSay('r', ''); dlBuild(); showScreen('scr-versus'); if (dlStands()) standsPrep(); }   // (the place is painted bit by bit while they wait for each other)
function dlBuild() {
  const H = DL.host, code = H && H.code; $('dl-coins').textContent = save.coins;
  $('dl-lt').textContent = lang(code ? 'dlYours' : 'dlFriend'); $('dl-new').hidden = !!code; $('dl-new').disabled = !!H; $('dl-wait').hidden = !code;
  if (code) { $('dl-code').replaceChildren(...[...code].map((ch) => { const b = document.createElement('b'); b.textContent = ch; return b; })); $('dl-code').setAttribute('aria-label', [...code].join(' ')); $('dl-copy').textContent = lang(dlShares() ? 'dlShare' : 'dlCopy'); }
  $('dl-go').disabled = $('dl-in').disabled = !!DL.join;
}
function dlDrop() {   // leaving: the code is worth nothing any more
  const H = DL.host; DL.host = null; DL.join = null; if (H && H.h) try { H.h.cancel(); } catch (e) { /* gone already */ }
  if (DL.now && !(G && G.duel === DL.now)) { const D = DL.now; DL.now = null; dlHang(D); }
}
function dlLeave() { dlDrop(); $('dl-in').blur(); toMenu(); }
function dlMake() {
  if (DL.host || DL.now) return; const H = DL.host = { code: '', h: null }; dlSay('l', 'dlMeet'); dlBuild();
  const bad = () => { if (DL.host !== H) return; DL.host = null; dlBuild(); dlSay('l', 'errNet', true); };
  if (typeof Net === 'undefined') { bad(); return; }
  Promise.resolve(Net.duelHost()).then((h) => {
    if (DL.host !== H) { if (h) h.cancel(); return; }   // the page was left meanwhile
    if (!h || !h.code) { bad(); return; }
    H.h = h; H.code = String(h.code); dlSay('l', ''); dlBuild();
    return Promise.resolve(h.link).then((link) => {
      if (DL.host !== H) { if (link) link.close(); return; }
      if (!link) { bad(); return; }
      DL.host = null; DL.join = null; sfx('horn'); buzz(60); dlBuild(); dlSay('l', 'dlMeet'); startDuel({ link, foe: link.peer, bot: null, from: 'code' });
    });
  }).catch(bad);
}
function dlJoin() {
  const code = dlTidy($('dl-in').value); $('dl-in').blur(); if (DL.join || DL.now) return;
  if (code.length < 4) { dlSay('r', 'dlShort', true); return; }
  if (DL.host && DL.host.code === code) { dlSay('r', 'dlOwn', true); return; }
  const J = DL.join = {}, done = (r) => {
    const link = r && r.ok && r.link; if (DL.join !== J) { if (link) link.close(); return; }
    DL.join = null; if (!link) { dlBuild(); dlSay('r', { nocode: 'dlNoCode', full: 'dlFull', away: 'dlAway' }[r && r.err] || 'errNet', true); return; }
    const H = DL.host; DL.host = null; if (H && H.h) try { H.h.cancel(); } catch (e) { /* gone already */ }
    dlBuild(); startDuel({ link, foe: link.peer, bot: null, from: 'code' });
  };
  dlBuild(); dlSay('r', 'dlMeet'); if (typeof Net === 'undefined') { done(null); return; }
  Promise.resolve(Net.duelJoin(code)).then(done, () => done(null));
}
const dlShares = () => isTouch && !!navigator.share;
function dlCopy() {
  const code = DL.host && DL.host.code; if (!code) return;
  const ok = () => { const b = $('dl-copy'); b.textContent = lang('dlCopied'); setTimeout(() => { if (DL.host && DL.host.code) dlBuild(); }, 1500); };
  const old = () => { const t = document.createElement('textarea'); t.value = code; t.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.append(t); t.select(); try { if (document.execCommand('copy')) ok(); } catch (e) { /* he can read it out */ } t.remove(); };
  const clip = () => { try { navigator.clipboard.writeText(code).then(ok, old); } catch (e) { old(); } };
  if (!dlShares()) { clip(); return; }
  try { navigator.share({ text: lang('dlInvite', { c: code }) }).catch((e) => { if (!e || e.name !== 'AbortError') clip(); }); } catch (e) { clip(); }
}
function dlBind() {
  if (DL.bound) return; DL.bound = true;
  const tap = (id, fn) => $(id).addEventListener('click', (e) => { e.currentTarget.blur(); if (Trans.blocking) return; sfx('ui'); fn(e); });
  tap('dl-back', dlLeave); tap('dl-new', dlMake); tap('dl-copy', dlCopy); tap('dl-yes', dlGiveUp); tap('dl-no', () => dlAsk(false)); tap('dw-back', dwLeave);
  $('dl-form').addEventListener('submit', (e) => { e.preventDefault(); if (Trans.blocking) return; sfx('ui'); dlJoin(); });
  const inp = $('dl-in'); inp.addEventListener('input', () => { const v = dlTidy(inp.value); if (v !== inp.value) inp.value = v; dlSay('r', ''); });
  inp.addEventListener('paste', (e) => { const t = e.clipboardData && e.clipboardData.getData('text'); if (!t) return; e.preventDefault(); const m = t.toUpperCase().match(/\b[A-Z0-9]{4}\b/g); inp.value = m ? m[m.length - 1] : dlTidy(t); dlSay('r', ''); });   // a whole message may be pasted: the code stands at its end
  window.addEventListener('keydown', (e) => { if (state === 'versus' && e.code === 'Escape' && !Trans.blocking) { sfx('ui'); dlLeave(); } });
  /* any tap or key says: enough of the cats */
  cvs.addEventListener('pointerdown', (e) => { const r = cvs.getBoundingClientRect(), p = Input.pausePos(); if (Math.hypot((e.clientX - r.left) / SCALE - p.x, (e.clientY - r.top) / SCALE - p.y) > 26) dlSkip(); });
  window.addEventListener('keydown', (e) => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && keyAct(e.code) !== 'pause') dlSkip(); });
  window.addEventListener('pagehide', () => {
    const D = DL.now; dlDrop(); if (D && D.link && !D.over) {
      if (D.fightT >= DL_EARLY) { save.career.streak = 0; persist(); }   // closing the game in the middle of a fight is losing it
      dlSend(D, 'bye', 0); try { D.link.close(); } catch (e) { /* too late */ } } });
  const face = (kit) => () => { const K = LOOKS.hero, k = kit(); LOOKS.hero = k ? k.K : K; try { PORTRAITS.knight(); } finally { LOOKS.hero = K; } };
  PORTRAITS.rival = face(() => DL.now && DL.now.kit); for (const i of [0, 1]) PORTRAITS['watch' + i] = face(() => G && G.watch && G.watch.k[i].kit);
}
