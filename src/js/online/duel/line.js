/* online/duel/line.js: what goes over the line between the two, their clocks, and healing potions */

/* ---------- over the line ---------- */
function dlWire(D) {
  const on = (type, fn) => D.link.on(type, (m) => { if (DL.now !== D || D.done) return; if (type !== 'close') D.heard = T; try { fn(m); } catch (e) { console.error(e); } });
  const field = (type, n, fn) => on(type, (m) => { if (!Array.isArray(m)) m = [m]; if (G && G.duel === D && D.R && dlNums(m, n)) fn(m); });   // needs both knights on the field; numbers only, nothing else gets in
  on('hi', (m) => { if (D.met || document.hidden) return; D.met = true; D.potOk = !!(m && m.pot); D.fxOk = !!(m && m.fx); if (!D.left) D.land = dlPlace(m && m.land); dlSend(D, 'hi', { land: D.land, pot: 1, fx: 1 }); dlRide(D); });
  on('rdy', () => { D.ready = true; }); on('skip', () => { D.skip2 = true; }); on('sit', (m) => { if (!D.show) return; D.sitHim = dlSitters(m, D.left ? 1 : 0); dlSit(D, D.sitMe.concat(D.sitHim)); D.sitNew = true; }); on('eyes', (n) => { D.eyesHim = clamp(Math.floor(+n) || 0, 0, 99); }); on('state', (s) => dlHear(D, s));
  field('a', 3, (m) => dlSeen(D, m[0], m[1], 0, m[2]));
  field('arr', 7, (m) => {
    const [id, x, y, vx, vy, grav, power] = m; if (G.phase !== 'fight' || Math.hypot(vx, vy) > 900 || T - (D.arrT || 0) < 0.12) return; D.arrT = T;
    dlShot(D.R, clamp(x / 10, 0, WORLD_W), clamp(y / 10, -200, GROUND), vx, vy, clamp(grav, 100, 500), !!power, id, 0, dlHas(D.kit.bow, dlFxId(m[7])));
  });
  field('par', 1, (m) => { const p = G.projs.find((q) => q.kind === 'harrow' && q.id === m[0]); if (p) { p.dead = p.cut = true; clang(p.x, p.y, '#f3e2b0'); floatText(p.x, p.y - 10, 'Parry!', '#efe3c4'); } });
  field('hit', 6, (m) => dlStruck(D, m)); field('ans', 4, (m) => dlAnswer(D, m)); field('van', 1, () => dlVanished(D)); field('pot', 2, (m) => { if (!D.R.dead) dlHealth(D.R, m[1] / 10, m[0]); });
  field('drop', 2, (m) => { if (D.drops.size < 4 && !D.left) dlDrops(D, m[0], clamp(m[1], 40, WORLD_W - 40)); });
  field('took', 1, (m) => { const p = D.drops.get(m[0]); if (!p) return; D.drops.delete(m[0]); p.gone = true; dlPicked(D.R); });
  field('dead', 1, () => dlFoeFell(D));
  on('quit', () => { if (G && G.duel === D) dlOver(D, D.fightT < DL_EARLY ? 'none' : 'win', 'quit'); else dlFail(D); });
  on('bye', (m) => { if (m === 1 && G && G.duel === D) dlOver(D, 'lose', 'away'); else dlLeft(D); });
  on('close', () => dlLeft(D));
}
function dlLeft(D) {   // the line is gone. Whoever stayed wins, but not in the first seconds, and not if it was their own connection
  if (D.over || D.done || D.asked) return; if (!(G && G.duel === D)) { dlFail(D); return; }
  if (dlSlept(D, 3500)) return; const early = D.fightT - (T - D.heard) < DL_EARLY, end = (ok) => { if (!D.over && !D.done) dlOver(D, ok && !early ? 'win' : 'none', ok ? 'left' : 'cut'); };
  if (navigator.onLine === false) end(false); else if (early || !(typeof Net !== 'undefined' && Net.reach)) end(true);
  else { D.asked = true; G.cut = true; Net.reach().then(end, () => end(false)); }   // was it his line or mine? If the server does not answer me either, it was mine
}
/* my phone was locked or in another app, so this page stood still: after 8 s of silence the other side has won already. (Asked before the first new
   frame counts as a sign of life. Date.now(), because the other clock may stand still while a phone sleeps) */
function dlSlept(D, ms) {
  if (!D.link || D.over || D.done || window.KP_TEST || Date.now() - D.beat < (ms || DL_QUIET * 1000)) return false;
  dlSend(D, 'quit', 1); dlOver(D, D.fightT < DL_EARLY ? 'none' : 'lose', 'away'); return true;
}
/* how my knight stands right now, as short numbers. flags: 1 looks right, 2 on the ground, 4 bow in hand, 8 shield, 16 down, 32 rolling, 64 safe, 128 hurt, 256 striking, 512 drawing the bow, 1024 the weapon is lit, 2048 he cannot be seen */
const dlFlags = (h) => (h.face > 0 ? 1 : 0) | (h.onGround ? 2 : 0) | (h.weapon === 'bow' ? 4 : 0) | (h.block ? 8 : 0) | (h.dead ? 16 : 0) | (h.roll ? 32 : 0) | (h.inv > 0 && !h.roll ? 64 : 0) | (h.hurtT > 0 ? 128 : 0) | (h.atk ? 256 : 0) | (h.bow ? 512 : 0) | (h.lit[h.weapon] ? 1024 : 0) | (h.unseen > 0 ? 2048 : 0);
function dlPack(D, h) {
  const a = h.atk, B = h.bow;
  return [Math.round(T * 1000), Math.round(h.x * 10), Math.round(h.y * 10), Math.round(h.vx), Math.round(h.vy), dlFlags(h), Math.round(h.hp * 10), D.atkN, a ? a.st : 0, a ? Math.round(a.t * 1000) : 0, (a && a.ph) | 0, B ? Math.round(B.ang * 100) : 0, B ? Math.round(B.pow * 100) : 0, h.roll ? Math.round(h.roll.t * 1000) : 0, D.pots];
}
/* two clocks: the quickest message so far tells how far apart they are; every other one came that much later. If all of them are late for a while, his clock stood still (his game was in the background): start anew */
function dlClock(o, late, first) { o.late = late - o.off > 0.3 ? o.late + 1 : 0; o.off = first || late < o.off || o.late > 6 ? late : o.off + (late - o.off) * 0.04; }
function dlHear(D, s) {
  if (!dlNums(s, 14)) return; const S = D.net || (D.net = { t: -1, at: 0, x: 0, y: GROUND, vx: 0, vy: 0, f: 3, ang: 0, pow: 0, rt: 0, ph: 0, n: 0 }), t = s[0] / 1000; if (t <= S.t) return;   // an old one that lost its way
  dlClock(D, T - t, S.t < 0); S.t = t; S.at = T; S.x = clamp(s[1] / 10, 12, WORLD_W - 12); S.y = clamp(s[2] / 10, -300, GROUND); S.vx = clamp(s[3], -500, 500); S.vy = clamp(s[4], -900, 1000); S.f = s[5] | 0; S.ang = clamp(s[11] / 100, -1.6, 1.6); S.pow = clamp(s[12] / 100, 0, 1); S.rt = clamp(s[13] / 1000, 0, ROLL_T); S.ph = clamp(s[10] | 0, 0, 2); S.n = s[7];
  const R = D.R; if (!R || R.dead) return; dlHealth(R, s[6] / 10, s[14]);
  if (S.f & 256) dlSeen(D, s[7], s[8], s[9] / 1000, S.f & 1 ? 1 : -1);
}
function dlSeen(D, n, st, t, face) {   // he begins a strike: his report or his next state tells it, whichever is here first
  const R = D.R; if (!R || R.dead || n <= D.seen || !SWING[st]) return; D.seen = n; R.face = face < 0 ? -1 : 1; R.bow = R.roll = null; R.atk = { st, t: clamp(t || 0, 0, 0.2), dur: SWING[st].dur, fired: false, ph: 0, hang: 0 };
}

/* ---------- healing potions: everybody decides about their own health, so a potion only helps whoever is still standing. The other side hears how many it were so far ---------- */
function dlDrink() { const D = G.duel; D.pots++; dlSend(D, 'pot', [D.pots, Math.round(G.hero.hp * 10)]); if (D.pots >= SHOP.potion.max && save.potions > 0) G.noPotions = true; }   // (nobody can carry more than that)
/* the health of another knight as he reports it, n: his potions so far. A report may be older than what I know already: with the same number of potions it
   only goes down, one more potion sets it anew (but never by more than a potion gives, whatever he says) */
function dlHealth(R, hp, n) {
  hp = clamp(hp, 0, 100); n = clamp(Math.floor(n) || 0, 0, SHOP.potion.max); if (n < R.pots) return; if (n === R.pots) { R.hp = Math.min(R.hp, hp); return; }
  R.hp = Math.min(hp, R.hp + SHOP.potion.heal * (n - R.pots)); R.pots = n; if (!(R.unseen > 0)) potionFx(R);
}
