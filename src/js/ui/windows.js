/* ui/windows.js: the small windows over everything: "are you sure?", choosing a player, news and presents */

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => '&#' + m.charCodeAt(0) + ';');
/* ---------- are you sure? Asked before everything that costs coins ---------- */
const SURE = { yes: null, no: null };
function askSure(text, pic, yes, more, no) { SURE.yes = yes; SURE.no = no || null; $('sure-more').textContent = more || ''; $('sure-text').textContent = text; $('sure-pic').innerHTML = pic || ''; $('sure-ov').hidden = false; $('sure-yes').focus({ preventScroll: true }); }
function sureDone(ok) { if ($('sure-ov').hidden) return; const f = ok ? SURE.yes : ok === null ? null : SURE.no; SURE.yes = SURE.no = null; $('sure-ov').hidden = true; if (!ok) sfx('ui'); if (f) f(); }      // (null: the question is no longer asked)

/* ---------- choosing a player by name ---------- */
const PICK = { then: null, n: 0 };
function askPlayer(text, then) { PICK.then = then; $('pick-text').textContent = text; $('pick-in').value = ''; $('pick-ov').hidden = false; pickList(); setTimeout(() => { try { $('pick-in').focus(); } catch (e) { /* no keyboard */ } }, 60); }
function pickShut() { PICK.then = null; PICK.n++; $('pick-in').blur(); $('pick-ov').hidden = true; }
async function pickList() {
  const my = ++PICK.n, name = $('pick-in').value, box = $('pick-list'), L = await (name.trim() ? Net.find(name) : Net.players()); if (my !== PICK.n || $('pick-ov').hidden) return;
  box.replaceChildren(...(L || []).slice(0, 12).map((p) => { const b = playerRow(p, 'button'); b.addEventListener('click', () => { const f = PICK.then; pickShut(); sfx('ui'); if (f) f(p); }); return b; })); if (!L || !L.length) box.append(arEl('p', 'ar-note', lang(L ? 'frNobody' : 'err_net')));
}
/* one player in a list: online or when he was here last */
function playerRow(p, tag) { const r = arEl(tag || 'div', 'fr-row' + (p.on ? ' on' : '')); if (tag === 'button') r.type = 'button'; r.append(arEl('b', p.club ? 'cl-' + p.club : '', p.n), arEl('small', '', p.on ? lang('frOn') : p.t ? ago(p.t) : '')); return r; }
function ago(t) { const m = Math.max(0, Math.floor((Net.time() - t) / 60000)); return m < 1 ? lang('agoNow') : m < 60 ? lang('agoMin', { n: m }) : m < 1440 ? lang('agoHour', { n: Math.floor(m / 60) }) : lang('agoDay', { n: Math.floor(m / 1440) }); }

/* ---------- news and presents: one after the other, only where nobody is fighting ---------- */
const POP = { q: [], on: false, t: 0 };
const popOk = () => ['menu', 'shop', 'armory', 'trophies', 'levels', 'friends', 'vip', 'admin', 'mode'].includes(state) && !SET.open || (state === 'arena' && !AR.duel && !AR.kf);
function popAdd(p) { POP.q.push(p); popNext(); }
function popNext() {
  clearTimeout(POP.t); if (POP.on || !POP.q.length) return; if (!popOk() || Trans.blocking || !$('sure-ov').hidden || !$('chest-ov').hidden) { POP.t = setTimeout(popNext, 700); return; }
  const p = POP.q.shift(); POP.on = true; $('pop-title').textContent = p.title; $('pop-text').textContent = p.text || ''; $('pop-pics').innerHTML = (p.pics || []).join(''); $('pop-ov').hidden = false; Input.reset(); sfx(p.pics ? 'chestwin' : 'horn', 3); if (p.seen) p.seen();
}
function popDone() { if ($('pop-ov').hidden) return; sfx('ui'); $('pop-ov').hidden = true; POP.on = false; if (state === 'arena') AR.eat = performance.now() + 350; refreshMenu(); popNext(); }
const giftPic = (k) => (k === 'coins' ? '<img class="k-potion" src="' + coinPile(250) + '" alt="">' : k === 'chest' ? '<img class="k-potion" src="' + chestArt(false) + '" alt="">' : k === 'potion' ? '<img class="k-potion" src="' + iconFlask().toDataURL() + '" alt="">' : thumbImg(...k.split(':')));
const giftName = (k, n) => { if (k === 'coins') return lang('giftCoins', { n: arNum(n) }); if (k === 'chest') return lang('tabChest'); if (k === 'potion') return lang('potionName'); const [a, b] = k.split(':'); return fullName(a, lookItem(a, b)); };
function presentsCame(L, why) {
  applyLooks(); refreshCoins(); if (state === 'shop') buildShop(); else if (state === 'armory') buildArmory();
  popAdd({ title: why === 'vip' ? 'VIP' : lang(why === 'week' ? 'popWeek' : 'popGift'), text: why === 'vip' ? lang('vipNow') + ' ' + lang('vipCoins', { n: arNum(L[0].n) }) : why === 'week' ? lang('popWeekText', { n: L[0].n }) : lang('popBought', { item: L.map((g) => (g.n > 1 && g.k !== 'coins' ? g.n + ' x ' : '') + giftName(g.k, g.n)).join(', ') }) + (L.some((g) => g.k === 'chest') ? ' ' + lang('popShop') : ''), pics: (why === 'vip' ? ['<span>' + thumbImg('armor', 'vip') + '</span>'] : []).concat(L.slice(0, 6).map((g) => '<span>' + giftPic(g.k) + (g.n > 1 && g.k !== 'coins' ? '<i>x' + g.n + '</i>' : '') + '</span>')) });
}
/* big the first time a device sees them, afterwards behind a small button in the menu */
function newsShow(first) { const n = Net.news(); if (!n) return; const p = { title: lang('news'), text: n.m, seen: () => store.set('newsSeen', n.id) }; if (first) { if (store.get('newsSeen', '') !== n.id && !POP.q.some((q) => q.id === n.id) && POP.id !== n.id) { POP.id = n.id; popAdd(Object.assign(p, { id: n.id })); } } else popAdd(p); }

/* something the owner has switched, or somebody has become a member */
function clubChanged() {
  /* whoever is no member (any more) takes the members' things off. Only when it is his own progress that is played here: after a login that ended by itself the knight of the account waits
     exactly as he was left */
  if (Net.ownHere()) { let off = false; for (const k of Object.keys(save.look)) { const it = Array.isArray(SHOP[k]) && lookItem(k, save.look[k]); if (it && it.club && !hasClub(it.club)) { save.look[k] = SHOP[k][0].id; off = true; } } if (off) persist(); }
  applyLooks(); refreshMenu(); if (state === 'shop') buildShop(); else if (state === 'armory') buildArmory(); else if (state === 'vip') buildVip(); else if (state === 'admin' && ADM.tab === 'event') buildAdmin(); newsShow(true); if (AR.me) for (const q of arPeople()) q.tag = null;
}
function bindWindows() {
  $('sure-yes').addEventListener('click', () => sureDone(true)); $('sure-no').addEventListener('click', () => sureDone(false)); $('pop-ok').addEventListener('click', popDone); $('pick-no').addEventListener('click', () => { sfx('ui'); pickShut(); });
  let t = 0; $('pick-in').addEventListener('input', () => { clearTimeout(t); t = setTimeout(pickList, 220); }); $('pick-form').addEventListener('submit', (e) => { e.preventDefault(); pickList(); });
  window.addEventListener('keydown', (e) => { if (e.code !== 'Escape') return; const w = !$('sure-ov').hidden ? () => sureDone(false) : !$('pop-ov').hidden ? popDone : !$('pick-ov').hidden ? pickShut : null; if (w) { e.stopImmediatePropagation(); w(); } }, true);
  for (const id of ['pick-in', 'fr-in', 'fr-msg']) $(id).addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); });
}
