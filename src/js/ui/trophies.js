/* ui/trophies.js: the trophy page and the note when one is earned; pausing and going on */
/* ---------- trophies: medieval badges, with a parchment toast when one is earned ---------- */
const toastQ = []; let toastOn = false, tallyDirty = false;
function award(id) {
  if (save.trophies.includes(id)) return;
  const t = TROPHIES.find((o) => o.id === id); if (!t) return;
  save.trophies.push(id); persist(); toastQ.push(t); if (!toastOn) nextToast();
}
function nextToast() {
  const el = $('toast'), t = toastQ.shift(); if (!t) { el.hidden = true; toastOn = false; return; }
  const nm = langName(t.name); toastOn = true; $('toast-medal').textContent = nm[0]; $('toast-name').textContent = nm; el.hidden = false;
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  sfx('love', 3); setTimeout(nextToast, 2600);
}
function tally(stat) {
  save.tally[stat] = (save.tally[stat] || 0) + 1;
  for (const t of TROPHIES) if (t.stat === stat && save.tally[stat] >= t.goal) award(t.id);
  if (!tallyDirty) { tallyDirty = true; setTimeout(() => { tallyDirty = false; persist(); }, 1500); }   // save the counters in batches
}
function buildTrophies() {
  $('troph-count').textContent = lang('trophCount', { n: save.trophies.length, total: TROPHIES.length });
  $('troph-items').innerHTML = '<div class="troph-grid">' + TROPHIES.map((t) => {
    const on = save.trophies.includes(t.id), v = t.stat ? Math.min(t.goal, t.stat === 'coins' ? save.coins : save.tally[t.stat] || 0) : 0, nm = langName(t.name);
    return '<div class="troph' + (on ? '' : ' off') + '"><span class="medal' + (on ? '' : ' off') + '" aria-hidden="true">' + nm[0] + '</span><span><b>' + nm + '</b><small>' +
      langName(t.desc) + (on ? ' ' + lang('earned') : t.stat ? ' (' + v + '/' + t.goal + ')' : '') + '</small></span></div>';
  }).join('') + '</div>';
}
function openTrophies() { sfx('ui'); state = 'trophies'; buildTrophies(); refreshCoins(); showScreen('scr-troph'); $('troph-items').scrollTop = 0; }

function goLevels() { clearInterval(typeTimer); G = null; state = 'levels'; Msg.clear(); buildLevels(); showScreen('scr-levels'); sfx('setSong', 'title'); sfx('setBoss', false); sfx('ambience', null); }
function pauseGame() { if (state !== 'play') return; if (G && G.onPause) { G.onPause(); return; } state = 'paused'; if (G && G.hero) G.hero.bow = null; Input.reset(); showScreen('scr-pause'); sfx('ui'); }
function resumeGame() { if (state !== 'paused') return; state = 'play'; Input.reset(); showScreen(null); }
