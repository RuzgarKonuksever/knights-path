/* scenes.js: brings the game to one page or one moment after the other, always in exactly the same way (needs a test page with ?fixed=1, see www/switch.js).
   js await SC.start()          once after loading
   js await SC.go('shop-chest') then a picture can be taken. The answer is the name, "skip" when this version of the game does not have it, or an error */
window.SC = (() => {
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), el = (id) => document.getElementById(id), press = (q) => { const b = typeof q === 'string' ? document.querySelector(q) : q; if (!b) throw new Error('no ' + q); b.click(); };
  const run = (sec) => { KP.tick(sec); passTime(sec * 1000); };
  const frames = async (n) => { while (n-- > 0) await new Promise((r) => realFrame(r)); };
  const fresh = async () => { const H = document.documentElement, f = document.activeElement; H.style.display = 'none'; await frames(2); H.style.display = ''; await frames(1); if (f && f !== document.body) f.focus(); await frames(3); };   // the whole page is painted anew, not only what has changed: otherwise two pictures of the same page can differ by a hair
  const calm = async (id) => { for (let a = null, i = 0; i < 60; i++) { const b = el(id).textContent; if (b && b === a) return; a = b; await nap(120); } };   // a text that types itself is complete
  const till = async (fn, ms) => { for (let i = 0; i < (ms || 5000) / 40; i++) { if (fn()) return true; await nap(40); } throw new Error('waited in vain: ' + fn); };
  const home = () => { if (KP.CH.busy) KP.CH.busy = false; el('chest-ov').hidden = true; KP.save.prize = ''; KP.goMenu(); run(0.5); };
  const full = () => Object.assign(KP.save, { nick: 'Knight', coins: 1234, earned: 5000, unlocked: 10, stars: [3, 3, 2, 3, 1, 2, 3, 0, 0, 0], introSeen: true, bowTip: true, fxTip: true, tutorial: true, potions: 2, prize: '', free: null,
    owned: ['sword:gold', 'sword:diamond', 'sword:fire', 'bow:b2', 'bow:fire', 'armor:black', 'armor:dragon', 'cape:royal', 'kitty:bell'], extra: { 'sword:gold': 2, 'armor:black': 1 }, trophies: ['wolf', 'ogre'],
    look: { armor: 'steel', cape: 'crimson', sword: 'iron', bow: 'b1', kitty: 'none' } });
  const wear = (o) => { Object.assign(KP.save.look, o); KP.openArmory('all'); KP.goMenu(); };
  const land = (i) => () => { KP.startLevel(i); run(4); }, boss = (i, sec) => () => { KP.startLevel(i); run(1); KP.startBoss(); KP.G.hero.maxHp = KP.G.hero.hp = 9999; run(sec); };
  const shop = (tab) => () => { KP.openShop(tab); run(0.2); };
  const tab = (name) => () => { KP.openSettings('menu'); const b = document.querySelector('#set-tabs [data-tab="' + name + '"]'); if (b.hidden) return 'skip'; b.click(); run(0.2); };
  const duel = (o) => { KP.goMenu(); DUEL.start(Object.assign({ link: null, bot: { lvl: 2 }, foe: { uid: '', n: 'Osric', l: 'dragon,royal,ice,b2,none' }, from: 'arena' }, o)); };
  const film = (which, t) => async () => { KPS[which](t); run(0.02); await nap(30); run(0.02); };
  const arena = async () => { if (KP.state === 'arena') return; KP.goMenu(); KPA.enter(); await till(() => KPA.AR.net === 'on'); await nap(700); dice(7); KPA.step(3); passTime(3000); };
  const apage = (id) => async () => { await arena(); if (id === 'gift' && typeof KP.freeUsed !== 'function') return 'skip'; KPA.page(id); await nap(id === 'top' ? 900 : 60); KPA.step(0.1); };
  const S = {
    /* the pages */
    title: () => run(0.5),
    'clouds-closing': () => { const H = document.documentElement; H.requestFullscreen = H.webkitRequestFullscreen = undefined; KP.Snd.init = () => {}; press('#btn-start'); run(0.3); }, 'clouds-closed': () => run(0.55), 'clouds-opening': () => run(0.6),   // (without sound and without the full screen)
    menu: () => { home(); }, 'menu-tr': () => { KP.setLang('tr'); run(0.1); }, nickname: async () => { KP.setLang('en'); KP.save.nick = ''; press('#m-play'); run(0.1); await till(() => document.activeElement.id === 'nick-in'); }, map: () => { press('#nick-in'); el('scr-nick').hidden = true; KP.save.nick = 'Knight'; home(); press('#m-play'); run(1.5); },
    'map-far': () => { KP.mapGo(8); run(2); }, endless: () => { home(); KP.openMode('endless'); run(0.2); }, daily: () => { KP.openMode('daily'); run(0.2); }, trophies: () => { KP.openTrophies(); run(0.2); }, account: () => { KP.openAccount(); run(0.2); },
    'settings-sound': tab('sound'), 'settings-controls': tab('controls'), 'settings-keys': tab('keys'), 'settings-language': tab('language'), pause: () => { KP.startLevel(1); run(2); KP.pauseGame(); run(0.1); },
    won: async () => { KP.goMenu(); KP.startLevel(1); run(2); KP.finishLevel(true); run(1); await calm('res-msg'); await nap(400); }, lost: async () => { KP.goMenu(); KP.startLevel(2); run(2); KP.finishLevel(false); run(1); await calm('res-msg'); },
    /* shop, chest, inventory */
    'shop-chest': () => { home(); shop('chest')(); }, 'shop-potion': shop('potion'), 'shop-sword': shop('sword'), 'shop-bow': shop('bow'), 'shop-armor': shop('armor'), 'shop-cape': shop('cape'), 'shop-kitty': shop('kitty'), 'shop-tr': () => { KP.setLang('tr'); KP.openShop('sword'); run(0.2); },
    'chest-legendary': () => { KP.setLang('en'); KP.save.prize = 'sword:storm'; KP.openShop('chest'); run(0.2); }, 'chest-second': () => { KP.chestAct('keep'); KP.save.prize = 'sword:gold'; KP.openShop('chest'); run(0.2); }, 'chest-coins': () => { KP.chestAct('keep'); KP.save.prize = 'coins:250'; KP.openShop('chest'); run(0.2); },
    'chest-running': () => { KP.chestAct('keep'); dice(5); KP.chestSpin(KP.LOTS[3]); run(0.2); }, inventory: () => { home(); KP.openArmory('all'); run(0.3); }, 'inventory-look': () => { press('#arm-items [data-act="armor:dragon"]'); run(0.3); }, 'inventory-second': () => { press('#arm-items [data-act="sword:gold"]'); run(0.3); },
    /* the ten lands, four bosses, Endless, the daily challenge */
    'land-1': () => { home(); land(0)(); }, 'land-2': land(1), 'land-3': land(2), 'land-4': land(3), 'land-5': land(4), 'land-6': land(5), 'land-7': land(6), 'land-8': land(7), 'land-9': land(8), 'land-10': land(9),
    'boss-1': boss(0, 6), 'boss-3': boss(2, 7), 'boss-7': boss(6, 6), 'boss-10': boss(9, 8), 'endless-run': () => { KP.goMenu(); KP.startEndless(); run(5); }, 'daily-run': () => { KP.goMenu(); KP.startDaily(); run(5); },
    /* the 1v1 */
    'duel-cats': async () => { home(); wear({ armor: 'dragon', cape: 'royal', sword: 'fire', bow: 'fire', kitty: 'bell' }); duel(); run(2); await till(() => KP.G && KP.G.duel); await nap(900); run(1.6); }, 'duel-start': () => { run(3.5); }, 'duel-fight': () => { DUEL.auto(2); dice(3); run(7); }, 'duel-later': () => { run(8); DUEL.auto(0); },
    '1v1': () => { home(); wear({ armor: 'steel', cape: 'crimson', sword: 'iron', bow: 'b1', kitty: 'none' }); DUEL.open(); run(0.2); }, '1v1-code': async () => { press('#dl-new'); await till(() => el('dl-code').textContent.length > 3); await nap(200); run(0.2); },
    /* the arena */
    arena: async () => { home(); await arena(); }, 'arena-chat': async () => { KPA.chat(true); await nap(100); KPA.step(0.1); }, 'arena-tasks': async () => { KPA.chat(false); await apage('tasks')(); }, 'arena-leaders': apage('top'), 'arena-gifts': apage('gift'), 'arena-trade': async () => { await arena(); if (!window.KPT) return 'skip'; KPA.page(''); KPT.open(); await nap(150); KPA.step(0.1); }, 'arena-trade-offer': async () => { if (!window.KPT) return 'skip'; for (const k of ['armor:black', 'sword:gold', 'sword:gold']) press('#tr-bag [data-in="' + k + '"]'); await nap(100); KPA.step(0.1); },
    /* the films */
    'film-1': film('intro', 3), 'film-2': film('intro', 9), 'film-3': film('intro', 17), 'film-4': film('intro', 24), 'film-end-1': film('ending', 3), 'film-end-2': film('ending', 9), 'film-end-3': film('ending', 19)
  };
  /* what is to be seen, as two numbers: every element that is painted, with its place and all its styles (also those of ::before and ::after), and every pixel of the canvases.
     A screenshot alone would not do: the browser itself paints soft shadows a hair differently from time to time */
  const mixIn = (h, v) => Math.imul(h ^ v, 16777619) >>> 0, text = (h, s) => { for (let i = 0; i < s.length; i++) h = mixIn(h, s.charCodeAt(i)); return h; };
  const styles = (h, e, part) => { const c = getComputedStyle(e, part); if (part && (c.content === 'none' || c.content === 'normal')) return h; for (const p of c) h = text(h, p + c.getPropertyValue(p)); return h; };
  function sum() {
    let a = 2166136261, n = 0, b = 2166136261, m = 0;
    for (const e of document.querySelectorAll('*')) { const r = e.getClientRects()[0]; if (!r || getComputedStyle(e).visibility === 'hidden') continue; n++; a = text(a, e.tagName + e.id + ' ' + e.className + [r.x, r.y, r.width, r.height].map((v) => v.toFixed(3)).join()); a = styles(styles(styles(a, e), e, '::before'), e, '::after');
      for (const t of e.childNodes) if (t.nodeType === 3) a = text(a, t.data.trim()); if (e.tagName === 'IMG') a = text(a, e.src);
      if (e.tagName === 'CANVAS' && e.width && e.height) { m++; const d = new Uint32Array(e.getContext('2d').getImageData(0, 0, e.width, e.height).data.buffer); for (let i = 0; i < d.length; i++) b = mixIn(b, d[i]); } }
    return 'sum ' + n + ' elements ' + a.toString(16) + ', ' + m + ' canvases ' + b.toString(16);
  }
  return { S, sum,
    async start() {   // nothing moves by itself, the letters are there, the first lands are painted, and the save is always the same
      const st = document.createElement('style'); st.textContent = '*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; } #toast { display: none !important; }'; document.head.append(st);
      await Promise.all(['700 16px "Pixelify Sans"', '400 16px "Pixelify Sans"', '600 16px "Pixelify Sans"', '400 16px "Germania One"', '400 34px "Jacquarda Bastarda 9"'].map((f) => document.fonts.load(f, 'Knight 0123 \u015f\u011f\u0131\u0130\u00fc'))); await nap(1700); full(); KP.setLang('en'); return 'ready ' + document.fonts.size + ' fonts, ' + innerWidth + 'x' + innerHeight; },
    async go(name) { try { dice(name.length * 31 + name.charCodeAt(0)); const r = S[name] ? await S[name]() : 'skip'; await nap(50); await fresh(); return name + (r === 'skip' ? ' skip' : ''); } catch (e) { return name + ' ERROR ' + (e && e.stack || e); } } };
})();
'scenes loaded: ' + Object.keys(SC.S).length;
