/* ui/shop/owned.js: the words of the shop; what you own, how rare a thing is, what it is called */

/* =====================================================================
   SHOP, CHEST AND INVENTORY — what coins buy, the chest that gives one of
   1000 lots, and everything you own. The pages are pages/shop.html and
   pages/inventory.html, the things and prices are in core/items.js (SHOP)
   ===================================================================== */
const TEXT_SHOP = {
  en: {
    tabChest: 'Chest', invAll: 'All', special: 'Legendary', rare2: 'Epic', rare1: 'Rare', dmgLine: 'Damage {n}', chestOpen: 'Open', chestFree: 'Open free ({n})', chestIn: 'What can be inside', chestCoins: '{n} coins', chestAnyCoins: '50, 75, 150 or 250 coins', chestPoor: 'You need {need} more coins for the chest.', chestSell: 'Sell for {n}', chestKeep: 'To the inventory', chestTake: 'Take the coins',
    chestNew: 'New!', chestLeg: 'Legendary!', chestLuck: 'Legendary: {n}%', chestHave: 'You have it already', chestSold: 'Sold for {n} coins.', chestKept: '{item} is in your inventory.', chestGot: '{n} coins for you!',
    invSell: 'Sell one for {n}', invSold: 'Sold one {item} for {n} coins.', invHint: 'Tap an item to look at it.',
    fx_fire: 'Burns for {n} s', fx_storm: 'Shocks for {n} s', fx_shade: 'Invisible for {n} s', fx_ice: 'Freezes for {n} s', fx_heart: '1 heart more', fx_half: 'Half a heart more', fxUses: '{n} times in a fight, {s} s apart'
  },
  tr: {
    tabChest: 'Sandık', invAll: 'Hepsi', special: 'Efsanevi', rare2: 'Epik', rare1: 'Nadir', dmgLine: 'Hasar {n}', chestOpen: 'Aç', chestFree: 'Bedava aç ({n})', chestIn: 'İçinden çıkabilecekler', chestCoins: '{n} altın', chestAnyCoins: '50, 75, 150 veya 250 altın', chestPoor: 'Sandık için {need} altın daha lazım.', chestSell: '{n} altına sat', chestKeep: 'Envantere koy', chestTake: 'Altınları al',
    chestNew: 'Yeni!', chestLeg: 'Efsanevi!', chestLuck: 'Efsanevi: %{n}', chestHave: 'Bu sende zaten var', chestSold: '{n} altına satıldı.', chestKept: '{item} artık envanterinde.', chestGot: '{n} altın senin!',
    invSell: 'Birini {n} altına sat', invSold: 'Bir {item} {n} altına satıldı.', invHint: 'Bakmak için bir eşyaya dokun.',
    fx_fire: '{n} sn yakar', fx_storm: '{n} sn çarpar', fx_shade: '{n} sn görünmezlik', fx_ice: '{n} sn dondurur', fx_heart: '1 kalp fazla', fx_half: 'Yarım kalp fazla', fxUses: 'bir dövüşte {n} kez, {s} sn arayla'
  }
};
const SHOPV = { buf: null, thumbs: {}, tab: 'chest' }, ARM = { tab: 'all', sel: '' };
const SHOP_TABS = [['chest', 'tabChest'], ['potion', 'tabPotion'], ['sword', 'tabSword'], ['bow', 'tabBow'], ['armor', 'tabArmor'], ['cape', 'tabCape'], ['kitty', 'tabKitty'], ['banner', 'tabBanner']];
const ARM_TABS = [['all', 'invAll'], ['sword', 'slotSword'], ['bow', 'slotBow'], ['armor', 'slotArmor'], ['cape', 'slotCape'], ['kitty', 'slotKitty'], ['banner', 'slotBanner']];
const KINDS = ['sword', 'bow', 'armor', 'cape', 'kitty', 'banner'];

/* ---------- things: owned ones are in save.owned ('kind:id'), further copies of them are counted in save.extra ---------- */
const hasClub = (m) => online() && (Net.mine() === m || (m === 'vip' && Net.isVip()));      // the members' things are never in save.owned: they are there as long as he is a member
const owns = (kind, it) => (it.club ? hasClub(it.club) : !it.price || save.owned.includes(kind + ':' + it.id));
const priceOf = (n) => (online() && Net.saleOn() ? Math.round(n * 0.8) : n);      // while the owner has the sale on: 20 % off everything the shop sells
const copies = (key) => (save.extra && save.extra[key]) || 0;
const sellPrice = (it) => Math.round(it.price * SHOP.chest.sell);
function ownMore(key) { if (!save.owned.includes(key)) save.owned.push(key); else { save.extra = save.extra || {}; save.extra[key] = copies(key) + 1; } }
/* how rare a thing is, and the colour of its outline: 0 what everybody has (grey), 1 rare (blue), 2 epic (purple), 3 legendary (yellow, sp) */
const rareOf = (it) => (it.sp || it.club ? 3 : it.price >= 180 ? 2 : it.price ? 1 : 0), RARE = ['#8d8a84', '#4a90f0', '#b45cf5', '#ffd23c'], RARE_WORD = ['', 'rare1', 'rare2', 'special'];
const rareCol = (it) => (it.club === 'admin' ? '#a3acb5' : RARE[rareOf(it)]), rareName = (it) => (it.club ? it.name : rareOf(it) ? lang(RARE_WORD[rareOf(it)]) : '');
const shopNum = (n) => n.toLocaleString(save.lang === 'tr' ? 'tr-TR' : 'en-US');
/* the small lines under a thing: what it does for you */
function itemLines(kind, it) {
  const L = []; if (kind === 'sword') L.push(lang('dmgLine', { n: it.dmg })); else if (kind === 'armor' && it.str) L.push(lang('strength', { n: Math.round(it.str * 100) })); else if (kind === 'bow' && it.pow > 1) L.push(lang('power', { n: Math.round((it.pow - 1) * 100) }));
  if (it.club && it.fx) L.push(lang(kind === 'bow' ? 'fx_half' : 'fx_heart')); else if (it.fx) L.push(lang('fx_' + it.fx, { n: shopNum(FX[it.fx].time) })); return L;
}
/* the whole name, for lists with all kinds of things. Turkish: 'Altın Kılıç', but 'Ateş Kılıcı' */
const KIND_WORDS = { sword: ['Sword', 'Kılıç', 'Kılıcı'], armor: ['Armor', 'Zırh', 'Zırhı'], cape: ['Cape', 'Pelerin', 'Pelerini'], bow: ['Bow', 'Yay', 'Yayı'], kitty: ['Cat', 'Kedi', 'Kedisi'], banner: ['Banner', 'Banner', 'Banner'] };
function fullName(kind, it) { const nm = langName(it.name), w = (kind === 'bow' || kind === 'kitty') && !it.club ? null : KIND_WORDS[kind]; return !w || w.some((q) => nm.endsWith(q)) ? nm : nm + ' ' + (save.lang !== 'tr' ? w[0] : w[['fire', 'storm', 'shade', 'ice', 'dragon', 'flame', 'night', 'vip', 'admin'].includes(it.id) ? 2 : 1]); }
const thumbImg = (kind, id) => '<img class="k-' + kind + '" src="' + shopThumb(kind, id) + '" alt="">';
const LOOK_GLOW = { dragon: '#ff9a3c', storm: '#b08cff', shade: '#8a4cd8', ice: '#7cc8ff' };
const tint = (kind, it) => ' style="--c:' + rareCol(it) + ';--g:' + (it.glow || (kind === 'armor' && LOOK_GLOW[it.id]) || RARE[rareOf(it)]) + (rareOf(it) > 2 ? '66' : rareOf(it) > 1 ? '4a' : rareOf(it) ? '30' : '18') + '"';
const coinOf = (n) => '<i class="coin"></i> ' + n, halfOf = (it) => '<s>' + it.price + '</s> ' + coinOf(sellPrice(it));   // the whole price crossed out, next to it what you get
