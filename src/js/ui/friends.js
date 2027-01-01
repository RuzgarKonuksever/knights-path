/* ui/friends.js: friends: who is online, who was here when, and writing to them, also when they are away */

const FRI = { sel: '', talk: null, found: null, busy: false };
function openFriends() { sfx('ui'); state = 'friends'; FRI.found = null; $('fr-in').value = ''; buildFriends(); friendTalk(FRI.sel && Net.friends().some((f) => f.uid === FRI.sel && f.s === 'ok') ? FRI.sel : ''); showScreen('scr-friends'); Net.beat().then(() => { if (state === 'friends') buildFriends(); }); }
function leaveFriends() { if (FRI.talk) { FRI.talk.close(); FRI.talk = null; } }
function buildFriends() {
  const box = $('fr-list'), L = Net.friends().sort((a, b) => (b.s === 'ask') - (a.s === 'ask') || (b.m > b.r) - (a.m > a.r) || b.on - a.on || b.t - a.t), rows = [], btn = (txt, cls, fn) => { const b = arEl('button', 'ibtn ' + cls, txt); b.type = 'button'; b.addEventListener('click', (e) => { e.stopPropagation(); sfx('ui'); fn(); }); return b; };
  if (FRI.found) {   // what the search has found
    for (const p of FRI.found) { const r = playerRow(p), f = L.find((q) => q.uid === p.uid); r.append(p.uid === Net.uid ? arEl('small', '', '(' + lang('arYou') + ')') : f && f.s !== 'ask' ? arEl('small', '', lang(f.s === 'ok' ? 'friends' : 'frAsked')) : btn(lang(f ? 'frYes' : 'frAdd'), 'buy', () => friendAsk(p))); rows.push(r); } if (!FRI.found.length) rows.push(arEl('p', 'ar-note', lang('frNobody')));
    const b = btn(lang('back'), '', () => { FRI.found = null; $('fr-in').value = ''; buildFriends(); }); rows.push(b); box.replaceChildren(...rows); return;
  }
  for (const f of L) {
    const ok = f.s === 'ok', r = playerRow(f, ok ? 'button' : 'div'); if (f.uid === FRI.sel) r.classList.add('sel');
    if (f.s === 'ask') { r.lastChild.textContent = lang('frWants'); r.append(btn(lang('frYes'), 'buy', () => friendAsk(f)), btn(lang('arNo'), '', () => friendGo(Net.friendDrop(f.uid)))); } else if (f.s === 'sent') { r.lastChild.textContent = lang('frAsked'); r.append(btn('x', '', () => friendGo(Net.friendDrop(f.uid)))); }
    else { if (f.m > f.r) r.append(arEl('span', 'new', '!')); r.addEventListener('click', () => { sfx('ui'); friendTalk(f.uid); buildFriends(); }); } rows.push(r);
  }
  if (!rows.length) rows.push(arEl('p', 'ar-note', lang('frNone'))); box.replaceChildren(...rows);
}
function friendGo(p, good) { if (FRI.busy) return; FRI.busy = true; p.then((ok) => { FRI.busy = false; if (state !== 'friends') return; FRI.found = null; $('fr-in').value = ''; buildFriends(); if (!FRI.sel) friendSay(lang(ok ? good || 'frPickOne' : 'frFail', friendGo.v)); }); }
function friendAsk(p) { friendGo.v = { n: p.n }; const f = Net.friends().find((q) => q.uid === p.uid); friendGo(Net.friendAdd(p.uid, p.n), f && f.s === 'ask' ? 'frPickOne' : 'frSent'); }
function friendSay(text) { $('fr-lines').replaceChildren(arEl('p', 'sys', text)); }
function friendTalk(uid) {
  leaveFriends(); FRI.sel = uid; const f = Net.friends().find((q) => q.uid === uid), head = $('fr-head'), box = $('fr-lines'); $('fr-say').hidden = !f; head.replaceChildren(); if (!f) { friendSay(lang('frPickOne')); return; }
  const drop = arEl('button', 'ibtn', lang('frDrop')); drop.type = 'button'; drop.addEventListener('click', () => { sfx('ui'); askSure(lang('frSure', { n: f.n }), '', () => { FRI.sel = ''; friendTalk(''); friendGo(Net.friendDrop(uid)); }); }); head.append(arEl('b', f.club ? 'cl-' + f.club : '', f.n), arEl('small', '', f.on ? lang('frOn') : f.t ? ago(f.t) : ''), drop); friendSay(lang('frQuiet')); let any = false;
  const t = FRI.talk = Net.talk(uid, (l) => { if (FRI.talk !== t) return; if (!any) { any = true; box.replaceChildren(); } const low = box.scrollHeight - box.scrollTop - box.clientHeight < 60, p = arEl('p', l.me ? 'me' : '', l.m), d = new Date(l.t); p.append(arEl('small', '', d.toLocaleTimeString(save.lang === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit' }))); box.append(p); if (low || l.me) box.scrollTop = 1e6; });
  t.ok.then((ok) => { if (FRI.talk === t && !ok) friendSay(lang('err_net')); });
}
function bindFriends() {
  $('fr-form').addEventListener('submit', async (e) => { e.preventDefault(); const q = $('fr-in').value.trim(); if (!q) return; sfx('ui'); const L = await Net.find(q); if (state !== 'friends') return; if (!L) { friendSay(lang('err_net')); return; } FRI.found = L; $('fr-in').blur(); buildFriends(); });
  $('fr-say').addEventListener('submit', async (e) => { e.preventDefault(); const f = $('fr-msg'), text = f.value.trim(), t = FRI.talk; if (!text || !t) return; f.value = ''; const ok = await t.say(text); if (!ok && FRI.talk === t) { if (!f.value) f.value = text; $('fr-lines').append(arEl('p', 'sys', lang('frFail'))); $('fr-lines').scrollTop = 1e6; } });
}
