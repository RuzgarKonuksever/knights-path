/* main/start.js: the start: connects all buttons, shows the title, starts the loop */

/* ---------- start-up ---------- */
function goFullscreen() {
  const el = document.documentElement, fn = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!fn || document.fullscreenElement) return;
  try {
    const p = fn.call(el, { navigationUI: 'hide' });
    if (p && p.then) p.then(() => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* no lock */ } }).catch(() => {});
  } catch (e) { /* fullscreen not allowed here */ }
}
let wakeLock = null;
function keepAwake() { try { if (navigator.wakeLock && !wakeLock) navigator.wakeLock.request('screen').then((w) => { wakeLock = w; w.addEventListener('release', () => { wakeLock = null; }); }).catch(() => {}); } catch (e) { /* not supported */ } }
function boot() {
  cvs = $('game'); c = cvs.getContext('2d'); fxCv = $('fx'); fc = fxCv.getContext('2d');
  touchMode = isTouch;
  resize(); window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 250));
  Input.bind(); applyLang();
  document.querySelectorAll('img[data-icon]').forEach((img) => { try { img.src = MENU_ICONS[img.dataset.icon]().toDataURL(); } catch (e) { img.hidden = true; } });
  setTimeout(castlePrep, 400);
  $('arm-flask').src = iconFlask().toDataURL();
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play' && !window.KP_TEST) pauseGame(); if (!document.hidden) { wakeLock = null; keepAwake(); } });
  $('btn-start').addEventListener('click', () => { audioInit(); sfx('ui'); sfx('start'); sfx('setSong', 'title'); goFullscreen(); keepAwake(); cloudTransition(goMenu); });
  /* main menu */
  $('m-play').addEventListener('click', () => { if (save.nick) openMap(); else { sfx('ui'); askNick(openMap); } });
  $('m-endless').addEventListener('click', () => { sfx('ui'); openMode('endless'); });
  $('m-daily').addEventListener('click', () => { sfx('ui'); openMode('daily'); });
  $('m-versus').addEventListener('click', () => { sfx('ui'); withNick(openVersus); });
  $('m-arena').addEventListener('click', () => { sfx('ui'); if (!arenaOpen()) menuNote(lang('arenaLocked')); else withNick(openArena); });
  for (const id of ['m-acc', 'm-note']) $(id).addEventListener('click', openAccount);
  $('nick-ok').addEventListener('click', nickDone); $('nick-in').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') nickDone(); else if (e.key === 'Escape') closeNick(); });
  $('scr-nick').addEventListener('pointerdown', (e) => { if (e.target === e.currentTarget) closeNick(); });
  $('acc-change').addEventListener('click', () => { sfx('ui'); askNick(); });
  $('acc-form').addEventListener('submit', (e) => { e.preventDefault(); accGo(false); }); $('acc-signup').addEventListener('click', () => accGo(true)); $('acc-forgot').addEventListener('click', accForgot); $('acc-logout').addEventListener('click', () => accAsk(true)); $('acc-no').addEventListener('click', () => accAsk(false)); $('acc-yes').addEventListener('click', accOut);
  if (online()) Net.onGift = (n, item) => { if (n < 0) { menuNote(lang('giftBack', { n: -n })); return; } sfx('love', 2); const [kind, id] = (item || '').split(':'); menuNote(item ? lang('giftItem', { item: fullName(kind, lookItem(kind, id)) }) : lang('gift', { n })); };
  if (online()) Net.onSaved = () => { applyLooks(); refreshCoins(); refreshMenu(); if (state === 'shop') buildShop(); else if (state === 'armory') buildArmory(); else if (state === 'trophies') buildTrophies(); else if (state === 'account') buildAccount(); trHeal(); };   // (trHeal: a trade may still be open in what has just come in)
  if (online()) Net.onOut = () => { if (state === 'arena') arOut(); if (state !== 'title') { goMenu(); menuNote(lang('accBye')); } };   // logged out in another window
  if (online()) { Net.onClub = clubChanged; Net.onPresent = presentsCame; Net.onName = nickLost; Net.onFriends = () => { if (state === 'menu') refreshMenu(); else if (state === 'friends' && !FRI.found) buildFriends(); }; }
  bindWindows(); bindFriends(); bindTwo(); bindAdmin(); bannerFont(); $('m-fr-ic').src = AR_ICONS.men().toDataURL(); $('m-vip').addEventListener('click', openVip); $('vip-back').addEventListener('click', leaveVip); $('vip-buy').addEventListener('click', vipBuy); $('m-admin').addEventListener('click', openAdmin); $('m-news').addEventListener('click', () => newsShow(false)); $('m-friends').addEventListener('click', () => withNick(openFriends));
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => { MBAN.t = 0; });
  $('mode-go').addEventListener('click', modeGo); bindKeys();
  $('m-armory').addEventListener('click', () => openArmory());
  $('m-shop').addEventListener('click', () => openShop());
  $('m-troph').addEventListener('click', openTrophies);
  $('m-story').addEventListener('click', () => { if (!Trans.blocking) { sfx('ui'); cloudTransition(() => startStory(true), { quick: true }); } });
  $('m-settings').addEventListener('click', () => openSettings('menu'));
  for (const id of ['btn-back', 'shop-back', 'arm-back', 'troph-back', 'acc-back', 'mode-back', 'adm-back', 'fr-back']) $(id).addEventListener('click', backToMenu);
  window.addEventListener('keydown', (e) => { if (e.code !== 'Escape') return; if (KeyCap.act) return; if (!$('scr-nick').hidden) { closeNick(); return; } if (state === 'shop' && !$('chest-ov').hidden) { chestAct('keep'); return; } if (SET.open) closeSettings(); else if (['levels', 'shop', 'armory', 'trophies', 'account', 'mode', 'vip', 'admin', 'friends'].includes(state)) { if (state === 'vip') leaveVip(); else backToMenu(); }; });
  /* shop and inventory */
  bindShop();
  $('shop-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b && b.dataset.tab !== SHOPV.tab) { SHOPV.tab = b.dataset.tab; sfx('ui'); buildShop(''); $('shop-items').scrollTop = 0; } });
  $('shop-items').addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) shopAct(b.dataset.act); });
  $('shop-note').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) openArmory(b.dataset.go); });
  $('arm-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b && b.dataset.tab !== ARM.tab) { ARM.tab = b.dataset.tab; sfx('ui'); buildArmory(''); $('arm-items').scrollTop = 0; } });
  $('arm-items').addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) armoryAct(b.dataset.act); });
  /* settings */
  $('set-back').addEventListener('click', closeSettings);
  $('set-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b && b.dataset.tab !== SET.tab) { SET.tab = b.dataset.tab; sfx('ui'); syncSettings(); } });
  for (const id of ['s-music', 's-sfx', 's-joy', 's-btn', 's-alpha']) $(id).addEventListener('input', (e) => onSlider(id, +e.target.value));
  $('s-vib').addEventListener('click', () => { save.vibrate = !save.vibrate; persist(); sfx('ui'); setSwitch('s-vib', save.vibrate); if (save.vibrate) buzz(40); });
  $('s-left').addEventListener('click', () => { save.ctrl.left = !save.ctrl.left; persist(); sfx('ui'); setSwitch('s-left', save.ctrl.left); });
  $('s-reset').addEventListener('click', () => { Object.assign(save.ctrl, { joy: 1, btn: 1, alpha: 1, left: false }); persist(); sfx('ui'); syncSettings(); });
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  $('btn-begin').addEventListener('click', () => { if (!Trans.blocking) beginLevel(MapS.sel); });
  const mapEl = $('map'), mp = { id: null, x0: 0, v0: 0, moved: false };   // drag the scroll sideways to look around
  mapEl.addEventListener('pointerdown', (e) => { mp.id = e.pointerId; mp.x0 = e.clientX; mp.v0 = MapS.vx; mp.moved = false; });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== mp.id) return;
    const r = mapEl.getBoundingClientRect(); if (Math.abs(e.clientX - mp.x0) > 8) mp.moved = true;
    if (mp.moved) { MapS.follow = false; MapS.tx = MapS.vx = clamp(mp.v0 - ((e.clientX - mp.x0) / r.width) * MAPW, 0, mapMaxV); }
  });
  window.addEventListener('pointerup', (e) => { if (e.pointerId === mp.id) mp.id = null; });
  window.addEventListener('pointercancel', (e) => { if (e.pointerId === mp.id) mp.id = null; });
  mapEl.addEventListener('click', (e) => {   // pick the land nearest to the tap (or page the scroll with the edge arrows)
    if (mp.moved) { mp.moved = false; return; }
    const r = e.currentTarget.getBoundingClientRect(), sx = ((e.clientX - r.left) / r.width) * MAPW, x = sx + MapS.vx, y = ((e.clientY - r.top) / r.height) * MAPH;
    if (sx < 14 && MapS.vx > 2) { MapS.follow = false; MapS.tx = Math.max(0, MapS.vx - 170); sfx('step'); return; }
    if (sx > MAPW - 14 && MapS.vx < mapMaxV - 2) { MapS.follow = false; MapS.tx = Math.min(mapMaxV, MapS.vx + 170); sfx('step'); return; }
    let best = -1, bd = 34; MAP_AT.forEach((pi, i) => { const p = MAP_PTS[pi], d = Math.hypot(x - p[0], (y - (p[1] - 10)) * 0.8); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) mapGo(best);
  });
  window.addEventListener('keydown', (e) => { if (state !== 'levels') return; if (e.code === 'ArrowLeft') mapGo(MapS.sel - 1); else if (e.code === 'ArrowRight') mapGo(MapS.sel + 1); });
  cvs.addEventListener('pointerdown', () => { if (state === 'story' && Story.t > 0.25) endStory(); });
  window.addEventListener('keydown', () => { if (state === 'story' && Story.t > 0.25) endStory(); });
  /* pause menu and results */
  $('btn-resume').addEventListener('click', () => { sfx('ui'); resumeGame(); });
  $('btn-restart').addEventListener('click', () => { sfx('ui'); const i = G ? G.li : 0, again = G && G.restart; cloudTransition(again || (() => startLevel(i)), { quick: true }); });
  $('btn-psettings').addEventListener('click', () => openSettings('pause'));
  $('btn-quit').addEventListener('click', () => { sfx('ui'); if (G && G.quit) G.quit(); else cloudTransition(goMenu, { quick: true }); });
  showScreen('scr-title');
  requestAnimationFrame(frame);
  ['forest', 'village', 'keep'].forEach((n, i) => setTimeout(() => { try { buildTheme(n); } catch (e) { console.error(e); } }, 600 + i * 350));   // paint the lands while the title shows
  if (window.KP_TEST || (/test/.test(location.hash) && /^(localhost|127\.0\.0\.1|)$/.test(location.hostname))) window.KP = {   // test tools: only on this computer, never on the website
     startLevel, startBoss, startWave, get G() { return G; }, get state() { return state; }, save, Snd, Input, tick: testTick, openShop, shopAct, LOTS, anyLot, fullName, lookItem, freeUsed, giftClaim, dayId, dayEnds, weekId, rareOf, CH, chestSpin, chestShow, chestAct, chestPay, drinkPotion: () => G && drinkPotion(G.hero), openTrophies, award, startStory, Story, damageEnemy, hurtHero, finishLevel, startEnding,
    goLevels, goMenu, openArmory, armoryAct, openSettings, setLang, pauseGame, Trans, mapGo, MapS, buildTheme, heroSword, LEVELS, newGame, openMode: typeof openMode === 'function' ? openMode : null, startEndless: typeof startEndless === 'function' ? startEndless : null, startDaily: typeof startDaily === 'function' ? startDaily : null, openAccount, toMenu, keyAct, say, spawn: (type, x) => { const e = makeEnemy(type, x); G.enemies.push(e); return e; } };
}
boot();
