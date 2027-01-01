/* ui/shop/shop.js: the shop: cards and buying */

/* ---------- the shop: every thing on a card, the special ones first ---------- */
function itemCard(act, pic, name, lines, btn, cls, style, tag) {
  return '<div class="it"' + (style || '') + '>' + (tag ? '<em class="tag">' + tag + '</em>' : '') + '<span class="ip">' + pic + '</span><b>' + name + '</b>' + lines.map((l) => '<small>' + l + '</small>').join('') +
    '<button type="button" class="ibtn ' + cls + '" data-act="' + act + '"' + (cls === 'done' ? ' disabled' : '') + '>' + btn + '</button></div>';
}
const priceTag = (n) => (priceOf(n) < n ? '<s>' + n + '</s> ' : '') + coinOf(priceOf(n));
function buildShop(note, goKind) {
  if (!note && online() && Net.saleOn()) note = lang('saleNow');
  refreshCoins(); setNote($('shop-note'), note, goKind); $('shop-tabs').innerHTML = shopTabs();
  const kind = SHOPV.tab, box = $('shop-items'); box.classList.add('wall');
  if (kind === 'chest') { box.innerHTML = chestPage(); return; }
  if (kind === 'potion') {
    const P = SHOP.potion, n = save.potions || 0, full = n >= P.max;
    box.innerHTML = '<div class="shelves">' + shelf('', 1, [shelfItem('potion', '<img class="k-potion" src="' + iconFlask().toDataURL() + '" alt="">', lang('potionName') + ', ' + lang('potionSub', { n, max: P.max }), full ? lang('bagFull') : priceTag(P.price), full ? 'have' : '', ' style="--g:#c0504a3a"')], 'one') + '</div>'; return;
  }
  /* the shelves: the legendary things, VIP beside them on a shelf of its own, below everything else. What belongs to ADMIN is never to be seen here. What everybody has from the start is not for sale */
  const L = SHOP[kind].filter((it) => it.club !== 'admin' && (it.price || it.club)), leg = L.filter((it) => it.sp), vip = L.filter((it) => it.club), rest = L.filter((it) => !it.sp && !it.club).reverse(), best = Math.max(0, ...rest.map(rareOf));
  const one = (it) => { const own = owns(kind, it); return shelfItem(own ? 'see:' + kind + ':' + it.id : it.club ? 'vip' : kind + ':' + it.id, thumbImg(kind, it.id), it.club ? 'VIP' : langName(it.name), own ? lang('owned') : it.club ? 'VIP' : priceTag(it.price), own ? 'have' : it.club ? 'vip' : '', tint(kind, it)); };
  box.innerHTML = '<div class="shelves"><div class="sh-two' + (leg.length < 4 ? ' few' : '') + '">' + shelf(lang('special'), 3, leg.map(one)) + shelf('VIP', 3, vip.map(one)) + '</div>' + shelf(best > 1 ? lang('shelfRest') : lang('rare1'), best, rest.map(one)) + '</div>';
}
/* one shelf: its sign, and what stands on it */
const shelf = (name, rare, items, cls) => '<section class="shelf ' + (cls || '') + '" style="--c:' + RARE[rare] + '">' + (name ? '<em>' + name + '</em>' : '') + '<div class="sh-row">' + items.join('') + '</div></section>';
const shelfItem = (act, pic, name, tag, cls, style) => '<button type="button" class="sit" data-act="' + act + '"' + (style || '') + '><span class="pic">' + pic + '</span><i class="brd"></i><u class="' + cls + '">' + tag + '</u><b>' + name + '</b></button>';
const SHOP_ICONS = { sword: 'ice', bow: 'fire', armor: 'dragon', cape: 'night', kitty: 'wings', banner: 'fire' };
const shopTabs = (list, sel) => (list || SHOP_TABS).map(([id, key]) => '<button type="button" class="tab" role="tab" data-tab="' + id + '" aria-selected="' + (id === (sel || SHOPV.tab)) + '"><img src="' + (id === 'send' ? coinPile(250) : id === 'chest' ? chestArt(false) : id === 'potion' ? iconFlask().toDataURL() : shopThumb(id, SHOP_ICONS[id])) + '" alt="">' + lang(id === 'chest' || id === 'send' ? key : key.replace('tab', 'slot')) + '</button>').join('');
function shopAct(act, sure) {   // buy only; equipping happens in the inventory. sure: he has said yes to "are you sure?"
  const ask = (key, v, pic, more) => { sfx('ui'); askSure(lang(key, v), pic, () => shopAct(act, true), more); };
  if (act.startsWith('see:')) { const [, k, id] = act.split(':'), it = lookItem(k, id); sfx('ui'); return setNote($('shop-note'), [fullName(k, it)].concat(itemLines(k, it), lang('owned')).join('  \u00b7  ')); }
  if (act === 'chest') { if (sure || save.chests > 0 || prizeLot() || CH.busy || save.coins < priceOf(SHOP.chest.price)) return chestPay(); return ask('sureChest', { n: priceOf(SHOP.chest.price) }, '<img src="' + chestArt(false) + '" alt="">'); }
  if (act === 'vip') return openVip();
  if (act.startsWith('about:')) return setNote($('shop-note'), chestAbout(act.slice(6)));
  if (act === 'potion') {
    const P = SHOP.potion, n = save.potions || 0;
    if (n >= P.max) return buildShop(lang('bagNote', { max: P.max }));
    const cost = priceOf(P.price); if (save.coins < cost) { sfx('ui'); return buildShop(lang('poorPotion', { need: cost - save.coins })); } if (!sure) return ask('sureBuy', { item: lang('potionName'), n: cost }, giftPic('potion'));
    save.coins -= cost; save.potions = n + 1; persist(); sfx('coin'); return buildShop(lang('boughtPotion'));
  }
  const [kind, id] = act.split(':'), it = lookItem(kind, id);
  if (owns(kind, it) || it.club) return; const cost = priceOf(it.price);
  if (save.coins < cost) { sfx('ui'); return buildShop(lang('poorItem', { item: fullName(kind, it), need: cost - save.coins })); } if (!sure) return ask('sureBuy', { item: fullName(kind, it), n: cost }, thumbImg(kind, it.id), [rareName(it)].concat(itemLines(kind, it), it.fx ? lang('fxUses', { n: FX_USES[kind], s: fxWait(it.fx) }) : []).join('  \u00b7  '));
  save.coins -= cost; save.owned.push(kind + ':' + id); persist(); sfx('coin'); ARM.sel = kind + ':' + id;
  buildShop(lang('bought', { item: fullName(kind, it) }), 'all');
}
function openShop(tab) {
  sfx('ui'); state = 'shop'; if (typeof tab === 'string') SHOPV.tab = tab; const lot = prizeLot(); if (lot) SHOPV.tab = 'chest';
  chestAt($('scr-shop'), buildShop); buildShop(''); showScreen('scr-shop'); $('shop-items').scrollTop = 0; if (lot) chestShow(lot);   // a prize still waits for your answer
}
