/* ui/shop/inventory.js: the inventory: look at things, equip them, sell a second one */

/* ---------- the inventory: everything you own in one place; tap = look at it, then equip it or sell a second one ---------- */
function bag(kind) {   // [{ key, kind, it, n }], the rare ones first
  const L = []; for (const k of KINDS) if (kind === 'all' || kind === k) for (const it of SHOP[k]) if (owns(k, it)) L.push({ key: k + ':' + it.id, kind: k, it, n: 1 + copies(k + ':' + it.id) });
  return L.sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || !!b.it.club - !!a.it.club || b.it.price - a.it.price);
}
function buildArmory(note) {
  refreshCoins(); if (note != null) $('arm-note').textContent = note; $('arm-potions').textContent = lang('potionCount', { n: save.potions || 0, max: SHOP.potion.max }); $('arm-tabs').innerHTML = tabsHTML(ARM_TABS, ARM.tab);
  const L = bag(ARM.tab), first = ARM.tab === 'all' ? 'sword' : ARM.tab; if (!L.some((q) => q.key === ARM.sel)) ARM.sel = first + ':' + save.look[first];
  $('arm-items').innerHTML = '<div class="inv">' + L.map((q) => { const on = save.look[q.kind] === q.it.id; return '<button type="button" class="slot' + (on ? ' on' : '') + (q.key === ARM.sel ? ' sel' : '') + '" data-act="' + q.key + '"' + tint(q.kind, q.it) + ' aria-label="' + fullName(q.kind, q.it) + '"><span class="ip">' + thumbImg(q.kind, q.it.id) + '</span>' + (q.n > 1 ? '<i class="n">x' + q.n + '</i>' : '') + (on ? '<i class="eq">' + lang('equipped') + '</i>' : '') + '</button>'; }).join('') +
    '<button type="button" class="slot more" data-act="shop:' + (ARM.tab === 'all' ? 'chest' : ARM.tab) + '"><span class="ip"><img class="k-potion" src="' + MENU_ICONS.shop().toDataURL() + '" alt=""></span><i class="eq">' + lang('shop') + '</i></button></div>';
  const q = L.find((o) => o.key === ARM.sel), on = q && save.look[q.kind] === q.it.id;
  $('arm-info').innerHTML = !q ? '' : '<span class="ip"' + tint(q.kind, q.it) + '>' + thumbImg(q.kind, q.it.id) + '</span><b>' + fullName(q.kind, q.it) + '</b>' + (rareOf(q.it) ? '<small class="rn" style="color:' + rareCol(q.it) + '">' + rareName(q.it) + '</small>' : '') + itemLines(q.kind, q.it).concat(q.it.fx ? lang('fxUses', { n: FX_USES[q.kind], s: fxWait(q.it.fx) }) : []).map((l) => '<small>' + l + '</small>').join('') + '<div class="row"><button type="button" class="ibtn' + (on ? ' done' : '') + '" data-act="equip"' + (on ? ' disabled' : '') + '>' + lang(on ? 'equipped' : 'equip') + '</button>' +
    (q.n > 1 ? '<button type="button" class="ibtn buy" data-act="sell">' + lang('invSell', { n: halfOf(q.it) }) + '</button>' : '') + '</div>';
}
function armoryAct(act) {
  if (act.startsWith('shop:')) return openShop(act.slice(5));
  const [kind, id] = (act === 'equip' || act === 'sell' ? ARM.sel : act).split(':'), it = lookItem(kind, id), key = kind + ':' + id; if (!owns(kind, it)) return;
  if (act === 'sell') { if (!copies(key)) return; save.extra[key]--; if (!save.extra[key]) delete save.extra[key]; save.coins += sellPrice(it); persist(); sfx('coin'); return buildArmory(lang('invSold', { item: fullName(kind, it), n: sellPrice(it) })); }
  if (act !== 'equip' && ARM.sel !== key) { ARM.sel = key; sfx('ui'); const y = $('arm-items').scrollTop; buildArmory(''); $('arm-items').scrollTop = y; return; }   // the first tap looks, the second one equips
  if (save.look[kind] === id) return;
  save.look[kind] = id; persist(); applyLooks(); drawMenuBanner.t = 0; sfx(kind === 'kitty' ? 'love' : 'ui', 1); const y = $('arm-items').scrollTop; buildArmory(lang('equippedNote', { item: fullName(kind, it) })); $('arm-items').scrollTop = y;
}
function openArmory(tab) { sfx('ui'); state = 'armory'; if (typeof tab === 'string') ARM.tab = tab; buildArmory(lang('invHint')); showScreen('scr-armory'); $('arm-items').scrollTop = 0; }
function drawArmoryPreview() {   // your knight and Kitty; what you are looking at is tried on
  const cv = $('arm-view'), g = cv.getContext('2d'), [kind, id] = ARM.sel.split(':'), was = save.look[kind], tryOn = was && was !== id && owns(kind, lookItem(kind, id));
  if (!SHOPV.buf) SHOPV.buf = mkCanvas(118, 76);
  if (tryOn) { save.look[kind] = id; applyLooks(); }
  try { shopPaint(SHOPV.buf.getContext('2d'), 118, 76, { kx: 44, cx: 84, bow: kind === 'bow' }); } finally { if (tryOn) { save.look[kind] = was; applyLooks(); } }
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(SHOPV.buf, 0, 0, cv.width, cv.height);
}
function bindShop() {
  $('chest-ov').addEventListener('click', (e) => { const b = e.target.closest('[data-ch]'); if (b) chestAct(b.dataset.ch); });
  $('arm-info').addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) armoryAct(b.dataset.act); });
  for (const L of [$('arm-items'), $('shop-items')]) L.setAttribute('tabindex', '-1');
}
