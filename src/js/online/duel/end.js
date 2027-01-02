/* online/duel/end.js: who has won, coins, the result */

/* ---------- the end ---------- */
function dlOver(D, res, why) {   // res: win, lose, draw, none (does not count)
  if (D.over || !(G && G.duel === D)) return; D.over = { res, why, at: T }; D.asking = false; if (state === 'play') showScreen(null); G.hitstop = 0; G.phase = 'over'; G.phaseT = 0; G.cut = true; sfx('setBoss', false); for (const k of [G.hero, D.R]) if (k) { if (k.pw) pwEnd(k); if (k.unseen > 0) { k.unseen = 0; pwVeil(k); } } if (D.show) D.show.flush();
}
function dlFell(D) {   // my knight is down (hurtHero has seen to the fall itself)
  if (D.fell) return; D.fell = true; dlSend(D, 'dead', 1); if (D.link && online() && Net.fight && !D.over) Net.fight(D.uid, 'lost'); if (D.over) { G.phase = 'over'; return; } dlOver(D, 'lose', 'ko');
}
function dlDown(R) { Object.assign(R, { dead: true, deadT: 0, hp: 0, block: false, bow: null, atk: null, roll: null, hurtT: 0, unseen: 0 }); if (R.pw) pwEnd(R); sfx('die'); G.slow = 0.5; G.slowT = 1; }
function dlFoeFell(D) {   // the rival is down. If I fell before he could know it, it is a draw: from then on nobody can be hurt any more
  const R = D.R; if (R.dead) return; dlDown(R); D.flyT = 0;
  if (!D.over) dlOver(D, 'win', 'ko'); else if (D.fell && D.over.why === 'ko') D.over.res = 'draw';
}
function dlResult(D) {
  const { res, why } = D.over, real = !!D.link, win = res === 'win', draw = res === 'draw', n = D.n; if (real && online() && Net.fight && !(res === 'lose' && why === 'ko')) Net.fight(D.uid, res === 'lose' ? 'lost' : 'over');
  const pay = res === 'none' ? 0 : duelDone({ win, draw, real, foe: { uid: D.uid, n, l: packLook(D.look) }, lvl: D.lvl, gave: why === 'gave' || why === 'away' });
  dlHang(D); DL.now = null; if (res !== 'none') sfx(win ? 'victory' : 'defeat');
  const title = why === 'cut' ? 'dlCut' : res === 'none' ? (why === 'away' ? 'dlCut' : 'dlGone') : win ? 'dlWin' : draw ? 'dlDraw' : 'dlLose', text = res === 'none' ? 'dlVoid' : draw ? 'dlTDraw' : { ko: win ? 'dlTWin' : 'dlTLose', quit: 'dlTQuit', left: 'dlTLeft', gave: 'dlTGave', away: 'dlTAway' }[why];
  const away = (fn) => () => { if (!Trans.blocking) { sfx('ui'); fn(); } };
  showResultPage({ title: lang(title, { n }), lines: coinLine(pay), text: lang(text, { n }),
    main: [lang('back'), away(() => { if (D.from === 'arena' && typeof openArena === 'function') openArena(); else cloudTransition(() => { goMenu(); openVersus(); }, { quick: true }); })], back: [lang('menu'), away(() => cloudTransition(goMenu, { quick: true }))] });
}
/* books a finished duel and says how many coins it gave. real: against a person (only that counts for the career and the leaderboard), lvl: how good the computer knight was, gave: he gave up or went away */
function duelDone(r) {
  const C = save.career, wk = weekId(); let pay = r.gave ? 0 : r.draw ? (r.real ? 3 : 1) : !r.win ? (r.real ? 1 : 0) : r.real ? 5 : clamp(r.lvl | 0, 1, 3); noteCombo(); dayCount('duels'); if (r.win) dayCount('wins');
  if (r.real) { if (r.win) { if (C.week !== wk) { if (C.weekKills) C.pw = C.week * 100000 + C.weekKills; C.week = wk; C.weekKills = 0; } C.kills++; C.weekKills++; C.wins++; C.streak++; C.best = Math.max(C.best, C.streak); } else if (!r.draw) C.streak = 0; }
  pay = addCoins(pay); if (save.coins >= 300) award('rich'); persist();
  if (r.real && typeof Net !== 'undefined') try { Net.stats({ n: save.nick || 'Knight', k: C.kills, m: save.earned, s: swordRank(heroSword()) * 1000000 + C.kills, wk: wk * 100000 + (C.week === wk ? C.weekKills : 0), l: packLook(save.look) }, r.win && r.foe ? r.foe.uid : ''); } catch (e) { console.error(e); }
  return pay;
}
