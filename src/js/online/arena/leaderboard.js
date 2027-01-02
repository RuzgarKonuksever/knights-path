/* online/arena/leaderboard.js: the leaderboard, and the pages that open over the arena */

/* ---------- the leaderboard ---------- */
function arWeekList(box) {      // who has beaten the most players this week, and what the first one gets
  const my = ++AR.topId, W = weekId(), end = (W + 1) * 7 * 864e5 - 3 * 864e5 - Date.now(), d = Math.floor(end / 864e5), h = Math.floor((end % 864e5) / 36e5), prize = arEl('div', 'ar-prize'), im = arEl('img'); im.src = chestArt(false); im.alt = ''; prize.append(im, arEl('span', '', lang('arPrize', { n: Net.weekChests })), arEl('small', '', lang('arPrizeEnd', { d, h }))); box.replaceChildren(prize, arEl('p', 'ar-note', lang('arSoon')));
  Net.ready().then((ok) => (ok ? Net.weekTop(20) : null)).then((L) => {
    if (my !== AR.topId || AR.page !== 'top') return; if (!L) { box.replaceChildren(prize, arEl('p', 'ar-note', lang('arTopOff'))); return; } const R = Net.myRow(), me = { uid: R.uid, n: arName(), w: Math.floor(R.wk / 100000) === W ? R.wk % 100000 : 0 };      // (what the database has: only real fights count there) L = L.filter((p) => p.uid !== me.uid).concat(me.w ? me : []).sort((a, b) => b.w - a.w).slice(0, 20);
    const line = (p, i) => { const mine = p.uid === me.uid, r = arEl('div', 'ar-row' + (mine ? ' me' : '')), club = Net.clubOf(p.uid), v = arEl('span', 'val', arNum(p.w)); r.append(arEl('span', 'rank' + (i >= 0 && i < 3 ? ' r' + (i + 1) : ''), i < 0 ? '-' : i + 1), arEl('span', 'nm' + (club ? ' cl-' + club : ''), p.n), v); return r; };
    box.replaceChildren(prize, ...L.map(line)); if (!L.length) box.append(arEl('p', 'ar-note', lang('arNobody'))); if (!me.w) box.append(line(me, -1));
  }, () => {});
}
function arTopList(box) {
  if (AR.tab === 'w') { arWeekList(box); return; }
  const kind = AR.tab, my = ++AR.topId, hit = AR.tops[kind], note = (k) => box.replaceChildren(arEl('p', 'ar-note big', lang(k)));
  const rows = (L) => {
    if (my !== AR.topId || AR.page !== 'top') return; if (!L) { note('arTopOff'); return; } AR.tops[kind] = { t: Date.now(), L };
    const R = Net.myRow(), me = { uid: R.uid, n: arName(), k: R.k, m: R.m, s: R.s || swordRank(heroSword()) * 1000000, l: packLook(save.look) }, own = R[kind], on = own > 0 && (L.length < 20 || own > L[19][kind] || L.some((p) => p.uid === me.uid));
    L = L.filter((p) => p.uid !== me.uid).concat(on ? me : []).sort((a, b) => b[kind] - a[kind]).slice(0, 20);   // the list may still be older than your last win
    const line = (p, i) => {
      const mine = p.uid === me.uid, r = arEl('div', 'ar-row' + (mine ? ' me' : '')), club = Net.clubOf(p.uid), nm = arEl('span', 'nm' + (club ? ' cl-' + club : ''), mine ? arName() : cleanName(p.n)), v = arEl('span', 'val'); if (mine) nm.append(' ', arEl('small', '', '(' + lang('arYou') + ')'));
      if (kind === 's') { const s = Math.floor(+p.s || 0), q = clamp(Math.floor(s / 1e6), 0, 4), lk = lookItem('sword', (unpackLook(p.l || '') || {}).sword), w = q < 4 ? SWORDS[q] : lk.fx ? lk : SWORDS[4], im = arEl('img'); im.src = shopThumb('sword', w.id); im.alt = ''; v.append(langName(w.name), im, arEl('em', '', arNum(s % 1e6))); }
      else if (kind === 'm') v.append(arEl('i', 'coin'), arNum(p.m)); else v.append(arNum(p.k));
      r.append(arEl('span', 'rank' + (i < 3 ? ' r' + (i + 1) : ''), i < 0 ? '-' : i + 1), nm, v); return r;
    };
    box.replaceChildren(...L.map(line)); if (!L.length) box.append(arEl('p', 'ar-note', lang('arNobody'))); if (!on) box.append(line(me, -1));
  };
  if (hit && Date.now() - hit.t < 30000) { rows(hit.L); return; } note('arSoon');
  if (typeof Net === 'undefined') rows(null); else Net.ready().then((ok) => (ok ? Net.top(kind, 20) : null)).then(rows, () => rows(null));
}
function arPage(id) {
  arOutside();
  const el = $('ar-page'); AR.page = id; el.hidden = !id; $('scr-arena').classList.toggle('paged', !!id); if (!id) { arDot(); return; } arChat(false); Input.reset(); if (AR.card && ['man', 'note', 'gate'].includes(AR.card.kind)) arShut();
  el.className = 'screen page dim ar-page ' + id; $('ar-ptitle').textContent = lang(id === 'top' ? 'arTop' : id === 'gift' ? 'giftTitle' : 'arTasks'); $('ar-coins').textContent = save.coins; const tabs = $('ar-tabs'), box = $('ar-list'); tabs.hidden = id !== 'top'; box.replaceChildren();
  if (id === 'tasks') { arTaskList(box); return; } if (id === 'gift') { giftShow(); return; }
  tabs.innerHTML = tabsHTML([['w', 'arWeekTab'], ['k', 'arKills'], ['m', 'arMoney'], ['s', 'arSwords']], AR.tab); arTopList(box);
}
