/* online/arena/chat.js: the chat */

/* ---------- writing ---------- */
function arHear(m) {
  const mine = AR.room ? m.uid === AR.room.uid : m.uid === Net.uid, text = String(m.m || '').slice(0, 80); if (!text || (mine && (AR.said || !AR.hush))) return;   // (your own words were shown when you sent them)
  arAdd(cleanName(m.n), text, mine, AR.hush, Net.clubOf(m.uid)); if (AR.hush) return;
  const q = AR.men.get(m.uid); if (q) q.say = { m: text, t: AR.t }; if (state === 'arena') sfx('type');
}
function arAdd(n, m, me, past, club) { AR.lines.push({ n, m, me, club, t: past ? -1e9 : performance.now() }); if (AR.lines.length > 60) AR.lines.shift(); arList(); }
/* in the small list a line is bright for 14 s and then faded for good, whether newer ones come or you were away in a duel. AR.old: when the next one fades */
function arFade() {
  const log = $('ar-log'), now = performance.now(); AR.old = 0;
  AR.lines.slice(-6).forEach((l, i) => { const end = l.t + 14000, old = end <= now; log.children[i].classList.toggle('old', old); if (!old && !AR.old) AR.old = end; }); log.classList.toggle('old', !AR.old);
}
function arList() {   // the last lines small, and the whole list when it is open
  const log = $('ar-log'), put = (box, L, tag) => box.replaceChildren(...L.map((l) => { const p = arEl(tag, l.club === 'vip' ? 'vipl' : l.club === 'admin' ? 'adml' : ''); p.append(arEl('b', l.club ? 'cl-' + l.club : l.me ? 'me' : '', l.n), ' ' + l.m); return p; }));
  put(log, AR.lines.slice(-6), 'span'); arFade(); log.hidden = !AR.lines.length || AR.chat; AR.hud = null; if (!AR.chat) return;
  const box = $('ar-lines'), low = box.scrollHeight - box.scrollTop - box.clientHeight < 30, off = AR.net === 'off', sys = off ? 'arNoNet' : ![...AR.men.values()].length ? 'arAlone' : !AR.lines.length ? 'arQuiet' : '';
  put(box, AR.lines, 'p'); if (sys) box.append(arEl('p', 'sys', lang(sys))); if (low) box.scrollTop = box.scrollHeight; $('ar-in').disabled = $('ar-send').disabled = off;
}
function arChat(on) {
  if (on === AR.chat || (on && (AR.page || AR.duel || AR.call))) return; AR.chat = on; $('ar-write').hidden = !on; const f = $('ar-in'); Input.reset();
  if (on) { f.placeholder = lang('arSay'); arList(); $('ar-lines').scrollTop = 1e6; try { f.focus({ preventScroll: true }); } catch (e) { /* no keyboard */ } } else { f.blur(); window.scrollTo(0, 0); arList(); }   // (a phone may have moved the page for its keyboard)
}
function arSay() {
  const f = $('ar-in'), text = cleanChat(f.value.replace(/\s+/g, ' ').trim()); if (!text) { arChat(false); return; }
  if (!AR.room || AR.room.say(text) === false) return;   // (not faster than people can read: it stays in the field)
  AR.said = true; f.value = ''; arAdd(arName(), text, true, false, Net.mine()); AR.me.say = { m: text, t: AR.t }; dayCount('chat'); persist(); arDot(); arChat(false);
}
