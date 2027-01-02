/* two-log.js: for tests/two.sh: each of the two notes ten times a second what it sees, and COMPARE() in tab A says how far both are apart. BOT() plays by itself, GOD: he cannot fall,
   JUMP(n): wave n comes next, BOSSES([n, ...]): only these waves, and each boss falls after twelve seconds */
window.SIDE = new URLSearchParams(location.search).get('u'); window.PLACE = new URLSearchParams(location.search).get('db'); window.NOTES = []; window.ERRS = []; window.GOD = false; window.addEventListener('error', (e) => ERRS.push(e.message));
const ce = console.error; console.error = (...a) => { ERRS.push(a.map((x) => (x && x.stack) || x).join(' ').slice(0, 300)); ce(...a); };
setInterval(() => {
  const g = KP.G; if (!g || !g.two) return; if (GOD) g.hero.hp = Math.max(g.hero.hp, 60);
  NOTES.push([Date.now(), g.phase, Object.fromEntries(g.enemies.filter((e) => !e.gone && e.state !== 'dying').map((e) => [e.no, [Math.round(e.x), e.state, e.type]]))]); if (NOTES.length % 10 === 0) localStorage.setItem('notes' + SIDE + PLACE, JSON.stringify(NOTES.slice(-900)));
}, 100);
window.COMPARE = () => {
  const A = NOTES, B = JSON.parse(localStorage.getItem('notesB' + PLACE) || '[]'); let both = 0, phase = 0, n = 0, here = 0, dx = 0, far = 0, same = 0, j = 0; const types = new Set();
  for (const a of A) {
    while (j + 1 < B.length && Math.abs(B[j + 1][0] - a[0]) <= Math.abs(B[j][0] - a[0])) j++; const b = B[j]; if (!b || Math.abs(b[0] - a[0]) > 120) continue; both++; if (a[1] === b[1]) phase++;
    for (const k in a[2]) { n++; types.add(a[2][k][2]); const r = b[2][k]; if (!r) continue; here++; const d = Math.abs(r[0] - a[2][k][0]); dx += d; if (d > 40) far++; if (r[1] === a[2][k][1]) same++; }
  }
  const p = (x, y) => Math.round(x / Math.max(1, y) * 100), slow = KP.G.two.link.kind === 'relay';      // (through the database a foe comes and falls about a quarter of a second later on the other side)
  return { good: both > 100 && n > 100 && p(phase, both) > 95 && p(here, n) > (slow ? 88 : 94) && dx / here < 14 && p(far, here) < 8 && p(same, here) > 82, text: PLACE.replace(/\d+$/, '') + ': ' + [...types].join(', ') + ': there for both ' + p(here, n) + '%, ' + (dx / here).toFixed(1) + ' px apart, in the same state ' + p(same, here) + '%' };
};
window.JUMP = (n) => setTimeout(() => { const g = KP.G; g.wave = n - 1; g.queue.length = 0; for (const e of g.enemies) KP.damageEnemy(e, 999, 1, 0); }, 500);
window.BOSSES = (L) => setInterval(() => {
  const g = KP.G, b = g && g.boss; if (!g || !g.two || !g.two.lead) return; if (g.phase === 'boss' && b && g.phaseT > 12 && !b.invuln) KP.damageEnemy(b, 9999, 1, 0); if (!['waveClear', 'intro', 'wave'].includes(g.phase) || g.wave % 5 === 4) return;
  if (g.phase === 'wave') { g.queue.length = 0; for (const e of g.enemies) if (!e.gone) KP.damageEnemy(e, 999, 1, 0); } else if (g.wave % 5 === 0 || g.wave < 4) { const n = L.shift(); if (n) g.wave = n - 1; }
}, 100);
window.BOT = () => {
  const I = KP.Input, read = I.read; I.read = () => {
    const g = KP.G; if (!g || !g.two || KP.state !== 'play') return read(); const h = g.hero, W = g.two, N = { x: 0, y: 0, hit: false, hitHeld: false, swap: false, aim: null }; if (W.R && W.R.dead && !W.gone) { const d = W.R.x - h.x; if (Math.abs(d) > 20) N.x = Math.sign(d); return N; }
    const e = g.enemies.filter((f) => !f.gone && !f.hidden && f.state !== 'dying').sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (!e) return N; const d = e.x - h.x;
    if (Math.abs(d) > 44) N.x = Math.sign(d); else if (Math.sign(d) !== h.face) N.x = Math.sign(d) * 0.5; else N.hit = Math.random() < 0.3; if (e.y < h.y - 70 && Math.abs(d) < 60 && Math.random() < 0.04) N.y = -1; return N;
  };
};
1
