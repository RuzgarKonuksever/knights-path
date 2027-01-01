/* online/gifts.js: the gift place: three free chests a day */

/* =====================================================================
   THE GIFT PLACE in the arena — three free chests a day (SHOP.chest.free).
   Here you only claim them; they wait in save.chests and are opened in the
   shop, where they cost nothing (chestPay in ui/shop/chest.js). A page of the
   arena, like the tasks: arPage('gift')
   ===================================================================== */
const TEXT_GIFT = {
  en: { giftTitle: 'Daily Gift', giftText: '{n} free chests for you today!', giftClaim: 'Claim', giftGot: '{n} free chests are waiting in the shop!', giftShop: 'Open them in the shop', giftDone: 'You have today\'s chests already.', giftNext: 'New chests in {h} h {m} min.' },
  tr: { giftTitle: 'Günlük Hediye', giftText: 'Bugün sana {n} bedava sandık!', giftClaim: 'Al', giftGot: '{n} bedava sandık dükkanda seni bekliyor!', giftShop: 'Dükkanda aç', giftDone: 'Bugünkü sandıklarını aldın.', giftNext: 'Yeni sandıklar {h} sa {m} dk sonra.' }
};
/* save.free: { d: which day, n: how many of its chests are claimed }, save.chests: claimed and not opened yet */
const AGAIN = 20813;   // the 26th of December: the first version hid the chests, so everybody may claim that day's once more (mark f1). Can go later
function freeUsed() { if (dayId() === AGAIN && !(save.gifts || []).includes('f1')) return 0; const F = save.free; return F && F.d === dayId() ? clamp(F.n | 0, 0, freeMax()) : 0; }
function freeMax() { return Net.isVip() ? SHOP.chest.freeVip : SHOP.chest.free; }
function openGifts() { sfx('ui'); arPage('gift'); }
function giftShow() {
  const box = $('ar-list'), left = freeMax() - freeUsed(), wait = save.chests || 0, L = Array.from({ length: freeMax() }, () => '<span class="gift-ch' + (left ? '' : ' gone') + '"><img src="' + chestArt(false) + '" alt=""></span>'); $('ar-coins').textContent = save.coins;
  box.innerHTML = '<div class="gift"><p class="gift-text">' + (left ? lang('giftText', { n: left }) : wait ? lang('giftGot', { n: wait }) : lang('giftDone')) + '</p><div class="gift-row">' + L.slice(0, left || freeMax()).join('') + '</div>' +
    (left ? '<button type="button" class="btn brass" id="gift-claim">' + lang('giftClaim') + '</button>' : '<button type="button" class="btn ' + (wait ? 'brass' : 'wood small') + '" id="gift-shop">' + lang(wait ? 'giftShop' : 'shop') + '</button>') + '<p class="gift-text"><span>' + lang('giftNext', untilTomorrow()) + '</span></p></div>';
  if (left) $('gift-claim').addEventListener('click', giftClaim); else $('gift-shop').addEventListener('click', giftToShop);
}
function giftClaim() { const n = freeMax() - freeUsed(); if (n > 0) { save.free = { d: dayId(), n: freeMax() }; if (dayId() === AGAIN) save.gifts = (save.gifts || []).concat('f1'); save.chests = (save.chests || 0) + n; persist(); sfx('chestwin', 1); } giftShow(); }
function giftToShop() { if (Trans.blocking || AR.duel) return; sfx('ui'); cloudTransition(() => { arOut(); goMenu(); openShop('chest'); }, { quick: true }); }
