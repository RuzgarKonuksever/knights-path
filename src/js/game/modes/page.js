/* game/modes/page.js: Endless and Daily: the words, the page in front of them, and what both share */

/* =====================================================================
   MODES — ENDLESS (waves without end: every wave is harder and pays
   more, a boss every fifth wave, then a new land) and the DAILY
   CHALLENGE (one special fight a day, the same for everyone)
   ===================================================================== */
const TEXT_MODES = {
  en: {
    endRule: 'How far can you get?', endSub: 'It gets harder and harder, and later waves give more coins. You keep the coins you collect.', endBest: 'Best wave', endCoins: 'Most coins', endAfter: 'After wave {w}', waveN: 'Wave {w}',
    endOver: 'Wave {w}!', endText: 'I made it to wave {w}.', endRecord: 'New record!', endOld: 'Best wave: {w}', waveBonus: '+{n} coins', waveBonus1: '+1 coin',
    dayReward: 'Win today', dayRow: 'Days in a row', dayDone: 'Won! Next challenge in {h} h {m} min.', dayAgain: 'Play every day: each day in a row pays more.', dayWin: 'Challenge won!', dayWinText: 'Come back tomorrow for the next one.', dayLose: 'So close. Once more!', dayLeft: 'Come back in {h} h {m} min',
    r_bow: 'Bow only', r_bowT: 'No sword today. Make every arrow count.', r_wolf: 'Double speed wolves', r_wolfT: 'The wolves run twice as fast.', r_hearts: 'Only two hearts', r_heartsT: 'Two hearts, no more. Be careful.',
    r_dark: 'Lights out', r_darkT: 'Fight by the light of your lantern.', r_boss: 'Two bosses in a row', r_bossT: 'No small foes, just two big ones.', r_sky: 'Trouble from above', r_skyT: 'Everything flies today. Jump and shoot.', r_shield: 'No shield', r_shieldT: 'The shield stays home. Roll away!'
  },
  tr: {
    endRule: 'Ne kadar dayanırsın?', endSub: 'Gittikçe zorlaşır, sonraki dalgalar daha çok altın verir. Topladığın altın sende kalır.', endBest: 'En iyi dalga', endCoins: 'En çok altın', endAfter: '{w}. dalgadan sonra', waveN: 'Dalga {w}',
    endOver: 'Dalga {w}!', endText: '{w}. dalgaya kadar geldim.', endRecord: 'Yeni rekor!', endOld: 'En iyi dalga: {w}', waveBonus: '+{n} altın', waveBonus1: '+1 altın',
    dayReward: 'Bugünkü ödül', dayRow: 'Üst üste gün', dayDone: 'Kazandın! Sıradaki {h} sa {m} dk sonra.', dayAgain: 'Her gün oyna: üst üste her gün daha çok verir.', dayWin: 'Günlük görev tamam!', dayWinText: 'Yarın yenisi için gel.', dayLose: 'Az kaldı. Bir daha!', dayLeft: '{h} sa {m} dk sonra gel',
    r_bow: 'Sadece yay', r_bowT: 'Bugün kılıç yok. Okunu boşa harcama.', r_wolf: 'İki kat hızlı kurtlar', r_wolfT: 'Kurtlar iki kat hızlı koşuyor.', r_hearts: 'Sadece iki kalp', r_heartsT: 'İki kalbin var, o kadar. Dikkatli ol.',
    r_dark: 'Karanlıkta', r_darkT: 'Fenerinin ışığında savaş.', r_boss: 'Üst üste iki büyük düşman', r_bossT: 'Küçük düşman yok, sadece iki büyük.', r_sky: 'Gökten gelen bela', r_skyT: 'Bugün herkes uçuyor. Zıpla ve ok at.', r_shield: 'Kalkan yok', r_shieldT: 'Kalkan evde kaldı. Yuvarlan!'
  }
};

/* ---------- the page in front of both modes ---------- */
let modeId = 'endless', modeDay = 0;
function untilTomorrow() { const m = Math.max(1, Math.ceil((dayEnds() - Date.now()) / 6e4)); return { h: Math.floor(m / 60), m: m % 60 }; }
function buildMode() {
  const fact = (k, v) => '<span>' + lang(k) + ' <b>' + v + '</b></span>', coin = '<i class="coin"></i> ', vip = $('mode-vip'); refreshCoins();
  vip.replaceChildren(); if (modeId === 'daily' && online() && Net.isVip()) { dayCount('chat', 0); arTaskRows(vip, arToday().filter((t) => t.vip)); } vip.hidden = !vip.firstChild; $('scr-mode').classList.toggle('with-vip', !vip.hidden);      // the task for VIP (online/arena/tasks.js)
  $('mode-two').hidden = modeId !== 'endless' || !online(); $('mode-two').textContent = lang('twoBtn'); $('mode-title').textContent = lang(modeId); $('mode-more').innerHTML = modeId === 'endless' ? END_X.map(([w, x]) => '<span>' + lang('endAfter', { w }) + ' <b>' + coin + x + 'x</b></span>').join('') : '';
  if (modeId === 'endless') {
    $('mode-rule').textContent = lang('endRule'); $('mode-sub').textContent = lang('endSub');
    $('mode-facts').innerHTML = save.endless.wave ? fact('endBest', save.endless.wave) + fact('endCoins', coin + save.endless.coins) : '';
    $('mode-go').disabled = false; $('mode-go').textContent = lang('begin'); return;
  }
  const D = todaysFight(), won = save.daily.last === dayId(); modeDay = D.day;
  $('mode-rule').textContent = lang('r_' + D.rule); $('mode-sub').textContent = won ? lang('dayDone', untilTomorrow()) : lang('r_' + D.rule + 'T') + ' ' + lang('dayAgain');
  $('mode-facts').innerHTML = (won ? '' : fact('dayReward', coin + dailyPay(dailyRow() + 1))) + (dailyRow() ? fact('dayRow', dailyRow()) : '');
  $('mode-go').disabled = won; $('mode-go').textContent = won ? lang('owned') : lang('begin'); if (won) $('mode-go').textContent = '\u2713';
}
function openMode(id) {
  modeId = id; state = 'mode'; buildMode(); const cv = $('mode-view'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); showScreen('scr-mode');
  setTimeout(() => { if (state !== 'mode') return; try { modePicture(); } catch (e) { console.error(e); } }, 60);   // painting the land takes a moment, and the fight needs it anyway
}
/* a small picture of the fight that waits: today's land, the knight and some of the foes */
function modePicture() {
  const cv = $('mode-view'), x = cv.getContext('2d'), D = modeId === 'daily' ? todaysFight() : null, L = landOf(D ? D.theme : END_LANDS[0]), th = buildTheme(L.theme), w = cv.width, hh = cv.height, keep = G;
  const cam = 330, kx = cam + 62, dark = !!L.dark || (D && D.rule === 'dark'), list = !D ? ['wolf', 'bandit', 'ogre'] : D.bosses.length ? D.bosses : [D.waves[0][0], D.waves[1][1], D.waves[2][2]];
  try {
    G = { L: Object.assign({}, L, { hm: 1, dm: 1, plats: [] }), th, t: 1, hero: makeHero(), enemies: [], projs: [], parts: [], fx: [], dust: [], texts: [], pickups: [], flags: {}, said: {}, shake: 0, cmb: {} };
    const h = G.hero; h.x = kx; h.weapon = D && D.rule === 'bow' ? 'bow' : 'sword'; if (D && D.rule === 'shield') h.vx = 0;
    const foes = list.map((id, i) => { const bossy = !ETYPES[id], e = bossy ? makeBoss(id) : makeEnemy(id, kx + 52 + i * 34); e.x = kx + (bossy ? 66 + i * 62 : 50 + i * 34); e.face = -1; e.hidden = false; e.alpha = 1; e.phased = false; e.anim = i * 0.7; if (!bossy) { e.state = 'walk'; if (e.fly) e.y = GROUND - 62 + i * 18; } return e; });
    worldBuffers(Math.max(VW / ZOOM, w + 20)); const b = WB.c; VIEW.ox = WB.M - cam; VIEW.oy = WB.M - VIEW_Y0;
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; drawSceneBack(b, th, cam);
    composeEntities(b, th, (e) => { for (const q of foes) { try { drawEnemy(e, q); } catch (err) { /* this one is shy */ } } drawFighter(e, h, myKit()); }, null);
    drawSceneFront(b, th, cam, null); drawLights(b);
    x.imageSmoothingEnabled = false; x.clearRect(0, 0, w, hh); x.drawImage(b.canvas, WB.M, GROUND + 12 - hh - VIEW.oy * 0 - (VIEW_Y0 - WB.M), w, hh, 0, 0, w, hh);
    if (dark) { const g = x.createRadialGradient(62, hh - 36, 14, 62, hh - 36, 96); g.addColorStop(0, 'rgba(10,9,16,0)'); g.addColorStop(1, 'rgba(10,9,16,.82)'); x.fillStyle = g; x.fillRect(0, 0, w, hh); }
  } finally { G = keep; }
}

function modeGo() {
  if (Trans.blocking || $('mode-go').disabled) return; sfx('ui'); if (modeId === 'daily' && modeDay !== dayId()) { openMode('daily'); return; }   // the page was open over midnight: show the new fight first
  withNick(() => cloudTransition(modeId === 'endless' ? startEndless : startDaily, { quick: true })); }

/* ---------- what both modes share ---------- */
const landOf = (theme) => LEVELS.find((L) => L.theme === theme) || LEVELS[0];
function modeLand(theme, o) { const L = landOf(theme); return Object.assign({ name: L.name, theme, song: L.song, amb: L.amb, ice: L.ice, dark: L.dark, minion: L.minion, boss: 'ogre', bossName: 'Boss', par: 0, dm: 1, hm: 1, maxAlive: 3, waves: [], plats: [] }, o); }
const BOSS_NAME = (id) => { const L = LEVELS.find((l) => l.boss === id); return L ? L.bossName : 'Boss'; };
function modeWave(list) { G.phase = 'wave'; G.phaseT = 0; G.queue = list.slice(); G.spawnT = 0.7; G.cut = false; sfx('horn'); }
function modeBoss(id, hp) {   // a boss from the lands, as strong as this moment needs
  G.L.boss = id; G.L.bossName = BOSS_NAME(id); G.L.bossLine = null; startBoss();
  const b = G.boss; if (b) { b.hp = b.maxHp = Math.round(b.maxHp * hp); }
}
function takeCoins() { for (const p of G.pickups) if (p.kind === 'coin' && !p.gone) { p.gone = true; G.coins += G.coinV || 1; } G.pickups = G.pickups.filter((p) => !p.gone); }   // nothing earned is left lying around
function changeLand(theme, o) {   // behind the clouds: a new land under the knight's feet, he stays as he is
  const h = G.hero, L = modeLand(theme, o); takeCoins();
  G.L = L; G.th = buildTheme(L.theme); G.amb = makeAmbient(G.th); G.wx = null; G.enemies = []; G.projs = []; G.parts = []; G.dust = []; G.fx = []; G.texts = []; G.boss = null; G.egg = null; G.gloom = 0;
  h.x = 130; h.y = GROUND; h.vx = h.vy = 0; h.face = 1; h.atk = h.bow = h.roll = null; h.inv = 1; G.phase = 'intro'; G.phaseT = 0; G.flags = {};
  sfx('setSong', L.song); sfx('setBoss', false); sfx('ambience', L.amb || L.theme);
}
