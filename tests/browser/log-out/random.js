out = []; const seed = +(new URLSearchParams(location.search).get('seed') || 1), rounds = +(new URLSearchParams(location.search).get('n') || 40); let s0 = seed * 7919; const rnd = () => { s0 |= 0; s0 = (s0 + 0x6d2b79f5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, story = []; let want = 100, pcs = 1, kills = 0, outs = 0, ins = 0, no = 0;
await win('a', 'A', 'game.html'); give('a', { nick: 'Mira', coins: 100, unlocked: 5, owned: [FI] }); await W('a').KPN.signUp(M, P); await up('a'); await win('b', 'B', 'game.html'); await W('b').KPN.logIn(M, P); const his = (id) => !!W(id).KPN.test.rec.u, T0 = performance.now(); let i = 0;
for (; i < rounds && performance.now() - T0 < 24000; i++) {
  const id = rnd() < 0.55 ? 'a' : 'b', u = id.toUpperCase(), x = W(id), k = rnd(), kill = async (w) => { await nap(Math.floor(rnd() * 130)); kills++; story.push(id + ' ' + w + ' and closed'); await win(id, u, 'game.html'); await nap(20); };
  if (his(id)) {
    if (k < 0.36) { const n = 1 + Math.floor(rnd() * 9); sv(id).coins += n; want += n; if (rnd() < 0.4) { sv(id).extra = Object.assign({}, sv(id).extra, { [FI]: ((sv(id).extra || {})[FI] || 0) + 1 }); pcs++; } keep(id); story.push(id + ' +' + n); }
    else if (k < 0.48) { const p = x.KPN.sync(); if (rnd() < 0.4) await kill('sync'); else await p; }
    else if (k < 0.8) { const p = x.KPN.logOut(); if (rnd() < 0.5) await kill('log-out'); else { const r = await p; outs += r.ok; no += !r.ok; story.push(id + ' out ' + JSON.stringify(r)); } }
    else if (k < 0.9) { if (x.KPN.test.B) x.KPN.test.B.drop(150 + Math.floor(rnd() * 500)); story.push(id + ' line'); }
    else await kill('nothing');
  } else { await x.KPN.ready(); const p = x.KPN.logIn(M, P); if (rnd() < 0.35) await kill('log-in'); else { const r = await p; ins++; story.push(id + ' in ' + r.ok); } }
}
for (const id of ['a', 'b']) { await win(id, id.toUpperCase(), 'game.html'); for (let q = 0; q < 8 && !(await W(id).KPN.ready()); q++) await nap(300); if (!W(id).KPN.email) await W(id).KPN.logIn(M, P); await up(id); } for (let q = 0; q < 2; q++) { await up('a'); await up('b'); }
const n = (id) => [sv(id).coins, 1 + ((sv(id).extra || {})[FI] || 0)].join('/'), good = n('a') === want + '/' + pcs && n('b') === n('a') && cloud('Mira').coins === want; (good ? 'ok   ' : 'FAIL ') + 'seed ' + seed + ': ' + i + ' steps, ' + kills + ' closed, ' + outs + ' out, ' + no + ' refused, ' + ins + ' in; expected ' + want + '/' + pcs + ', a ' + n('a') + ', b ' + n('b') + (good ? '' : '\n' + story.join('; ')) + (errs.length ? ' errs ' + errs.slice(0, 3).join(' | ') : '')
