/* trade-test.js: a whole trade between two players, through the arena and the real pages (run.ps1: open .../trade.html?who=AB&db=NAME, then file trade-test.js) */
await (async () => {
  const out = [], ok = (what, good, more) => out.push((good ? 'ok   ' : 'FAIL ') + what + (good ? '' : ' ' + JSON.stringify(more)));
  for (const u of US) await dev(u); give('A', ['sword:gold', 'sword:gold', 'cape:royal'], { coins: 100 }); give('B', ['armor:dragon', 'sword:gold'], { coins: 100 }); w('A').KP.setLang('en'); w('B').KP.setLang('en');
  ok('both are in the arena', await arena('A', 'B')); ok('A opens the trading page', (await door('A')) || (w('A').KPT.open(), !!(await till(() => AR('A').page === 'trade', 2000))), look('A')); tapIn('A', 'sword:gold'); ok('a gold sword lies in the offer', look('A').mine === 'sword:gold', look('A'));
  const d = await deal('A', 'B'); ok('a cloud asks B, and B says yes', d === '', d); tapIn('B', 'armor:dragon'); await till(() => look('A').his === 'armor:dragon' && look('B').his === 'sword:gold');
  ok('both see the same two offers', look('A').his === 'armor:dragon' && look('B').his === 'sword:gold', [look('A'), look('B')]); ok('nobody can confirm in the first moment', el('A', 'tr-ok').disabled && el('B', 'tr-ok').disabled);
  ok('both confirm, and it is done', await agreed('A', 'B'), [look('A'), look('B')]); ok('the things have changed hands', bag('A') === 'armor:dragon cape:royal sword:gold' && bag('B') === 'sword:gold sword:gold', [bag('A'), bag('B')]);
  const sell = q1('B', '#tr-acts [data-tr="sell"]'); ok('B has two gold swords now and may sell one', !!sell); ok('A has only one dragon armor and may not', !q1('A', '#tr-acts [data-tr="sell"]')); if (sell) sell.click(); ok('half of the price for it', sv('B').coins > 100 && bag('B') === 'sword:gold', [sv('B').coins, bag('B')]);
  await clearAll('A', 'B'); ok('back on the square', !!(await till(() => !AR('A').page && !AR('B').page, 4000)), [look('A').page, look('B').page]); await nap(2500);
  ok('the same after a reload', (await dev('A'), await nap(600), bag('A')) === 'armor:dragon cape:royal sword:gold', bag('A')); ok('no trade is still open', US.every((u) => (sv(u).trades || []).every((t) => t.s === 1)), US.map((u) => sv(u).trades)); ok('no errors', !errs.length, errs);
  return out.join('\n');
})()
