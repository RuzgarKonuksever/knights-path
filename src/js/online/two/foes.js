/* online/two/foes.js: Endless for two: what goes over the line, and how both see the same foes */

/* ---------- over the line ----------
   newest state, 25 times a second (8 through the database):  [my knight, as in a 1v1 (dlPack)]  and from the leader also  [[foe], [foe], ...]  (twoRow)
   events, in order and never lost:
     rdy [land] I stand on it      wave [n, land]   clear [n]   land [i]   over    the leader: how it goes on
     sp [number, type, boss, fields] a foe appears     die [number, direction]     pj [projectiles] what the foes throw
     hit [number, damage, direction, arrow, flags, push] my blow at a foe      pw [number, effect, direction, arrow] with a special effect
     arr my arrow, only to be seen      van I vanish      lift get up!                                                                                */
const TWO_MORE = {      // the clocks and signs of each foe by which it decides, beside place, speed, state and health
  wolf: [], icewolf: [], leech: [], bandit: [], guard: [], skeleton: [], goblin: [], shadowknight: [], archer: ['shootT'], cultist: ['shootT'], crow: ['diveT'], icebat: ['diveT'], ghost: ['fadeT', 'ghostOn', 'side', 'alpha'], imp: ['shootT'],
  ogre: ['slamT', 'phase2', 'invuln', 'squat'], darkknight: ['dashT', 'leapT', 'waveT', 'phase2', 'invuln', 'hidden', 'crouch'], golem: ['slamT', 'steamT', 'shedT', 'phase2', 'invuln', 'rageQ', 'heat', 'wake'],
  icetroll: ['throwT', 'stompT', 'ballT', 'phase2', 'invuln', 'rageQ', 'curl', 'second'], minotaur: ['chargeT', 'poundT', 'phase2', 'invuln', 'rageQ', 'fire', 'dizzy', 'lower']
}, TWO_SIGNS = new Set(['phase2', 'invuln', 'squat', 'hidden', 'ghostOn', 'rageQ', 'second', 'fire', 'dizzy']), TWO_BK = new Set(['rivet', 'boulder', 'icicle', 'fwave', 'shard']), TWO_KINDS = new Set(['earrow', 'orb', 'fireball', 'shock', 'dwave', 'bk']);
const twoPlain = (o) => { const r = {}; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && isFinite(v)) r[k] = Math.round(v * 100) / 100; else if (typeof v === 'boolean' || (typeof v === 'string' && v.length < 24)) r[k] = v; } return r; };      // only what is no object
const twoSafe = (o, most) => { const r = {}; if (o && typeof o === 'object') for (const k of Object.keys(o).slice(0, 60)) if (/^[a-zA-Z]\w{0,11}$/.test(k) && !(k in Object.prototype)) { const v = o[k]; if (typeof v === 'number' && isFinite(v)) r[k] = clamp(v, -most, most); else if (typeof v === 'boolean' || (typeof v === 'string' && v.length < 24)) r[k] = v; } return r; };
function twoWire(W) {
  const on = (type, fn) => W.link.on(type, (m) => { if (TWO.now !== W || W.done) return; W.heard = T; try { fn(m); } catch (e) { console.error(e); } }), game = (type, n, fn) => on(type, (m) => { if (!Array.isArray(m)) m = [m]; if (G && G.two === W && W.R && dlNums(m, n)) fn(m); });
  on('rdy', (i) => { W.there = Math.max(W.there, clamp(Math.floor(+i) || 0, 0, 1e6)); });
  game('wave', 2, (m) => twoWave(W, clamp(m[0], 1, 9999), m[1])); game('clear', 1, (m) => twoClear(W, m[0])); game('land', 1, (m) => twoLand(W, clamp(m[0] | 0, 0, 1e6))); on('over', () => { if (G && G.two === W) twoOver(); });
  on('sp', (m) => { if (G && G.two === W && !W.lead) twoSpawned(W, m); }); game('die', 2, (m) => { const e = W.map.get(m[0]); if (W.lead || !e || e.gone || e.state === 'dying') return; W.map.delete(m[0]); killEnemy(e, m[1] < 0 ? -1 : 1); });
  on('pj', (L) => { if (!(G && G.two === W) || W.lead || !Array.isArray(L)) return; for (const o of L.slice(0, 12)) { const p = twoSafe(o, 5000); if (!TWO_KINDS.has(p.kind) || (p.kind === 'bk' && !TWO_BK.has(p.bk)) || typeof p.x !== 'number' || typeof p.y !== 'number') continue; p.dmg = clamp(p.dmg || 0, 0, 90); p.life = clamp(p.life || 1, 0, 6); p.vx = p.vx || 0; p.vy = p.vy || 0; if (p.r) p.r = clamp(p.r, 1, 14); twoMine(W, p); G.projs.push(p); } });
  game('hit', 6, (m) => twoStruck(W, m)); game('pw', 4, (m) => { const e = W.map.get(m[0]), id = dlFxId(m[1]); if (e && id && !e.gone && e.state !== 'dying') twoPower(e, id, m[2] < 0 ? -1 : 1, m[3] ? 'bow' : 'sword'); });
  game('arr', 8, (m) => twoShot(W, m)); game('van', 1, () => { W.veilT = T; }); game('lift', 1, () => twoRise());
  on('state', (m) => twoHear(W, m)); W.link.on('close', () => { if (TWO.now === W && !W.done) twoGone(W); });
}

/* ---------- the end of every step (called by twoFocus): what is new goes out, and the friend's knight moves ---------- */
let twoLast = 0;
function twoStep(W) {
  const dt = Math.min(0.05, Math.max(0, T - twoLast)); twoLast = T; const h = G.hero, R = twoFriend(W); if (state !== 'play' || W.done) return;
  if (R) { R.update(R, dt); twoTouch(W, R); }
  if (G.phase !== W.phase) { W.phase = G.phase; if (W.phase === 'waveClear' && W.lead) twoSend(W, 'clear', G.wave); if ((W.phase === 'waveClear' || W.phase === 'victory') && h.dead) twoRise(); }      // (when a wave is done everybody gets up)
  twoCare(W, dt); if (W.done || W.gone) { if (!W.done && W.gone) for (const e of G.enemies) if (!e.no) e.no = ++W.no; return; }
  if (h.atk && h.atk !== W.atk) { W.atk = h.atk; W.atkN++; }
  for (const p of G.projs) if (p.kind === 'harrow' && !p.no && !p.spent) { p.no = ++W.arrN; twoSend(W, 'arr', [p.no, Math.round(p.x * 10), Math.round(p.y * 10), Math.round(p.vx), Math.round(p.vy), Math.round(p.grav), p.power ? 1 : 0, dlFxNo(p.fx)]); }
  if (W.lead) for (const e of G.enemies) if (!e.no && !e.gone) { e.no = ++W.no; W.map.set(e.no, e); twoSend(W, 'sp', [e.no, e.type, e.boss ? 1 : 0, twoPlain(e)]); }
  try { W.link.state(W.lead ? [dlPack(W, h), G.enemies.filter((e) => e.no && !e.gone && e.state !== 'dying').slice(0, 14).map(twoRow), G.queue.length] : [dlPack(W, h)]); } catch (e) { /* 'close' will come */ }
}
function twoRow(e) { const r = [e.no, e.for | 0, Math.round(e.x * 10), Math.round(e.y * 10), Math.round(e.vx), Math.round(e.vy), e.face < 0 ? -1 : 1, e.state, Math.round((e.t || 0) * 100), Math.round(e.hp * 10)]; for (const k of TWO_MORE[e.type] || []) r.push(typeof e[k] === 'boolean' ? +e[k] : Math.round((e[k] || 0) * 100) / 100); return r; }
function twoHear(W, m) {
  if (!Array.isArray(m) || !dlNums(m[0], 14)) return; const R = W.R; if (!R || !(G && G.two === W)) return; const t0 = W.net ? W.net.t : -1, f = m[0][5] | 0;
  if (!(f & 16) && R.dead && m[0][0] / 1000 > t0) { Object.assign(R, { dead: false, deadT: 0, downT: 0, dropW: null, inv: 1, hp: 1, x: clamp(m[0][1] / 10, 12, WORLD_W - 12) }); potionFx(R); floatText(R.x, R.y - 70, lang('twoUp', { n: W.n }), '#b8e08a'); }
  dlHear(W, m[0]); if (W.net && W.net.t !== t0) { R.hp = clamp(m[0][6] / 10, 0, 100); if ((f & 16) && !R.dead) { Object.assign(R, { dead: true, deadT: 0, downT: 0, hp: 0, block: false, bow: null, atk: null, roll: null, unseen: 0 }); sfx('die'); } }
  if (W.lead || !Array.isArray(m[1])) return; G.queue.length = clamp(m[2] | 0, 0, 40); for (const r of m[1].slice(0, 20)) if (Array.isArray(r) && r.length >= 10) { const e = W.map.get(r[0]); if (e && !e.gone && e.state !== 'dying') twoPull(W, e, r); }
}

/* ---------- the foes ---------- */
const twoIsMine = (W, x) => W.gone || ((x | 0) === 0) === W.host;      // does this foe (or this orb) go for me?
function twoMine(W, p) { if (p.home && !twoIsMine(W, p.for)) p.home = 0; }
/* whom a foe goes for: the nearer one of those who stand and can be seen. Only the leader decides it, and not in the middle of an attack */
function twoTarget(W, e, me) {
  const R = twoFriend(W); if (!R) return me; const h = G.hero;
  if (W.lead) {
    e.forT = (e.forT || 0) - 1 / 60; const a = W.host ? 0 : 1, b = 1 - a, idle = e.state === 'walk' || e.state === 'enter' || e.state === 'rest' || e.state === 'recover';
    if (e.for == null) e.for = Math.abs(R.x - e.x) < Math.abs(h.x - e.x) ? b : a; if (h.dead !== R.dead) e.for = h.dead ? b : a;
    else if (idle && e.forT <= 0) { e.forT = 0.6; const dm = Math.abs(h.x - e.x) + (h.unseen > 0 ? 400 : 0), dr = Math.abs(R.x - e.x) + (R.unseen > 0 ? 400 : 0), now = e.for === a ? dm : dr, other = e.for === a ? dr : dm; if (other + 50 < now) e.for = e.for === a ? b : a; }
  }
  return twoIsMine(W, e.for) ? me : R;
}
/* after a foe has moved: what it has thrown belongs to both; and an attack at the friend also hits whoever stands in front of it */
const TWO_REACH = { smash: [100, 110], slash: [74, 70], slash2: [74, 70], dash: [50, 66], punch: [98, 76], club: [100, 100], ball: [22, 44], swing: [104, 96], charge: [26, 70], strike: [40, 50], pounce: [18, 24], rush: [14, 28], dive: [12, 16] }, TWO_HEAVY = new Set(['smash', 'punch', 'club', 'ball', 'swing', 'charge']);
function twoAfter(W, e, n) {
  if (G.projs.length > n) { const L = G.projs.splice(n); if (W.lead) { for (const p of L) { p.for = e.for | 0; } for (let i = 0; i < L.length && !W.gone; i += 6) twoSend(W, 'pj', L.slice(i, i + 6).map(twoPlain)); for (const p of L) { twoMine(W, p); G.projs.push(p); } } }
  if (e.state !== e.was) { e.was = e.state; e.hitMe = false; } const q = TWO_REACH[e.state], h = G.hero; if (!q || e.hitMe || twoIsMine(W, e.for) || h.dead || !twoFriend(W)) return;
  const k = Math.max(q[0], (e.reach || 0) + 6), b = e.state === 'ball' || e.state === 'charge' || e.state === 'dive' ? { x0: e.x - q[0], x1: e.x + q[0], y0: e.y - q[1], y1: e.y + 4 } : frontBox(e, k, q[1]); if (rectsHit(b, hRect(h))) { e.hitMe = true; hurtHero(e.dmg * (e.state === 'dive' ? 0.8 : 1), e.x, { heavy: TWO_HEAVY.has(e.state) }); }
}
function twoSpawned(W, m) {
  if (!Array.isArray(m) || typeof m[0] !== 'number' || W.map.has(m[0])) return; const type = String(m[1]), f = twoSafe(m[3], 99999), hp = clamp(f.hp || 1, 1, 99999); let e; const fill = () => { for (const k of Object.keys(f)) if (k === 'for' || (TWO_MORE[type] || []).includes(k) || (k in e && e[k] !== null && typeof e[k] === typeof f[k] && !['type', 'id', 'boss', 'def', 'w', 'h', 'name', 'fly', 'armored'].includes(k))) e[k] = f[k]; };
  if (m[2]) { if (!END_BOSS.includes(type)) return; G.L.boss = type; G.L.bossName = BOSS_NAME(type); G.L.bossLine = null; e = makeBoss(type); fill(); G.boss = e; G.phase = 'bossIntro'; G.phaseT = 0; sfx('setBoss', true); if (type === 'ogre' || type === 'darkknight') sayBossLine(); }
  else { if (!ETYPES[type] || !(type in TWO_MORE)) return; e = makeEnemy(type, clamp(f.x || 0, 0, WORLD_W)); fill(); puff(e.x, e.y - e.h / 2, 7, G.th.dust); sfx('poof'); const sd = ETYPES[type].spawn; if (sd && Math.random() < 0.5) sfx(sd); }
  e.no = m[0]; e.hp = hp; e.maxHp = Math.max(hp, f.maxHp || hp); W.map.set(e.no, e); G.enemies.push(e);
}
/* the leader's news about one foe. It moves here by the same code, so it is mostly in the same state already, a little sooner or later: only when the leader's foe has really gone into another
   state, or this one stays different for a while, it is put right */
function twoPull(W, e, r) {
  const S = e.net || (e.net = { st: '', offT: 0 }), x = clamp(r[2] / 10, -90, WORLD_W + 90), y = clamp(r[3] / 10, -200, GROUND), st = String(r[7]).slice(0, 12), t = clamp(r[8] / 100, -99, 99), hp = clamp(r[9] / 10, 0, 99999), mine = T < (e.mineT || 0), lag = W.lag || 0;
  e.for = r[1] ? 1 : 0; if (hp < e.hp - 0.6 && !mine) { const d = e.hp - hp; e.flash = 0.11; e.hpShow = 2.2; if (d >= 1) { floatText(e.x + rand(-5, 5), e.y - e.h - 6, Math.round(d), '#cfe0b8', 12); burst(e.x, e.y - e.h * 0.55, 8, '#efe6d2', 0.16); sfx('hit', e.armored, false); } } e.hp = mine ? Math.min(e.hp, Math.max(hp, 0.5)) : Math.max(hp, 0.5);
  const M = TWO_MORE[e.type] || []; M.forEach((k, i) => { const v = r[10 + i]; if (typeof v !== 'number') return; if (k === 'phase2' && v && !e.phase2) { say('bossHalf'); G.shake = Math.max(G.shake, 6); sfx('roar', e.type); } e[k] = TWO_SIGNS.has(k) ? !!v : v; });
  if (mine || (e.pw && e.pw.id === 'ice')) return; const dx = x + clamp(r[4], -700, 700) * lag - e.x, dy = y - e.y; if (Math.abs(dx) > 90 || Math.abs(dy) > 110) { e.x = x; e.y = y; } else { e.x += dx * 0.18; if (e.fly || Math.abs(dy) > 12) e.y += dy * 0.18; }
  const put = () => { e.state = st; e.t = t; e.vx = r[4]; e.vy = r[5]; e.face = r[6] < 0 ? -1 : 1; S.offT = 0; if (!e.fly) e.onGround = y >= GROUND - 0.5; };
  if (st !== S.st) { S.st = st; if (e.state !== st) put(); } else if (e.state !== st) { if (!S.offT) S.offT = T; else if (T - S.offT > 0.28) put(); } else { S.offT = 0; e.vx += (r[4] - e.vx) * 0.5; if (Math.abs(e.t - t) > 0.12) e.t = t; }
}

/* ---------- blows ---------- */
/* my own blow at a foe (damageEnemy has worked it out): the leader has the last word about its health, here it only looks and sounds like it */
function twoHit(W, e, dmg, dir, src, o) { e.mineT = T + 0.16 + Math.min(0.3, (W.link.rtt || 60) / 1000); twoSend(W, 'hit', [e.no || 0, Math.round(dmg * 10), dir < 0 ? -1 : 1, src === 'arrow' ? 1 : 0, (o.crit ? 1 : 0) | (o.heavy ? 2 : 0) | (o.power ? 4 : 0) | (o.blocked ? 8 : 0), Math.round(o.kb || 0)]); }
function twoStruck(W, m) {      // the friend has hit a foe. (W.lead: it counts. The other side only hears of the leader's blows through the health)
  const e = W.map.get(m[0]), dir = m[2] < 0 ? -1 : 1, fl = m[4] | 0, arrow = !!m[3], heavy = !!(fl & 2), d = clamp(m[1] / 10, 0, 260); if (!W.lead || !e || e.gone || e.hidden || e.invuln || e.state === 'dying' || G.phase === 'dying') return;
  if (fl & 8) { e.state = e.type === 'darkknight' ? 'guard' : 'block'; e.t = 0.45; clang(e.x + e.face * 8, e.y - e.h * 0.6, '#efe2bd'); return; }
  e.hp -= d; e.flash = 0.11; e.hpShow = 2.2; floatText(e.x + rand(-5, 5), e.y - e.h - 6, Math.round(d) + (fl & 1 ? '!' : ''), '#cfe0b8', 12); impact(e.x - dir * 6, e.y - e.h * 0.55, dir, arrow ? 'arrow' : 'sword', !!(fl & 1), heavy, !!(fl & 4), W.R); sfx(arrow ? 'thunk' : 'hit', e.armored, heavy);
  if (!e.boss) { const kb = clamp(m[5], 0, 600) * (e.def && e.def.light ? 1.2 : 1); e.vx = dir * kb * PUSH.back; if (!e.fly) { e.vy = heavy ? PUSH.hopHeavy : PUSH.hop; e.onGround = false; } e.state = 'stagger'; e.t = arrow ? 0.2 : heavy ? 0.45 : 0.3; } else e.vx += dir * 25;
  if (e.hp <= 0) killEnemy(e, dir);
}
function twoPower(e, id, dir, by) { if (e.pw) { pwHurry(e, pwBite); if (e.gone || e.state === 'dying') return; } if (id === 'shade') { pwBurst(e, id); pwBite(e, FX_DMG.sword, id); } else { pwStart(e, id, dir, by); pwStep(e, 0, pwBite); } }
function twoShot(W, m) {      // his arrow, only to be seen: his side says whom it hits
  const R = W.R, x = clamp(m[1] / 10, 0, WORLD_W), y = clamp(m[2] / 10, -200, GROUND); R.bow = null; R.bowRel = 0.2; R.lastAng = Math.atan2(m[4], Math.abs(m[3])); sfx('bow'); if (m[6]) { sfx('powerShot'); burst(x, y, 10, '#cdeeff', 0.2); }
  G.projs.push({ kind: 'harrow', x, y, vx: clamp(m[3], -900, 900), vy: clamp(m[4], -900, 900), grav: clamp(m[5], 100, 500), power: !!m[6], life: 2.4, dmg: 0, spent: true, ghost: true, fx: dlHas(W.kit.bow, dlFxId(m[7])) });
}
/* what flies into the friend stays there, and his arrows end in the foe they hit */
function twoTouch(W, R) {
  const r = hRect(R); for (const p of G.projs) {
    if (p.dead || p.stuck) continue;
    if (p.ghost) { for (const e of G.enemies) { if (e.gone || e.hidden || e.phased) continue; const q = eRect(e); if (p.x > q.x0 && p.x < q.x1 && p.y > q.y0 && p.y < q.y1) { p.dead = true; break; } } continue; }
    if (!R.dead && !R.roll && (p.kind === 'earrow' || p.kind === 'fireball' || p.kind === 'orb') && p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1) { p.dead = true; if (p.kind === 'fireball') boom(p.x, p.y, true); else if (p.kind === 'orb') orbPop(p.x, p.y); }
  }
  if (G.projs.some((p) => p.dead)) G.projs = G.projs.filter((p) => !p.dead);
}
if (window.KP_TEST) window.TW = { TWO, get W() { return G && G.two; }, start: startTwo, rise: twoRise, called: twoCalled };      // only for tests
