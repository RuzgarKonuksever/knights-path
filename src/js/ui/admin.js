/* ui/admin.js: the owner's page: presents out of the shop, news, events and accounts. What it may do is decided by the rules of the database, not by this page */

const ADM = { tab: 'shop', kind: 'send', coins: '', who: null, list: null, q: '', t: 0 }, ADM_TABS = [['shop', 'admShop'], ['news', 'admNews'], ['event', 'admEvent'], ['players', 'admPlayers']];
const ADM_KINDS = () => [['send', 'admSend']].concat(SHOP_TABS.filter(([id]) => id !== 'chest' && id !== 'potion'));
function openAdmin() { if (Net.mine() !== 'admin') return; sfx('ui'); state = 'admin'; ADM.who = null; buildAdmin(''); showScreen('scr-admin'); Net.beat(); }
function buildAdmin(note) {
  setNote($('adm-note'), note); $('adm-tabs').innerHTML = tabsHTML(ADM_TABS, ADM.tab); const box = $('adm-items'); clearInterval(ADM.t);
  box.classList.toggle('adm-shop', ADM.tab === 'shop');
  if (ADM.tab === 'shop') {      // the same shelves as in the shop; coins, VIP, chests and potions on the first page
    const tabs = '<div class="tabs adm-kinds" role="tablist">' + shopTabs(ADM_KINDS(), ADM.kind) + '</div>', give = (k, pic, name, style) => shelfItem('give:' + k, pic, name, lang('admGive'), 'give', style || '');
    if (ADM.kind === 'send') {
      box.innerHTML = tabs + '<div class="wall"><div class="shelves"><form id="adm-coins" class="adm-coins" autocomplete="off">' + giftPic('coins') + '<b>' + lang('admCoins') + '</b><input id="adm-n" class="field" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="7" value="' + esc(ADM.coins) + '" placeholder="' + esc(lang('admHowMany')) + '" aria-label="' + esc(lang('admHowMany')) + '"><button type="submit" class="btn leaf small">' + lang('admGive') + '</button></form>' +
        shelf('', 1, [give('vip', thumbImg('armor', 'vip'), 'VIP', tint('armor', lookItem('armor', 'vip'))), give('chest', giftPic('chest'), giftName('chest')), give('potion', giftPic('potion'), giftName('potion'))], 'one') + '</div></div>';
      const f = $('adm-n'); f.addEventListener('input', () => { ADM.coins = f.value = f.value.replace(/\D/g, ''); }); f.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); }); $('adm-coins').addEventListener('submit', (e) => { e.preventDefault(); adminCoins(); }); return;
    }
    const L = SHOP[ADM.kind].filter((it) => it.price), leg = L.filter((it) => it.sp), rest = L.filter((it) => !it.sp).reverse(), best = Math.max(0, ...rest.map(rareOf)), one = (it) => give(ADM.kind + ':' + it.id, thumbImg(ADM.kind, it.id), langName(it.name), tint(ADM.kind, it));
    box.innerHTML = tabs + '<div class="wall"><div class="shelves">' + shelf(lang('special'), 3, leg.map(one)) + shelf(best > 1 ? lang('shelfRest') : lang('rare1'), best, rest.map(one)) + '</div></div>'; return;
  }
  if (ADM.tab === 'news') {
    const n = Net.news(); box.innerHTML = '<div class="adm-news"><textarea id="adm-text" class="field" maxlength="240" placeholder="' + esc(lang('admWrite')) + '"></textarea><div class="row"><button type="button" class="btn leaf small" data-act="publish">' + lang('admPublish') + '</button></div><p>' + (n ? lang('admNow') + ' <b>' + esc(n.m) + '</b>' : lang('admNoNews')) + '</p>' + (n ? '<div class="row"><button type="button" class="btn wood small" data-act="unpublish">' + lang('admTake') + '</button></div>' : '') + '</div>';
    $('adm-text').addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); }); return;
  }
  if (ADM.tab === 'event') {
    const row = (a, t, s, on) => '<div><span>' + lang(t) + '<small>' + lang(s) + '</small></span><button type="button" class="btn small ' + (on ? 'lit' : 'wood') + '" data-act="' + a + '">' + lang(on ? 'admOn' : 'admOffB') + '</button></div>', r = Net.rain(), left = r ? Math.ceil((r.t - Net.time()) / 1000) : -999, on = left > -RAIN_STAY;
    box.innerHTML = '<div class="adm-ev">' + row('gold', 'admGold', 'admGold2', Net.goldOn()) + row('sale', 'admSale', 'admSale2', Net.saleOn()) + '<div><span>' + lang('admRain') + '<small>' + lang('admRain2') + '</small></span><button type="button" class="btn small ' + (on ? 'lit' : 'leaf') + '" data-act="rain"' + (on ? ' disabled' : '') + '>' + (left > 0 ? lang('admIn', { n: left }) : on ? lang('admRains') : lang('admStart')) + '</button></div></div>';
    if (on) ADM.t = setInterval(() => { if (state !== 'admin' || ADM.tab !== 'event') clearInterval(ADM.t); else buildAdmin(); }, 1000); return;
  }
  box.innerHTML = '<div class="adm-two"><div><input id="adm-q" class="field" type="text" maxlength="14" spellcheck="false" aria-label="' + esc(lang('admFind')) + '" placeholder="' + esc(lang('admFind')) + '"><div id="adm-list" class="fr-list"></div></div><div id="adm-info" class="adm-info"></div></div>'; const f = $('adm-q'); f.value = ADM.q; f.addEventListener('input', () => { ADM.q = f.value; adminList(); }); f.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); }); adminList(); adminInfo();
}
async function adminList() {
  const q = ADM.q.trim(), L = await (q ? Net.find(q) : Net.players()), box = $('adm-list'); if (state !== 'admin' || !box || q !== ADM.q.trim()) return;
  box.replaceChildren(...(L || []).slice(0, 80).map((p) => { const b = playerRow(p, 'button'); if (ADM.who && ADM.who.uid === p.uid) b.classList.add('sel'); b.addEventListener('click', () => { sfx('ui'); ADM.who = { uid: p.uid, n: p.n }; for (const o of box.children) o.classList.toggle('sel', o === b); adminInfo(); }); return b; })); if (!L || !L.length) box.append(arEl('p', 'ar-note', lang(L ? 'frNobody' : 'err_net')));
}
async function adminInfo() {
  const w = ADM.who, box = $('adm-info'); if (!w || !box) return; box.replaceChildren(arEl('p', 'ar-note', lang('arSoon'))); const r = await Net.admin.look(w.uid); if (state !== 'admin' || ADM.who !== w || !$('adm-info')) return; if (!r) { box.replaceChildren(arEl('p', 'ar-note', lang('admFail'))); return; }
  const s = r.save, b = r.row, W = weekId(), wk = s ? (s.career.week === W ? s.career.weekKills : 0) : b && Math.floor(b.wk / 100000) === W ? b.wk % 100000 : 0, L = [], put = (k, v) => { if (v != null && v !== '') L.push('<dt>' + lang(k) + '</dt><dd>' + esc(v) + '</dd>'); };
  if (s) { put('adCoins', arNum(s.coins)); put('adEarned', arNum(s.earned)); put('adLands', s.unlocked + ' / ' + LEVELS.length); put('adChests', s.chests); put('adPotions', s.potions); put('adKills', s.career.kills); put('adWeek', wk); put('adWins', s.career.wins); put('adEndless', lang('adWave', { n: s.endless.wave })); } else if (b) { put('adEarned', arNum(b.m)); put('adKills', b.k); put('adWeek', wk); } put('adSeen', r.t ? ago(r.t) : '');
  const look = s ? s.look : b ? unpackLook(b.l) : null, bagOf = s ? KINDS.flatMap((k) => SHOP[k].filter((it) => it.price && s.owned.includes(k + ':' + it.id)).map((it) => [k, it, 1 + (s.extra[k + ':' + it.id] || 0)])) : look ? LOOK_KEYS.map((k) => [k, lookItem(k, look[k]), 1]).filter((q) => q[1].price) : [];
  box.innerHTML = '<h3' + (r.club ? ' class="cl-' + r.club + '"' : '') + '>' + esc(w.n) + '</h3><dl>' + L.join('') + '</dl>' + (s ? '' : '<p class="ar-note">' + lang('admGuest') + '</p>') + (r.club === 'admin' ? '' : '<button type="button" class="btn small ' + (r.vip ? 'wood' : 'brass') + '" data-act="vip:' + (r.vip ? 0 : 1) + '">' + lang(r.vip ? 'admVipOff' : 'admVipOn') + '</button> <button type="button" class="btn small wood" data-act="ban:' + (r.ban ? 0 : 1) + '">' + lang(r.ban ? 'admBanOff' : 'admBanOn') + '</button>') +
    '<div class="adm-bag">' + bagOf.map(([k, it, n]) => '<span class="slot' + (look && look[k] === it.id ? ' sel' : '') + '"' + tint(k, it) + ' title="' + esc(fullName(k, it)) + '"><span class="ip">' + thumbImg(k, it.id) + '</span>' + (n > 1 ? '<i class="n">x' + n + '</i>' : '') + '</span>').join('') + '</div>';
}
/* coins: the amount first, then to whom */
function adminCoins() {
  const n = Math.min(+ADM.coins || 0, Net.coinsMost); if (n < 1) { sfx('ui'); setNote($('adm-note'), lang('admHowMany')); $('adm-n').focus(); return; } $('adm-n').blur(); adminSend('coins:' + n, giftName('coins', n), 'coins');
}
function adminSend(k, item, pic) {
  const say = (ok, n) => { if (ok) ADM.coins = ''; if (state === 'admin') buildAdmin(lang(ok ? 'admGiven' : 'admFail', { item, n })); }; sfx('ui');
  askPlayer(lang('admWho', { item }), (p) => askSure(lang(k === 'vip' ? 'admVipSure' : 'admGiveSure', { item, n: p.n }), k === 'vip' ? thumbImg('armor', 'vip') : giftPic(pic || k), () => (k === 'vip' ? Net.admin.vip(p.uid, true) : Net.admin.gift(p.uid, k, 1)).then((ok) => say(ok, p.n))));
}
function adminAct(act) {
  const say = (ok, good, v) => { if (state === 'admin') buildAdmin(lang(ok ? good : 'admFail', v)); }; sfx('ui');
  if (act.startsWith('give:')) { const k = act.slice(5); adminSend(k, k === 'vip' ? 'VIP' : giftName(k)); return; }
  if (act === 'publish') { const m = $('adm-text').value.replace(/\s+/g, ' ').trim(); if (m) Net.admin.news(m).then((ok) => say(ok, 'admPub')); return; } if (act === 'unpublish') { Net.admin.news('').then((ok) => say(ok, 'admOff')); return; }
  if (act === 'gold' || act === 'sale') { Net.admin.flag(act, !(act === 'gold' ? Net.goldOn() : Net.saleOn())).then((ok) => { if (!ok) say(false); else setTimeout(() => { if (state === 'admin' && ADM.tab === 'event') buildAdmin(''); }, 300); }); return; }
  if (act === 'rain') { Net.admin.rain().then((ok) => { if (!ok) say(false); else setTimeout(() => { if (state === 'admin' && ADM.tab === 'event') buildAdmin(''); }, 300); }); return; }
  if (act.startsWith('ban:')) { const on = act.endsWith('1'), w = ADM.who; askSure(lang(on ? 'admBanSure' : 'admBanSure2', { n: w.n }), '', () => Net.admin.ban(w.uid, on).then((ok) => { if (!ok) say(false); else setTimeout(() => { if (state === 'admin') { adminList(); adminInfo(); } }, 300); })); return; }
  if (act.startsWith('vip:')) { const on = act.endsWith('1'), w = ADM.who; askSure(lang(on ? 'admVipSure' : 'admVipSure2', { n: w.n }), on ? thumbImg('armor', 'vip') : '', () => Net.admin.vip(w.uid, on).then((ok) => { if (!ok) say(false); else setTimeout(() => { if (state === 'admin') { adminList(); adminInfo(); } }, 300); })); }
}
function bindAdmin() {
  $('adm-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b && b.dataset.tab !== ADM.tab) { ADM.tab = b.dataset.tab; sfx('ui'); buildAdmin(''); } });
  $('adm-items').addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'), b = e.target.closest('[data-act]'); if (t) { ADM.kind = t.dataset.tab; sfx('ui'); buildAdmin(''); } else if (b && !b.disabled) adminAct(b.dataset.act); });
}
