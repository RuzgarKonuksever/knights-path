/* online/arena/tasks.js: the tasks of the day */

/* ---------- tasks of the day: one small, one middle, one hard; the same three for everyone ---------- */
const AR_TASKS = [   // [what is counted, how many, coins]
  [['foes', 15, 5], ['arrows', 10, 5], ['moves', 8, 5], ['chat', 1, 3], ['duels', 1, 6]],
  [['waves', 5, 8], ['bosses', 1, 8], ['foes', 40, 10], ['duels', 3, 10], ['arrows', 25, 10], ['moves', 25, 10]],
  [['wins', 2, 12], ['daily', 1, 12], ['bosses', 3, 15], ['waves', 10, 15], ['foes', 80, 15], ['wins', 3, 15]]
];
const AR_VIP = [['wins', 2, 20], ['bosses', 2, 20], ['waves', 12, 20], ['duels', 4, 20], ['foes', 60, 20], ['moves', 30, 20]];      // the fourth task, only for VIP
function arToday(d) { const r = rng((d || dayId()) * 97 + 13), L = []; r(); r(); for (const g of AR_TASKS) { const free = g.filter((t) => !L.some((o) => o[0] === t[0])); L.push(free[Math.floor(r() * free.length)]); } const A = L.map(([key, n, pay]) => ({ key, n, pay, id: key + n })); if (online() && Net.isVip()) { const V = AR_VIP.filter((t) => !L.some((o) => o[0] === t[0])), [key, n, pay] = V[(d || dayId()) % V.length]; A.push({ key, n, pay, id: 'v' + key + n, vip: true }); } return A; }
const arReady = (t) => (save.day.c[t.key] || 0) >= t.n && !save.day.got.includes(t.id);
function arDot() { dayCount('chat', 0); $('ar-dot').hidden = !arToday().some(arReady); }
const arTasksNew = () => { if (state === 'mode') buildMode(); else arPage('tasks'); };      // (the VIP task is on the Daily page as well)
function arTake(t) { dayCount('chat', 0); if (!arReady(t)) { arTasksNew(); return; } save.day.got.push(t.id); addCoins(t.pay); persist(); sfx('coin'); sfx('love', 2); arTasksNew(); }
function arTaskList(box) {
  dayCount('chat', 0);   // a new day starts from zero
  arTaskRows(box, arToday()); box.append(arEl('p', 'ar-note', lang('arNew', untilTomorrow())));
}
function arTaskRows(box, L) {
  for (const t of L) {
    const c = Math.min(t.n, save.day.c[t.key] || 0), got = save.day.got.includes(t.id), row = arEl('div', 'ar-task' + (got ? ' got' : c >= t.n ? ' ok' : '') + (t.vip ? ' vip' : '')), im = arEl('img'), mid = arEl('div'), pr = arEl('div', 'prog'), bar = arEl('i'), ok = !got && c >= t.n, pay = arEl(ok ? 'button' : 'span', 'pay' + (ok ? ' ibtn buy' : '')), key = 'arT_' + t.key;
    im.src = AR_ICONS[{ foes: 'skull', arrows: 'arrow', moves: 'bolt', chat: 'chat', duels: 'swords', waves: 'flame', bosses: 'horns', wins: 'helm', daily: 'sun' }[t.key]]().toDataURL(); im.alt = '';
    bar.style.setProperty('--p', Math.round((c / t.n) * 100) + '%'); pr.append(bar, arEl('span', '', c + ' / ' + t.n)); mid.append(lang(t.n === 1 && TEXT_ARENA.en[key + '1'] ? key + '1' : key, { n: t.n }), pr);
    if (got) pay.append(lang('arTaken')); else pay.append(ok ? lang('arTake') + ' ' : '', arEl('i', 'coin'), ' ' + t.pay); if (ok) { pay.type = 'button'; pay.addEventListener('click', () => arTake(t)); } row.append(im, mid, pay); box.append(row);
  }
}
