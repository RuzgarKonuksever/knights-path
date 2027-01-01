/* two-versions.js: one account, two devices, two versions of the game: coins and things must neither double nor vanish (run.ps1: open .../two-versions.html?db=NAME, then file two-versions.js) */
await (async () => {
  const Q = new URLSearchParams(location.search), OLD = Q.get('old') || 'old.html', NEW = Q.get('new') || 'game.html', PASS = 'test-' + Math.random().toString(36).slice(2, 10), out = [];
  const W = (id) => F[id].contentWindow, cloud = () => JSON.parse(Object.values(JSON.parse(localStorage.getItem('kpmock_db_' + DB)).saves)[0].d).s, bag = (s) => s.coins + ' ' + s.owned.slice().sort() + ' ' + JSON.stringify(s.extra || {});
  const ok = (what, want) => { const all = [...Object.keys(F).map((id) => bag(W(id).KP.save)), bag(cloud())], good = all.every((x) => x === want); out.push((good ? 'ok   ' : 'FAIL ') + what + (good ? '' : ': ' + all.join(' | ') + ' instead of ' + want)); };
  const change = (id, fn) => { const K = W(id).KP; fn(K.save); K.setLang(K.save.lang === 'en' ? 'tr' : 'en'); };   // (changing the language is what writes the save down)
  const sync = async (id) => { await W(id).KPN.ready(); await W(id).KPN.sync(); await nap(150); };
  for (const [name, x, y] of [['the account was made with the old version', OLD, NEW], ['the account was made with the new version', NEW, OLD]]) {
    out.push('--- ' + name); for (const id in F) { F[id].remove(); delete F[id]; } for (const k of Object.keys(localStorage)) if (k.includes(DB)) localStorage.removeItem(k);
    const a = await dev('A', x); change('A', (s) => Object.assign(s, { coins: 1000, earned: 2000, nick: 'Knight', owned: ['armor:black', 'sword:gold'], extra: { 'sword:gold': 1 } }));
    const r = await a.KPN.signUp('knight@example.com', PASS); await nap(200); ok('a new account' + (r.ok ? '' : ' ' + r.err), '1000 armor:black,sword:gold {"sword:gold":1}');
    await dev('A', y); await sync('A'); ok('the same device with the other version', '1000 armor:black,sword:gold {"sword:gold":1}');
    for (let i = 0; i < 3; i++) { change('A', (s) => s.coins++); await sync('A'); } ok('three times one coin more', '1003 armor:black,sword:gold {"sword:gold":1}');
    await dev('B', x); await W('B').KPN.logIn('knight@example.com', PASS); await sync('B'); ok('a second device logs in', '1003 armor:black,sword:gold {"sword:gold":1}');
    change('B', (s) => { s.coins += 5; s.owned.push('cape:royal'); }); await sync('B'); await sync('A'); ok('it earns five coins and a cape', '1008 armor:black,cape:royal,sword:gold {"sword:gold":1}');
    await dev('A', x); await sync('A'); await dev('B', y); await sync('B'); await sync('A'); ok('both change their version', '1008 armor:black,cape:royal,sword:gold {"sword:gold":1}');
  }
  return out.join('\n');
})()
