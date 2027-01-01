/* online/duel/show.js: my fight, as others get to see it */

/* ---------- my fight for those who watch it (Net.show asks for a picture 8 times a second, and only while somebody watches) ----------
   A happening: [number, when, what, whose knight (0 the left one, 1 the right one), ...]
     0 a strike: which, looks to    1 hit: how (1 hurt, 2 on the shield, 3 an arrow struck down), health lost * 10, from where, flags, where (x, y), health left * 10, his potions so far
     2 a shot: number of the arrow, x * 10, y * 10, vx, vy, gravity, full power, its effect    3 an arrow is gone: its number, 1 = struck out of the air */
function dlNews(D, me, what, at, ...more) { D.news.push([++D.newsN, at, what, me === D.left ? 0 : 1, ...more]); if (D.news.length > 30) D.news.shift(); }
function dlTold(D, me, a, dir, fl, hx, hy, at) { if (D.show && a[0]) dlNews(D, me, 1, at, a[0], Math.round(a[1] * 10), dir, fl, Math.round(hx), Math.round(hy), Math.round(a[2] * 10), me ? D.pots : a[3] | 0); }
function dlTrack(D) {   // every step: new strikes, arrows that fly off and arrows that are gone, and how many are watching
  const h = G.hero, R = D.R, n = D.show.n, all = n + D.eyesHim; if (n !== D.eyesMe) { D.eyesMe = n; dlSend(D, 'eyes', n); } if (all > D.eyes) D.eyeT = T; D.eyes = all;
  if ((D.show.turns !== D.seatV || (D.seatT && T > D.seatT)) && dlSeat(D)) D.sitNew = true; if (D.sitNew && T > D.sitT) { D.sitNew = false; D.sitT = T + 0.5; D.show.fresh(); }   // (those who watch get a new list twice a second at most, whatever the other side sends)
  if (h.atk && h.atk !== D.sawMe) { D.sawMe = h.atk; dlNews(D, true, 0, T - h.atk.t, h.atk.st, h.face); }
  if (R.atk && R.atk !== D.sawHim) { D.sawHim = R.atk; dlNews(D, false, 0, T - R.atk.t, R.atk.st, R.face); }
  for (const p of G.projs) if (!p.no && !p.spent && (p.kind === 'harrow' || p.kind === 'earrow')) { p.no = ++D.airN; D.air.push(p); dlNews(D, p.kind === 'harrow', 2, T, p.no, Math.round(p.x * 10), Math.round(p.y * 10), Math.round(p.vx), Math.round(p.vy), Math.round(p.grav), p.power ? 1 : 0, dlFxNo(p.fx)); }
  if (D.air.length) D.air = D.air.filter((p) => { if (p.dead && !p.stuck) dlNews(D, p.kind === 'harrow', 3, T, p.no, p.cut ? 1 : 0); return !p.dead && !p.stuck; });
}
function dlFirst(D) {   // what hardly ever changes: the land, which of the two is me, names and looks (the left one first), who sits where. Whoever is just coming gets his seat right here, so one message is enough
  dlSeat(D); D.sitNew = false; const two = [[save.nick || 'Knight', packLook(save.look)], [D.n, packLook(D.look)]]; if (!D.left) two.reverse(); return { land: D.land, me: D.left ? 0 : 1, n: two.map((q) => q[0]), l: two.map((q) => q[1]), s: D.sitMe.concat(D.sitHim) };
}
function dlNow(D) {   // the newest picture: [clock, phase, how long already, how many watch, both knights, bundles of arrows, what happened lately (its time as ms ago), the end: who won (2 nobody, 3 it does not count), fell or not]
  if (!(G && G.duel === D && D.R)) return null; const ms = Math.round(T * 1000), two = [dlStand(G.hero, D.pots), dlStand(D.R, D.R.pots)], O = D.over, me = D.left ? 0 : 1, p = O ? 3 : G.phase === 'intro' ? 0 : G.phase === 'cats' ? 1 : 2; if (!D.left) two.reverse();
  while (D.news.length && T - D.news[0][1] > 1.6) D.news.shift();
  return [ms, p, Math.round((p === 1 ? D.cats.t : G.phaseT) * 1000), D.eyes, two, [...D.drops].map(([i, q]) => [i, Math.round(q.x)]), D.news.map((q) => { const e = q.slice(); e[1] = ms - Math.round(q[1] * 1000); return e; }),
    O ? [O.res === 'win' ? me : O.res === 'lose' ? 1 - me : O.res === 'draw' ? 2 : 3, O.why === 'ko' ? 1 : 0] : 0];
}
const dlStand = (h, pots) => [Math.round(h.x * 10), Math.round(h.y * 10), Math.round(h.vx), Math.round(h.vy), dlFlags(h), Math.round(h.hp * 10), h.bow ? Math.round(h.bow.ang * 100) : 0, h.bow ? Math.round(h.bow.pow * 100) : 0, h.roll ? Math.round(h.roll.t * 1000) : 0, pots, h.pw ? dlFxNo(h.pw.id) : 0, h.pw ? Math.round(h.pw.t * 1000) : 0];   // (potions; the effect he suffers and for how long already)
