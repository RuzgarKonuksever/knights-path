/* online/two/invite.js: Endless for two: asking a friend from the page of Endless, and being asked */

const TWI = { call: null, n: '', at: '', t: 0, said: '' };
function twoOpen() { if (!online()) return; withNick(() => { TWI.at = 'pick'; TWI.said = ''; $('two-ov').hidden = false; twoList(); Net.beat().then(() => { if (TWI.at === 'pick') twoList(); }); clearInterval(TWI.t); TWI.t = setInterval(() => { if ($('two-ov').hidden) clearInterval(TWI.t); else if (TWI.at === 'pick') Net.friendsNow().then(() => { if (TWI.at === 'pick') twoList(); }); }, 15000); }); }
function twoShut() { TWI.at = ''; clearInterval(TWI.t); const c = TWI.call; TWI.call = null; if (c) c.cancel(); $('two-ov').hidden = true; }
function twoList() {
  const wait = TWI.at === 'wait', L = Net.friends().filter((f) => f.s === 'ok').sort((a, b) => b.on - a.on || b.t - a.t), box = $('two-list'); $('two-text').textContent = wait ? lang('twoWait', { n: TWI.n }) : TWI.said || lang('twoWho'); $('two-fr').hidden = wait; box.hidden = wait; if (wait) return;
  box.replaceChildren(...L.map((f) => { const r = playerRow(f); if (f.on) { const b = arEl('button', 'ibtn buy', lang('twoCall')); b.type = 'button'; b.addEventListener('click', () => twoCallHim(f)); r.append(b); } return r; })); if (!L.length) box.append(arEl('p', 'ar-note', lang('twoNone'))); else if (!L.some((f) => f.on)) box.prepend(arEl('p', 'ar-note', lang('twoOff')));
}
function twoCallHim(f) {
  sfx('ui'); TWI.at = 'wait'; TWI.n = f.n; twoList(); const c = TWI.call = Net.callFriend(f.uid);
  c.then((r) => { if (TWI.call !== c) { if (r.link) try { r.link.close(); } catch (e) { /* closed */ } return; } TWI.call = null; if (r.ok) { TWI.at = ''; clearInterval(TWI.t); $('two-ov').hidden = true; sfx('horn'); startTwo({ link: r.link, lead: true, foe: r.link.peer }); return; }
    TWI.at = 'pick'; TWI.said = lang({ no: 'twoNo', busy: 'twoBusy', late: 'twoLate' }[r.why] || 'twoNet', { n: f.n }); sfx('ui'); twoList(); });
}
/* a friend asks me, wherever I am. Whoever is fighting is not disturbed */
const twoFree = () => popOk() && !POP.on && !Trans.active && !TWI.call && !TWO.now && !TR && $('sure-ov').hidden && $('chest-ov').hidden && $('scr-nick').hidden && !(state === 'arena' && (AR.call || AR.ask || AR.page || (AR.card && ['ask', 'call', 'wait'].includes(AR.card.kind))));
function twoCalled(i) {
  if (!twoFree()) { i.say('busy'); return; } const n = i.n; twoShut(); sfx('horn'); buzz(60); let open = true; i.gone = () => { if (open) { open = false; sureDone(null); } };
  askSure(lang('twoAsked', { n }), '', async () => {
    open = false; const r = await i.accept(); if (!r.ok) { popAdd({ title: lang('endless'), text: lang('twoJoinFail', { n }) }); return; }
    if (!popOk() || Trans.active) { r.link.close(); return; } if (state === 'arena') { arShut(); arChat(false); arLeave(); } startTwo({ link: r.link, lead: false, foe: r.link.peer });
  }, '', () => { open = false; i.say('no'); });
}
function bindTwo() {
  $('mode-two').addEventListener('click', () => { if (Trans.blocking) return; sfx('ui'); twoOpen(); }); $('two-no').addEventListener('click', () => { sfx('ui'); if (TWI.at === 'wait') { const c = TWI.call; TWI.call = null; if (c) c.cancel(); TWI.at = 'pick'; TWI.said = ''; twoList(); } else twoShut(); });
  $('two-fr').addEventListener('click', () => { twoShut(); openFriends(); }); window.addEventListener('pagehide', () => { const W = TWO.now; if (W && !W.done && W.link) try { W.link.close(); } catch (e) { /* too late */ } });
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && !$('two-ov').hidden) { e.stopImmediatePropagation(); twoShut(); } }, true); if (online()) Net.onCall = twoCalled;
}
