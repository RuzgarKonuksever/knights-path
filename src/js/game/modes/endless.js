/* game/modes/endless.js: Endless: waves without end, a boss every fifth wave */

/* ---------- ENDLESS ---------- */
const END_LANDS = ['forest', 'village', 'keep', 'frost', 'swamp', 'burning', 'icecave', 'crypt', 'volcano', 'shadow'];
const END_BOSS = ['ogre', 'darkknight', 'golem', 'icetroll', 'minotaur'];
const END_X = [[10, 2], [30, 3]], endX = (n) => END_X.reduce((x, [w, k]) => (n > w ? k : x), 1);   // after so many waves all coins count that many times
/* from which wave each foe joins in */
const END_FOES = [['wolf', 1], ['bandit', 1], ['archer', 2], ['crow', 3], ['icewolf', 5], ['guard', 5], ['goblin', 6], ['icebat', 7], ['skeleton', 8], ['imp', 9], ['leech', 10], ['cultist', 11], ['ghost', 12], ['shadowknight', 13]];
const endLevel = (n) => ({ dm: Math.min(2.8, 0.75 + 0.06 * (n - 1)), hm: 1 + 0.08 * (n - 1), maxAlive: Math.min(6, 2 + Math.floor(n / 3)) });
function endFoes(n) {   // mostly the newer ones, never too many archers
  const pool = END_FOES.filter((f) => f[1] <= n), out = [], count = Math.min(15, 3 + Math.floor(n * 0.9)); let far = 0;
  while (out.length < count) { const k = pool[Math.floor(Math.pow(Math.random(), 0.7) * pool.length)][0]; if (k === 'archer' || k === 'cultist') { if (far >= 1 + n / 6) continue; far++; } out.push(k); }
  return out;
}
function bankCoins() {   // what he has collected since the last time goes into the purse, so a closed page loses next to nothing
  const E = save.endless, n = G.coins - (G.banked || 0); G.banked = G.coins; if (n > 0) addCoins(n); if (G.two) return; E.wave = Math.max(E.wave, G.wave); E.coins = Math.max(E.coins, G.coins);      // (the best wave is what he can do alone)
}
function endPay() {   // the run is over: the coins go home with him
  takeCoins(); bankCoins(); noteCombo(); if (save.coins >= 300) award('rich'); persist();
}
const paid = (n) => Math.floor(n * coinTimes() + 1e-6);      // what he really gets for n coins (double coins, VIP)
const coinLine = (n) => n ? '<span><i class="coin"></i> +' + n + '</span>' : '';
function startEndless() {
  newGame(modeLand(END_LANDS[0], endLevel(1)), { mode: 'endless', flow: endlessFlow, finish: endlessOver, restart: () => { endPay(); startEndless(); }, quit: () => { if (G.wave > 0) { state = 'play'; endlessOver(); } else cloudTransition(goMenu, { quick: true }); },
    wave: 0, landI: 0, best0: save.endless.wave, coinV: 1, waveText: () => lang('waveN', { w: G.wave }) });
}
function endlessWave(n) {
  const two = G.two; G.wave = n; G.waveIdx = 0; if (!two && n > save.endless.wave) { save.endless.wave = n; persist(); } Object.assign(G.L, endLevel(n)); if (two) { G.L.maxAlive = Math.min(8, G.L.maxAlive + 2); twoSend(two, 'wave', [n, G.landI]); } G.coinV = (1 + Math.floor(n / 20)) * endX(n);
  if (n % 5 === 0) {
    const i = n / 5 - 1, id = i < END_BOSS.length ? END_BOSS[i] : pick(END_BOSS); G.phase = 'boss'; modeBoss(id, (0.75 + n * 0.05) * (two ? twoBossHp : 1));
    setTimeout(() => { try { buildTheme(END_LANDS[(G && G.landI != null ? G.landI + 1 : 0) % END_LANDS.length]); } catch (e) { /* painted later */ } }, 4000);   // paint the next land while the boss keeps him busy
  } else modeWave(two ? twoFoes(n) : endFoes(n));
}
function waveDone() {   // the harder the wave, the more it pays
  const n = G.wave, pay = (1 + Math.floor((n - 1) / 5)) * endX(n), h = G.hero; G.coins += pay; dayCount('waves'); bankCoins(); persist(); sfx('coin'); floatText(h.x, h.y - 60, lang(pay === 1 ? 'waveBonus1' : 'waveBonus', { n: pay }), '#f6dc94', 15);
}
function endlessFlow(dt) {
  const p = G.phase;
  if (p === 'wave' || p === 'boss' || p === 'bossIntro' || p === 'bossDying' || p === 'dying') { updatePhase(dt); if (p === 'wave' && G.phase === 'waveClear') waveDone(); return; }
  if (p === 'intro' && Trans.blocking) return;
  G.phaseT += dt; const t = G.phaseT;
  if (p === 'intro') { if (t > 0.3) G.cut = false; if (t > 1.1) endlessWave(G.wave + 1); }
  else if (p === 'waveClear') { if (t > 2.4) endlessWave(G.wave + 1); }
  else if (p === 'victory') {   // the boss fell: collect, then on to the next land
    if (!G.flags.paid) { G.flags.paid = true; waveDone(); supplies(); }
    if (t > 3.4 && !G.flags.go && !Trans.active) { G.flags.go = true; if (G.two) twoSend(G.two, 'land', G.landI + 1); cloudTransition(() => { if (G && G.mode === 'endless') { G.landI++; changeLand(END_LANDS[G.landI % END_LANDS.length], endLevel(G.wave + 1)); if (G.two) twoLanded(G.two); bankCoins(); persist(); } }, { quick: true }); }
  }
}
function endlessOver() {
  endPay(); const n = G.wave, E = save.endless, rec = n > 1 && n > G.best0; sfx('defeat');
  showResultPage({ title: lang('endOver', { w: n }), lines: coinLine(paid(G.coins)), sub: rec ? lang('endRecord') : lang('endOld', { w: E.wave }), text: lang('endText', { w: n }),
    main: [lang('tryAgain'), () => { sfx('ui'); cloudTransition(startEndless, { quick: true }); }], back: [lang('back'), () => { sfx('ui'); cloudTransition(() => { goMenu(); openMode('endless'); }, { quick: true }); }] });
}
