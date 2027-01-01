/* game/modes/daily.js: the daily challenge: one special fight a day, the same for everyone */

/* ---------- the DAILY CHALLENGE: day number in, the same fight out for everyone ---------- */
const DAY_RULES = ['bow', 'wolf', 'hearts', 'dark', 'boss', 'sky', 'shield'];
const dailyRow = () => (save.daily.last >= dayId() - 1 ? save.daily.streak : 0);   // days in a row until now
const dailyPay = (row) => Math.min(30, 7 + row * 3);
function todaysFight(day) {
  const d = day == null ? dayId() : day, r = rng(d * 7919 + 13), R = (a) => a[Math.floor(r() * a.length)]; for (let i = 0; i < 4; i++) r();
  const rule = DAY_RULES[d % DAY_RULES.length], themes = rule === 'dark' ? ['forest', 'village', 'keep', 'swamp'] : ['forest', 'village', 'keep', 'frost', 'swamp', 'burning', 'volcano', 'icecave'];
  const pool = { bow: ['wolf', 'bandit', 'bandit', 'crow', 'guard'], wolf: ['wolf', 'icewolf'], hearts: ['bandit', 'wolf', 'archer', 'goblin'], dark: ['skeleton', 'wolf', 'ghost', 'bandit'], sky: ['crow', 'icebat', 'imp'], shield: ['bandit', 'guard', 'wolf', 'goblin'] }[rule];
  const wave = (n) => Array.from({ length: n }, () => R(pool)), theme = R(themes);
  const b1 = R(END_BOSS); let b2 = R(END_BOSS); while (b2 === b1) b2 = R(END_BOSS);
  return { day: d, rule, theme, waves: rule === 'boss' ? [] : [wave(4), wave(5), wave(rule === 'wolf' ? 7 : 6)], bosses: rule === 'boss' ? [b1, b2] : [] };
}
function startDaily() {
  const D = todaysFight(), L = modeLand(D.theme, { dm: 0.95, hm: 1.1, maxAlive: D.rule === 'wolf' ? 3 : 4 }); if (D.rule === 'dark') L.dark = true;
  newGame(L, { mode: 'daily', flow: dailyFlow, finish: dailyOver, restart: () => { dailyPayOut(); startDaily(); }, quit: () => { dailyPayOut(); cloudTransition(goMenu, { quick: true }); }, D, step: 0, coinV: 1, waveText: () => lang('wave', { w: Math.max(1, Math.min(G.step, dailySteps())), n: dailySteps() }) });
  const h = G.hero;
  if (D.rule === 'bow') { h.weapon = 'bow'; h.arrows = 30; G.only = 'bow'; }
  if (D.rule === 'hearts') { h.maxHp = 2 * HEART_HP; h.hp = h.maxHp; }
  if (D.rule === 'shield') G.noShield = true;
  if (D.rule === 'wolf') G.foeSpeed = 2;
}
const dailySteps = () => G.D.waves.length + G.D.bosses.length;
function dailyNext() {
  const i = G.step++, D = G.D; G.waveIdx = 0;
  if (i < D.waves.length) modeWave(D.waves[i]); else if (i < dailySteps()) modeBoss(D.bosses[i - D.waves.length], 0.7); else { G.phase = 'won'; G.phaseT = 0; sfx('victory'); }
}
function dailyFlow(dt) {
  const p = G.phase, h = G.hero;
  if (G.D.rule === 'bow' && h.arrows < 6 && p === 'wave' && !G.pickups.some((q) => q.kind === 'arrows')) G.pickups.push({ kind: 'arrows', x: clamp(h.x + pick([-70, 70]), 40, WORLD_W - 40), y: -20, vx: 0, vy: 0, t: 0, spin: 0 });   // never stuck without arrows
  if (p === 'wave' || p === 'boss' || p === 'bossIntro' || p === 'bossDying' || p === 'dying') { updatePhase(dt); return; }
  if (p === 'intro' && Trans.blocking) return;
  G.phaseT += dt; const t = G.phaseT;
  if (p === 'intro') { if (!G.flags.hello) { G.flags.hello = true; G.cut = false; G.banner = { text: lang('r_' + G.D.rule), sub: lang('daily'), t: 0 }; } if (t > 2.2) dailyNext(); }
  else if (p === 'waveClear') { if (t > 2.2) dailyNext(); }
  else if (p === 'victory') { if (t > 2.6) { takeCoins(); G.flags = {}; dailyNext(); } }
  else if (p === 'won' && t > 1.6) dailyOver(true);
}
function dailyPayOut() { takeCoins(); addCoins(G.coins - (G.banked || 0)); G.banked = G.coins; noteCombo(); persist(); }   // what he picked up is his, whether he wins, loses or leaves
function dailyOver(win) {
  dailyPayOut(); const again = () => { sfx('ui'); cloudTransition(startDaily, { quick: true }); }, menu = () => { sfx('ui'); cloudTransition(goMenu, { quick: true }); };
  if (!win) { persist(); sfx('defeat'); showResultPage({ title: lang('defeated'), lines: coinLine(paid(G.coins)), text: lang('dayLose'), main: [lang('tryAgain'), again], back: [lang('back'), menu] }); return; }
  const d = G.D.day; let pay = 0;
  if (save.daily.last !== d) { const row = (save.daily.last === d - 1 ? save.daily.streak : 0) + 1; pay = dailyPay(row); save.daily = { last: d, streak: row }; addCoins(pay); dayCount('daily'); }
  if (save.coins >= 300) award('rich'); persist();
  showResultPage({ title: lang('dayWin'), lines: coinLine(paid(G.coins + pay)), sub: lang('dayRow') + ': ' + save.daily.streak, text: lang('dayWinText'), main: [lang('ok'), menu], back: [lang('shop'), () => { sfx('ui'); cloudTransition(() => { goMenu(); openShop(); }, { quick: true }); }] });
}
