/* ui/results.js: the page after a fight */

/* ---------- results (message types itself with tick sounds) ---------- */
let typeTimer = 0;
function typeInto(el, text) {
  clearInterval(typeTimer); el.textContent = ''; el.setAttribute('aria-label', text);
  let i = 0, last = 0;
  typeTimer = setInterval(() => {
    i++; el.textContent = text.slice(0, i);
    const ch = text[i - 1], now = performance.now();
    if (ch && ch !== ' ' && now - last > 34) { sfx('type'); last = now; }
    if (i >= text.length) clearInterval(typeTimer);
  }, 30);
}
function showResult(r) {
  state = 'result'; Msg.clear(); Input.reset();
  const L = LEVELS[r.level], last = r.level === LEVELS.length - 1, stars = $('res-stars').children;
  const cp = !r.win && checkpoint && checkpoint.li === r.level ? checkpoint : null;   // defeated: continue from the last wave / boss
  for (const s of stars) s.classList.remove('on');
  $('res-title').textContent = lang(r.win ? (last ? 'victory' : 'levelDone') : 'defeated');
  $('res-stars').hidden = !r.win; $('res-goals').hidden = !r.win;
  let text;
  if (r.win) {
    text = sayText(last ? 'gameComplete' : 'levelComplete');

    $('res-goals').innerHTML = '<span class="ok">' + lang('goalWon') + '</span><span class="' + (r.hpOk ? 'ok' : '') + '">' + lang('goalHp') + '</span><span class="' + (r.parOk ? 'ok' : '') + '">' + lang('goalPar', { s: L.par }) + '</span>';
    $('res-stats').innerHTML = '<span><i class="coin"></i> +' + r.coins + '</span><span>' + lang('secs', { s: Math.floor(r.time) }) + '</span>';
    for (let k = 0; k < r.stars; k++) setTimeout(() => { if (state === 'result') { stars[k].classList.add('on'); sfx('star', k); } }, 450 + k * 380);
    $('res-main').textContent = lang(last ? 'playAgain' : 'nextLevel');
    $('res-main').onclick = () => { sfx('ui'); cloudTransition(last ? goLevels : () => startLevel(r.level + 1), { quick: true }); };
  } else {
    text = sayText(r.deaths >= 2 ? 'defeatAgain' : 'defeat');
    $('res-stats').innerHTML = '';
    $('res-main').textContent = !cp ? lang('tryAgain') : cp.boss ? lang('contBoss') : lang('contWave', { w: cp.wave + 1 });
    $('res-main').onclick = () => { sfx('ui'); cloudTransition(() => startLevel(r.level, cp), { quick: true }); };
    $('res-restart').onclick = () => { sfx('ui'); cloudTransition(() => startLevel(r.level), { quick: true }); };
    sfx('defeat');
  }
  $('res-combo').textContent = r.combo >= (r.win ? 1 : 5) ? lang('bestCombo', { n: r.combo }) + (r.rec > r.combo ? '  ' + lang('record', { n: r.rec }) : r.rec && r.combo > r.rec ? '  ' + lang('newRecord') : '') : '';
  $('res-restart').hidden = !cp;
  $('res-msg').textContent = '';
  $('res-levels').textContent = lang('mapBtn'); $('res-levels').onclick = () => { sfx('ui'); cloudTransition(goLevels, { quick: true }); };
  showScreen('scr-result');
  setTimeout(() => { if (state === 'result') typeInto($('res-msg'), text); }, 250);
}
/* the same page for the other modes: { title, stars, lines: html of the big line, sub, text, main: [label, fn], back: [label, fn] } */
function showResultPage(r) {
  state = 'result'; Msg.clear(); Input.reset();
  $('res-title').textContent = r.title; $('res-stars').hidden = true; $('res-goals').hidden = true;
  $('res-stats').innerHTML = r.lines || ''; $('res-combo').textContent = r.sub || ''; $('res-restart').hidden = true; $('res-msg').textContent = '';
  $('res-main').textContent = r.main[0]; $('res-main').onclick = r.main[1]; $('res-levels').textContent = r.back[0]; $('res-levels').onclick = r.back[1];
  showScreen('scr-result');
  setTimeout(() => { if (state === 'result' && r.text) typeInto($('res-msg'), r.text); }, 250);
}
