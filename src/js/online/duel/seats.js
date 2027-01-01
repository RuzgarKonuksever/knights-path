/* online/duel/seats.js: who sits on the seats of the colosseum */

/* ---------- the seats in the stone arena (art/colosseum/): whoever watches is seen there, by both fighters and by all who watch ----------
   (Only fights in the arena can be watched: in a 1v1 by room code only the computer knights sit there.)
   Every fighter seats the people who watch him: the left one on the even seats, the right one on the odd ones, so nobody has to agree on anything. Whoever sits
   keeps his seat, a free one is given away again when he has left. The list goes over the line and to those who watch only when it has changed:
   [[seat, name, look], ...]. K.sits (K: the duel, or what I watch) is what this screen shows: [{ n, l, at: since when, out: when he left, or 0 }] by seat */
const DL_SEATS = 12, DL_LEAVE = 1;   // for each side (more are only counted by the eye); so long somebody takes to leave (s)
const dlStands = () => !!THEMES.stands, dlPlace = (id) => (DL_LANDS.includes(id) || (id === 'stands' && dlStands()) ? id : DL_LANDS[0]);   // somebody with an older version sees one of the lands
const dlScene = (id) => modeLand(id, id === 'stands' ? { song: 'sunset', amb: 'village' } : null);   // (the music of the arena's square)
function dlSeat(D) {   // somebody came or went: who sits where of those who watch me. true: the list is a new one. Twice a second at most, so nobody can flood the line by coming and going
  if (T < D.seatOk) return false; const L = D.show.guests, side = D.left ? 0 : 1; D.seatV = D.show.turns; D.seatT = 0;
  for (const [u, q] of D.seat) if (!L.some((g) => g.u === u)) { D.seat.delete(u); D.seatFree[q.i] = T + DL_LEAVE + 0.2; }
  const taken = (i) => [...D.seat.values()].some((q) => q.i === i);
  for (const g of L) if (!D.seat.has(g.u) && D.seat.size < DL_SEATS) {
    let i = D.seatWas.get(g.u); if (i == null || taken(i)) { i = side; while (i < DL_SEATS * 2 && (taken(i) || D.seatFree[i] > T)) i += 2; }   // (whoever comes back after a broken line sits where he sat before)
    if (i < DL_SEATS * 2) { D.seat.set(g.u, { i, n: g.n, l: g.l }); D.seatWas.set(g.u, i); } else D.seatT = T + 0.5;   // (somebody is just getting up: in a moment)
  }
  const mine = [...D.seat.values()].map((q) => [q.i, q.n, q.l]); if (JSON.stringify(mine) === JSON.stringify(D.sitMe)) return false; D.sitMe = mine; D.seatOk = T + 0.5; dlSend(D, 'sit', mine); dlSit(D, D.sitMe.concat(D.sitHim)); return true;
}
const DL_KNOWN = new Map(), dlKnown = (n) => { if (typeof n !== 'string' || n.length > 60) return 'Knight'; if (!DL_KNOWN.has(n)) { if (DL_KNOWN.size > 200) DL_KNOWN.clear(); DL_KNOWN.set(n, dlName(n)); } return DL_KNOWN.get(n); };   // (cleaning a name is slow, and the same ones come again and again)
function dlSitters(m, side) {   // a list that came in. Only seats that exist, of the rival only his own side, one person each
  const out = [], had = {}; for (const q of Array.isArray(m) ? m.slice(0, DL_SEATS * 2) : []) {
    const i = Array.isArray(q) ? q[0] : -1; if (!Number.isInteger(i) || i < 0 || i >= DL_SEATS * 2 || had[i] || (side != null && i % 2 !== side)) continue; had[i] = true; out.push([i, dlKnown(q[1]), packLook(unpackLook(q[2]))]); }
  return out;
}
function dlSit(K, list) {   // K.up: the place is to be seen; whoever was there before simply sits
  const now = []; for (const [i, n, l] of list) now[i] = { n, l };
  for (let i = 0; i < DL_SEATS * 2; i++) { const a = K.sits[i], b = now[i]; if (a && b && !a.out && a.n === b.n && a.l === b.l) continue; if (b) K.sits[i] = { n: b.n, l: b.l, seat: i, at: K.up && !Trans.blocking ? T : T - 99, out: 0 }; else if (a && !a.out) a.out = T; }
}
/* three or four computer knights always sit in the rows behind, so that the place is never empty. They are only a picture: the eye counts
   people and nobody else. They stay, however many people come; people sit in the front, and only when somebody gets the very seat of one of
   them he moves to a free one. Who they are follows from the two names, so all screens show the same ones without a word about it */
const DL_CROWD = ['steel,crimson,iron', 'amethyst,lilac,gold', 'black,midnight,iron', 'gilded,royal,gold', 'steel,forest,blue', 'steel,snow,iron', 'black,earth,gold', 'amethyst,snow,blue'], DL_CROWD_AT = [9, 10, 13, 14, 15, 16, 17, 18];
function dlCrowd(a, b) {
  const r = rng([...(dlName(a) + '|' + dlName(b))].reduce((h, q) => (h * 31 + q.codePointAt(0)) % 999983, dayId())), one = (L) => L.splice(Math.floor(r() * L.length), 1)[0], looks = DL_CROWD.slice(), at = DL_CROWD_AT.slice(); r(); r();
  return Array.from({ length: r() < 0.5 ? 3 : 4 }, (_, i) => ({ n: 'c' + i, l: one(looks) + ',b1,none', seat: one(at), at: T - 99, out: 0 }));
}
function dlCrowdMove(K) { for (const q of K.crowd) if (q.seat >= 0 && K.sits[q.seat]) { const i = DL_CROWD_AT.concat(standsSeats.map((_, k) => standsSeats.length - 1 - k)).find((k) => !K.sits[k] && !K.crowd.some((o) => o.seat === k)); q.seat = i == null ? -1 : i; q.at = T; } }
/* the seats are painted on the finished background, before anybody else: nothing in the fight knows about them */
function dlBench(K) {
  const two = K.k ? K.k.map((k) => k.name) : K.left ? [save.nick, K.n] : [K.n, save.nick]; K.crowd = dlCrowd(two[0], two[1]);
  K.up = true; G.wx = { p: [], amt: 0, cam: G.camX, flash: 0, next: 1e9 };   // a dry evening
  G.enemies.unshift({ type: 'bench', x: WORLD_W / 2, y: GROUND, w: 1, h: 1, hp: 1, maxHp: 1, phased: true, fly: true, flash: 0, hpShow: 0, anim: 0, update: () => { for (let i = 0; i < K.sits.length; i++) { const s = K.sits[i]; if (s && s.out && T - s.out > DL_LEAVE) K.sits[i] = null; } dlCrowdMove(K); },
    draw: () => { drawSitters(WB.c, K.sits.concat(K.crowd), T); } });
}
