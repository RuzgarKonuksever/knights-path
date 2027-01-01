/* start-check.js: does the finished website start, look right and play? (start-check.sh opens dist/index.html#test, with that ending the game shows its test tools on this computer) */
await (async () => {
  const wrong = [], ok = (what, good) => { if (!good) wrong.push(what); return good; }, nap = (ms) => new Promise((r) => setTimeout(r, ms)), el = (id) => document.getElementById(id), seen = (id) => el(id) && el(id).getClientRects().length > 0;
  addEventListener('error', (e) => wrong.push('error: ' + e.message)); const say = console.error; console.error = (...x) => { wrong.push('error: ' + x.map((y) => (y && y.stack) || String(y)).join(' ').slice(0, 200)); say(...x); };
  for (let i = 0; i < 80 && !window.KP; i++) await nap(100);
  if (!window.KP) return 'FAIL the game does not start: js/game.js is missing or has a mistake';
  ok('the style sheet is missing', getComputedStyle(document.querySelector('.btn')).cursor === 'pointer' && getComputedStyle(el('scr-menu')).position === 'fixed'); ok('no title', seen('scr-title'));
  KP.setLang('en'); KP.toMenu(); KP.tick(0.5); ok('no menu', seen('scr-menu') && !seen('scr-title') && KP.state === 'menu');
  for (const [name, open, id] of [['shop', () => KP.openShop('sword'), 'scr-shop'], ['inventory', () => KP.openArmory('all'), 'scr-armory'], ['trophies', () => KP.openTrophies(), 'scr-troph'], ['settings', () => KP.openSettings('menu'), 'scr-settings'], ['daily challenge', () => KP.openMode('daily'), 'scr-mode']]) { open(); KP.tick(0.1); ok('no page: ' + name, seen(id)); KP.toMenu(); }
  for (const i of [0, 9]) { KP.startLevel(i); KP.tick(5); const h = KP.G && KP.G.hero; ok('land ' + (i + 1) + ' does not run', KP.state === 'play' && h && h.hp > 0 && KP.G.t !== undefined); const c = el('game'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const seenColours = new Set(); for (let k = 0; k < d.length; k += 4004) seenColours.add(d[k] << 16 | d[k + 1] << 8 | d[k + 2]); ok('land ' + (i + 1) + ' is not painted', seenColours.size > 20); }
  KP.goMenu(); await nap(200); return wrong.length ? 'FAIL ' + wrong.join('; ') : 'ok: title, menu, five pages and two lands, no errors';
})()
