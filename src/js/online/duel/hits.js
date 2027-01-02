/* online/duel/hits.js: hits in a 1v1, and the special effects of the weapons */

/* ---------- hits ---------- */
const DL_PUSH = { x: 42, heavy: 115, y: -60 };      // how far a hit throws the other one: not far, he stays in front of you
/* my sword or arrow touches the rival I see (damageEnemy asks here first) */
function dlTakeHit(dmg, dir, src, hx, hy, o) {
  const D = G.duel, R = D.R, h = G.hero; if (G.phase !== 'fight' || h.dead || R.dead || R.roll || R.inv > 0) return false;
  const arrow = src === 'arrow', bw = heroBow(), sw = heroSword(), st = arrow ? -1 : h.atk ? h.atk.st : 0, heavy = !arrow && !!o.heavy, p = arrow ? G.projs.find((q) => q.kind === 'harrow' && q.x === hx && q.y === hy) : null;
  if (p && !p.id) dlTell(D, p);
  const q = { i: ++D.hitN, src, x: dir, crit: !!o.crit, heavy, power: !!o.power, d: (arrow ? dmg / bw.pow * dlString(bw) : dmg / sw.dmg * dlBlade(sw)) * (o.crit ? 1.5 : 1), hx: hx - R.x, hy: hy - R.y, r: 1, at: T, fx: dlCarry(R, src, o.fx), held: R.block && dir === -R.face };
  if (!D.link) { if (q.fx === 'shade') q.d += FX_DMG.sword; const a = dlKnock(R, q); if (!a[0]) return false; q.r = a[0]; dlFeel(R, q); dlCount(D, q, a); if (a[0] === 1) dlLands(D, q, q.held ? '' : q.fx); if (R.hp <= 0) dlFoeFell(D); return a[0] === 2 ? 'blocked' : true; }
  /* he decides, but the blow is felt at once, the way it looks from here: on the shield or not */
  if (R.block && dir === -R.face && !heavy) q.r = 2; else if (dlIced(R)) { D.flyT = 0; R.vx = 0; R.inv = DL_TOUCH; } else { D.flyT = Math.min(0.24, D.lag * 2 + 0.05); R.vx = dir * DL_PUSH.x; R.vy = DL_PUSH.y; R.hurtT = 0.22; R.inv = DL_TOUCH; }
  D.hits.set(q.i, q); if (D.hits.size > 20) D.hits.delete(D.hits.keys().next().value);
  dlFeel(R, q); dlSend(D, 'hit', [q.i, st, Math.round(q.d * 10), dir, (q.crit ? 1 : 0) | (heavy ? 2 : 0), p ? p.id : 0, dlFxNo(q.fx)]);
  return q.r === 2 ? 'blocked' : true;
}
function dlFeel(R, q) {   // blood and sparks, or the clang of a shield
  const x = R.x + q.hx, y = R.y + q.hy, h = G.hero;
  if (q.r === 1) { R.flash = 0.11; impact(x, y, q.x, q.src, q.crit, q.heavy, q.power, q.by); if (q.src === 'arrow') sfx('thunk', true); else sfx('hit', true, q.heavy || q.crit); if (q.crit) sfx('crit'); G.hitstop = Math.max(G.hitstop, q.src === 'arrow' ? 0.02 : q.heavy ? 0.07 : 0.045); kick(q.x, q.heavy ? 4 : 2); return; }
  clang(q.r === 2 ? R.x + R.face * 9 : x, q.r === 2 ? R.y - 22 : y, '#f1e3b8'); floatText(R.x, R.y - 54, q.r === 2 ? 'Blocked!' : 'Parry!', '#e6dcc4'); if (q.src === 'sword' && !h.dead) h.vx = -q.x * 140;
}
function dlCount(D, q, a) {   // what the hit really did
  const R = D.R, k = G.cmb; dlHealth(R, a[2], a[3]); dlTold(D, false, a, q.x, (q.crit ? 1 : 0) | (q.heavy ? 2 : 0) | (q.src === 'arrow' ? 4 : 0) | (q.power ? 8 : 0), q.hx, q.hy, q.at); if (a[0] !== 1) return; dlNumber(R, a[1], q);
  k.n++; k.t = 3; k.pop = 0; k.fade = 0; k.best = Math.max(k.best, k.n);
}
function dlNumber(R, d, q) { floatText(R.x + rand(-5, 5), R.y - 52, Math.max(1, Math.round(d)) + (q.crit ? '!' : ''), q.crit ? '#f2c35a' : '#efe6d2', q.crit ? 19 : q.heavy ? 14 : 12); }
function dlAnswer(D, m) {
  const q = D.hits.get(m[0]), R = D.R; if (!q || R.dead) return; D.hits.delete(q.i); const r = m[1] | 0, a = [r, clamp(m[2] / 10, 0, 60), clamp(m[3] / 10, 0, 100), m[4]];
  if (r !== q.r && r > 0 && r < 4) { q.r = r; dlFeel(R, q); }
  if (r === 1) { R.hurtT = Math.max(R.hurtT, 0.15); R.atk = R.bow = null; } else { R.inv = 0; R.hurtT = 0; D.flyT = 0; }
  dlCount(D, q, a); if (r === 1) { const id = dlFxId(m[5]); dlLands(D, q, id === q.fx ? id : ''); }
}
/* ---------- the special effects of the weapons (pw... in game/powers.js) ----------
   The one who strikes says which effect his hit carries. The one who is hit decides: only one that this weapon has, no more than FX_USES of each weapon, and while somebody suffers one and
   DL_REST s after it none of the same weapon begins, so nobody can be held down for good; the one of the other weapon may follow at once, and ends the first one (pwHurry). Only what was accepted is used up; otherwise the
   weapon simply stays lit. D.fxFrom: from when on his next one counts, for the sword and the bow (0.8 s less than on his side, because the line may be slow) */
const DL_REST = 2, dlFxNo = (id) => FX_IDS.indexOf(id) + 1, dlFxId = (n) => FX_IDS[(n | 0) - 1] || '', dlHas = (tool, id) => (id && tool.fx === id ? id : ''), dlFree = (k, by) => k.pwBy !== by || (!k.pw && T - k.pwEndT > DL_REST);
const dlCarry = (R, src, arrow) => { const id = pwCarry(src, arrow); return id === 'shade' || dlFree(R, src === 'arrow' ? 'bow' : 'sword') ? id : ''; };
function dlLands(D, q, id) {   // my hit has landed, id: the effect he has got from it
  const R = D.R, h = G.hero; if (id === 'ice') comboFresh(h); if (id && !R.dead) { R.inv = DL_TOUCH; R.vx = q.x * 30; R.vy = Math.max(R.vy, -60); D.flyT = 0; }      // he does not fly away, so that the next cut lands as well
  if (q.fx === 'shade') { if (id) pwBurst(R, id); if (h.unseen > 0) pwShow(h); return; } if (!id || R.dead) return; pwSpend(q.src); if (R.pw) pwHurry(R, D.link ? dlTick : dlBurn); if (R.dead) return; pwStart(R, id, q.x, q.src === 'arrow' ? 'bow' : 'sword'); pwStep(R, 0, D.link ? dlTick : dlBurn);
}
/* whoever was struck by a special effect is not thrown back, so that the next cut reaches him as well */
function dlStay(h, dir) { h.inv = DL_TOUCH; h.vx = dir * 30; h.vy = Math.max(h.vy, -60); }
/* nobody runs or lunges through the other one while he strikes, or while the other one cannot move */
function dlNoPass(h, x0) {
  const R = G.duel.R; if (!R || R.dead || h.dead || h.roll || R.unseen > 0 || Math.abs(h.y - R.y) > 46 || !(h.atk || h.hitBuf > 0 || R.pw)) return; const side = Math.sign(R.x - x0) || h.face, gap = 25;
  if (Math.abs(R.x - x0) < gap) { if ((h.x - x0) * side > 0) { h.x = x0; h.vx = 0; } } else if ((R.x - h.x) * side < gap) { h.x = R.x - side * gap; h.vx = 0; }
}
const dlArmor = (k) => 1 - (k.kit.armor.str || 0);
function dlTick(e, d, id) { e.flash = 0.08; if (!(e.unseen > 0)) pwNumber(e, d * dlArmor(e), id); return true; }   // only to be seen: how much health it cost, his own side says
function dlBurn(R, d, id) { R.hp = Math.max(0, R.hp - d * dlArmor(R)); dlTick(R, d, id); if (R.hp <= 0) dlFoeFell(G.duel); return true; }   // the computer knight
/* he has vanished: his next hit does more. How often and how long is limited here, whatever his side says */
function dlVanished(D) { if (!D.fxOk || D.kit.sword.fx !== 'shade' || D.fxHis.sword >= FX_USES.sword || T < D.fxFrom.sword) return; D.fxFrom.sword = T + FX_WAIT - 0.8; D.fxHis.sword++; D.veilT = T; D.hid = true; }
function dlUnseen(D, R, on) {   // nothing of him is to be seen while on: the one who fights him only knows where he was
  if (on === R.unseen > 0) return; R.unseen = on ? 1 : 0; pwVeil(R); sfx(on ? 'fxshade' : 'fxback');
}
/* his own side makes him rest after a combo. This is the check, a little more generous: seven cuts at once and three more every second. Whoever plays an older version (or a changed one)
   cannot strike without end either */
function dlHisPace(D) { const B = D.hisB || (D.hisB = { n: 7, t: T }); B.n = Math.min(7, B.n + (T - B.t) * 3); B.t = T; if (B.n < 1) return false; B.n--; return true; }
/* the other one's sword or arrow touched my knight, as his screen saw it. Nothing is taken on trust: what a hit can do at most follows from his gear */
function dlStruck(D, m) {
  const [i, st, d, dir, fl, id] = m, h = G.hero, arrow = st === -1, k = arrow ? 'bow' : 'sword'; let a = [0, 0, h.hp]; if (!arrow && !SWING[st]) return;
  const want = dlFxId(m[6]), held = h.block && (dir < 0 ? -1 : 1) === -h.face; let fx = want === 'shade' ? (D.hid && T - D.veilT < FX.shade.time + 1 ? want : '') : !held && D.fxOk && D.fxHis[k] < FX_USES[k] && T >= D.fxFrom[k] && dlFree(h, k) ? dlHas(D.kit[k], want) : '';
  const crit = fl & 1 ? 1.5 : 1, most = 1 + crit * (arrow ? 22.5 * dlString(D.kit.bow) : dlBlade(D.kit.sword) * SWING[st].dmg);
  if (arrow && D.parried.has(id)) a = [3, 0, h.hp]; else if (arrow || (Math.abs(h.x - D.R.x) < 200 && dlHisPace(D))) a = dlSuffer(D, clamp(d / 10, 0, Math.min(60, most)) + (fx === 'shade' ? FX_DMG.sword : 0), dir < 0 ? -1 : 1, !arrow && !!SWING[st].heavy);
  if (arrow && a[0]) for (const p of G.projs) if (p.kind === 'earrow' && p.id === id && !p.dead) { p.told = p.dead = true; if (a[0] === 2) dlBounce(p); }
  if (a[0] !== 1) fx = ''; else if (fx === 'shade') { D.hid = false; pwBurst(h, fx); } else if (fx && !h.dead) { D.fxHis[k]++; D.fxFrom[k] = T + fxWait(fx) - 0.8; if (fx === 'ice') D.hisB = null; if (h.pw) pwHurry(h, pwSuffer); if (!h.dead) { pwStart(h, fx, dir < 0 ? -1 : 1, k); pwStep(h, 0, pwSuffer); } a[2] = h.hp; } else fx = ''; if (fx && !h.dead) dlStay(h, dir < 0 ? -1 : 1);
  dlSend(D, 'ans', [i, a[0], Math.round(a[1] * 10), Math.round(a[2] * 10), D.pots, dlFxNo(fx)]); dlTold(D, true, a, dir < 0 ? -1 : 1, (fl & 3) | (arrow ? 4 : 0), dir < 0 ? 8 : -8, -28, T); if (h.dead) dlFell(D);
}
/* what a blow does to my knight: [0 nothing (rolling, or hit a moment ago) | 1 hurt | 2 on the shield, health lost, health left] */
function dlSuffer(D, d, dir, heavy) {
  const h = G.hero, hp = h.hp, ice = dlIced(h); if (G.phase !== 'fight' || h.dead) return [0, 0, hp]; if (ice || (h.inv <= 0.1 && !h.roll)) h.inv = 0;
  const r = hurtHero(d, h.x - dir * 40, { heavy }); if (r === 'blocked') return [2, 0, hp]; if (!r) return [0, 0, hp];
  h.inv = DL_TOUCH; h.hurtT = Math.min(h.hurtT, DL_HURT); if (ice && !h.dead) { h.vx = h.vy = 0; h.onGround = h.y >= GROUND - 0.5; } else if (!h.dead) { h.vx = Math.sign(h.vx) * (heavy ? DL_PUSH.heavy : DL_PUSH.x); h.vy = DL_PUSH.y; } return [1, hp - h.hp, h.hp];
}
function dlKnock(R, q) {   // the same for the computer knight
  if (R.dead || R.inv > 0) return [0, 0, R.hp]; const shield = R.block && q.x === -R.face; let d = q.d;
  if (shield) { R.vx = q.x * (q.heavy ? 260 : 150); if (!q.heavy) { R.inv = 0.15; return [2, 0, R.hp]; } d *= 0.25; }
  d = Math.min(R.hp, d * (1 - (R.kit.armor.str || 0))); R.hp -= d; R.inv = DL_TOUCH; if (dlIced(R)) { R.vx = 0; return [1, d, R.hp]; } R.hurtT = 0.22; R.vx = q.x * (q.heavy ? DL_PUSH.heavy : DL_PUSH.x); R.vy = DL_PUSH.y; R.onGround = false; R.atk = R.bow = null; return [1, d, R.hp];
}
