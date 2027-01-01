/* online/duel/watch.js: watching the fight of two others */

/* ---------- watching: the fight of two others, as the one shows it who was asked (Room.watch in online/net/arena-room.js, arView in online/arena/invite.js) ----------
   His pictures come 8 times a second. What you see runs a third of a second behind them: so there is always a next picture to walk to, and every
   strike, hit and arrow happens at its own moment. You have no knight here and nothing is counted (G.noHero) */
const DW_LAG = 0.34, DW_DEAF = 6;   // how far behind (s); so long without a new picture, and it is over
function startWatch(view) {
  const F = view.first && typeof view.first === 'object' ? view.first : {}, at = (a, i) => (Array.isArray(a) ? a[i] : ''); dlBind();
  const W = { view, land: dlPlace(F.land), me: F.me === 1 ? 1 : 0, k: [0, 1].map((i) => dwKnight(i, dlName(at(F.n, i)), unpackLook(at(F.l, i)))), q: [], ev: [], n: -1, a: null, b: null, u: 0, at: 0, last: T, off: 0, late: 0, heard: T,
    ph: -1, eyes: 0, eyeT: -9, sits: [], up: false, zoom: 0, cats: null, drops: new Map(), over: false, say: 0, end: 0, left: false };
  if (view.about) view.about((m) => dlSit(W, dlSitters(m && m.s))); view.listen((m) => dwHear(W, m)); cloudTransition(() => dwField(W), { quick: true });
}
const dwKnight = (side, name, look) => Object.assign(makeHero(), { type: 'rival', fly: true, hpShow: 0, anim: 0, pots: 0, side, name, look, kit: lookKit(look), S: { f: 0, ang: 0, pow: 0, rt: 0 }, draw: (c, e) => drawFighter(c, e, e.kit), update: dwMove });
const dwStand = (k) => ({ x: clamp(k[0] / 10, 12, WORLD_W - 12), y: clamp(k[1] / 10, -300, GROUND), vy: clamp(k[3], -900, 1000), f: k[4] | 0, hp: clamp(k[5] / 10, 0, 100), ang: clamp(k[6] / 100, -1.6, 1.6), pow: clamp(k[7] / 100, 0, 1), rt: clamp(k[8] / 1000, 0, ROLL_T), n: k[9], fx: dlFxId(k[10]), ft: clamp((k[11] || 0) / 1000, 0, 9) });
function dwHear(W, m) {   // one picture (dlNow). Nothing is taken on trust: only numbers, and only inside their limits
  if (!Array.isArray(m) || !dlNums(m.slice(0, 4), 4) || !Array.isArray(m[4]) || m[4].length !== 2 || !m[4].every((k) => dlNums(k, 9))) return;
  const q = W.q, t = m[0] / 1000, first = !q.length, L = (a, n, most) => (Array.isArray(a) ? a.slice(-most).filter((e) => dlNums(e, n)) : []); if (!first && t <= q[q.length - 1].t) return;
  W.heard = T; dlClock(W, T - t, first); q.push({ t, ph: clamp(m[1] | 0, 0, 3), pt: clamp(m[2] / 1000, 0, 9999), k: m[4].map(dwStand), drops: L(m[5], 2, 4), over: dlNums(m[7], 2) ? m[7] : [3, 0] }); if (q.length > 60) q.shift();
  const n = clamp(Math.floor(m[3]), 0, 99); if (n > W.eyes) W.eyeT = T; W.eyes = n;
  for (const e of L(m[6], 4, 40)) if (e[0] > W.n) { W.n = e[0]; if (!first || e[1] < DW_LAG * 1000) W.ev.push({ t: t - clamp(e[1], 0, 5000) / 1000, e }); }
  W.ev.sort((x, y) => x.t - y.t); if (W.ev.length > 80) W.ev.splice(0, W.ev.length - 80);
}
function dwField(W) {   // behind the clouds: the land and both knights as they stand right now
  newGame(dlScene(W.land), { mode: 'watch', watch: W, noHero: true, flow: dwFlow, focus: dwFocus, hud: dwHud, onPause: dwPause, finish: dwLeave, quit: dwLeave, noCoins: true, noPotions: true, noTimer: true, waveIdx: 0 });
  G.hero.dead = true; G.enemies.push(...W.k); for (const i of [0, 1]) delete ICONS['pt-watch' + i]; showScreen('scr-watch'); if (W.land === 'stands') dlBench(W); if (!W.q.length) return;
  dwSeek(W); const A = W.a, t = A.pt + W.at - A.t; W.k.forEach((e, i) => { const s = A.k[i]; Object.assign(e, { x: s.x, y: s.y, hp: s.hp, pots: clamp(Math.floor(s.n) || 0, 0, SHOP.potion.max), face: s.f & 1 ? 1 : -1, onGround: !!(s.f & 2) }); if (s.f & 16) Object.assign(e, { dead: true, hp: 0, downT: 1.4 }); });
  if (A.ph < 2) { W.cats = dlCats([{ fur: catFur(W.k[0].look.kitty), gear: W.k[0].look.kitty }, { fur: catFur(W.k[1].look.kitty) || dlFur(W.k[1].name), gear: W.k[1].look.kitty }]); if (A.ph) { W.cats.t = Math.max(0, t); for (const k of W.cats.cats) k.x = approach(k.x, WORLD_W / 2 + k.side * 16, 165 * t); } G.enemies.push(W.cats); }
  dwDrops(W, A.drops, true); const vw = VW / ZOOM; G.camX = G.lastCam = clamp((A.ph < 2 ? WORLD_W / 2 : W.k[W.me].x) - vw / 2, 0, WORLD_W - vw);
}
function dwSeek(W) {   // the clock of the show runs a little faster or slower until it is where it should be; and the two pictures it stands between
  const q = W.q, want = T - W.off - DW_LAG, gap = want - W.at; W.at = Math.min(q[q.length - 1].t, Math.abs(gap) > 1 ? want : W.at + (T - W.last) * clamp(1 + gap * 2.5, 0.75, 1.4)); W.last = T;
  while (q.length > 1 && q[1].t <= W.at) q.shift(); const a = W.a = q[0], b = W.b = q[1] && W.at > a.t ? q[1] : a; W.u = b === a ? 0 : (W.at - a.t) / (b.t - a.t);
}
function dwFlow(dt) {
  const W = G.watch, C = W.cats, start = W.ph < 0; G.phaseT += dt;
  if (W.q.length) {
    dwSeek(W); const A = W.a, p = A.ph; if (p > W.ph) {   // the next part begins
      W.ph = p; G.phase = ['intro', 'cats', 'fight', 'over'][p]; G.phaseT = 0; if (p > 1) sfx('setBoss', p === 2); if (p === 2 && !start) sfx('horn'); if (p > 1 && C) C.t = Math.max(C.t, DL_BOLT);
    }
    if (p === 1 && C) { const t = A.pt + W.at - A.t; if (Math.abs(t - C.t) > 0.25) C.t = t; }
    while (W.ev.length && W.ev[0].t <= W.at) dwPlay(W, W.ev.shift()); dwDrops(W, A.drops, false);
  }
  /* the end: somebody has won, or no pictures come any more */
  if (W.left) return; const won = W.ph === 3, deaf = T - W.heard > (W.view.shut ? 0 : W.view.lost ? 3.5 : DW_DEAF);
  if (!W.over && (won || deaf)) { W.over = true; W.say = T + (won && W.a.over[1] ? 0.9 : 0); if (!won) { G.phase = 'over'; sfx('setBoss', false); } }
  if (W.over && !W.end && T >= W.say) { const who = won ? W.q[W.q.length - 1].over[0] : 3, K = W.k[who]; W.end = T + (K || who === 2 ? 3 : 2); G.banner = { t: 0, text: K ? lang('dlWon', { n: K.name }) : lang(who === 2 ? 'dlDraw' : 'dlEnded'), sub: '' }; if (K) sfx('victory'); }
  if (W.end && T > W.end) dwLeave();
}
function dwMove(e, dt) {   // where a knight is between two pictures, and what he does there
  const W = G.watch; for (const k of DL_TICKS) if (e[k] > 0) e[k] = Math.max(0, e[k] - dt); if (e.dead) { dlLie(e, dt); return; } if (!W.a) return;
  const a = W.a.k[e.side], b = W.b.k[e.side], u = W.u, d = W.b.t - W.a.t, s = u * d, r = d - s, near = u < 0.5 ? a : b, up = !(a.f & 2), up2 = !(b.f & 2), air = !e.onGround, S = e.S; dlHealth(e, a.hp, a.n); if (a.f & 16) { dwFall(e, 0); return; }
  const on = a.fx && a.ft + s < FX[a.fx].time - 0.15; if (on && (!e.pw || e.pw.id !== a.fx) && T - e.pwEndT > 0.4) { pwStart(e, a.fx, 1); e.pw.t = a.ft + s; const [k0, first, gap] = PW_BITES[a.fx]; e.pw.n = clamp(Math.floor((a.ft - first) / (gap || 1)) + 1, 0, k0); }
  if (e.pw) { if (!a.fx && T - e.pw.at > 0.4) pwEnd(e); else pwStep(e, dt, dlTick); } if (e.unseen > 0 !== !!(a.f & 2048)) dlUnseen(null, e, !!(a.f & 2048));
  let y = lerp(a.y, b.y, u);
  if (up && up2) { if (Math.abs(b.vy - a.vy - GRAV * d) < 150) y -= GRAV * s * r / 2; }   // a free flight is a curve
  else if (up2) y = Math.min(GROUND, b.y - b.vy * r + GRAV * r * r / 2); else if (up) y = Math.min(GROUND, Math.max(y, a.y + a.vy * s + GRAV * s * s / 2));   // he jumps off, he lands: at the right moment
  e.x = Math.abs(b.x - a.x) > 170 ? near.x : lerp(a.x, b.x, u); e.y = y; e.vx = d > 0 ? clamp((b.x - a.x) / d, -500, 500) : 0; e.vy = near.vy; e.onGround = y > GROUND - 0.6;
  const roll = a.f & 32 ? a.rt + s : b.f & 32 ? b.rt - r : -1; S.f = (near.f & ~32) | (roll >= 0 && roll < ROLL_T ? 32 : 0); S.rt = Math.max(0, roll); S.ang = near.ang; S.pow = a.f & b.f & 512 ? lerp(a.pow, b.pow, u) : near.pow; dlPose(e, S, dt, air);
  const k = e.atk; if (k) { if (k.st === PUNCH && !k.ph && k.t > 0.1 && (!up2 || b.vy > 500)) { k.ph = 1; sfx('dash'); } if (!(near.f & 256) && k.t > 0.18 && k.ph < 2) e.atk = null; else dlSwing(e, dt, false); }
  if (e.onGround && Math.abs(e.vx) > 25) e.runPhase += Math.abs(e.vx) * dt * 0.075;
}
function dwFall(e, dir) { if (e.dead) return; dlDown(e); if (dir) { e.vx = dir * 230; e.vy = -230; e.onGround = false; } }
function dwPlay(W, { t, e }) {   // something that happened, at its moment
  const K = W.k[e[3] ? 1 : 0], O = W.k[e[3] ? 0 : 1], old = W.at - t > 0.8, lim = (i, a, b) => clamp(e[i], a, b), mine = (p) => p.kind === 'earrow' && !p.dead && p.by === K.side && p.id === e[4];
  switch (e[2]) {
    case 0: if (dlNums(e, 6) && SWING[e[4]] && !K.dead && !old) { K.face = e[5] < 0 ? -1 : 1; K.bow = K.roll = null; K.atk = dlAtk(e[4]); K.atk.t = clamp(W.at - t, 0, 0.2); } break;
    case 1: {
      if (!dlNums(e, 11) || ![1, 2, 3].includes(e[4])) return; const f = e[7] | 0, q = { r: e[4], x: e[6] < 0 ? -1 : 1, src: f & 4 ? 'arrow' : 'sword', crit: !!(f & 1), heavy: !!(f & 2), power: !!(f & 8), hx: lim(8, -40, 40), hy: lim(9, -70, 6), by: O };
      if (!old) { dlFeel(K, q); if (q.r === 1) dlNumber(K, lim(5, 0, 600) / 10, q); }
      if (q.r === 2 && f & 4) { const p = G.projs.find((o) => o.kind === 'earrow' && !o.dead && o.by === O.side && Math.abs(o.x - K.x) < 60); if (p) { p.told = p.dead = true; dlBounce(p); } }
      if (q.r === 1) { const hp = lim(10, 0, 1000) / 10; if ((e[11] | 0) === K.pots) K.hp = Math.min(K.hp, hp); if (!K.dead) { K.hurtT = 0.22; K.atk = K.bow = null; if (hp <= 0) dwFall(K, q.x); } } break;
    }
    case 2: if (dlNums(e, 11) && !old) { K.face = e[7] < 0 ? -1 : 1; dlShot(K, lim(5, 0, WORLD_W * 10) / 10, lim(6, -2000, GROUND * 10) / 10, lim(7, -900, 900), lim(8, -900, 900), lim(9, 100, 500), !!e[10], e[4], 0, dlHas(K.kit.bow, dlFxId(e[11]))).by = K.side; } break;
    case 3: { const p = dlNums(e, 6) && G.projs.find(mine); if (p) { p.told = p.dead = true; if (e[5]) { clang(p.x, p.y, '#f3e2b0'); floatText(p.x, p.y - 10, 'Parry!', '#efe3c4'); } } }
  }
}
function dwDrops(W, L, first) {   // the bundles of arrows on the ground
  for (const [i, x] of L) if (!W.drops.has(i)) { const p = { kind: 'arrows', x: clamp(x, 40, WORLD_W - 40), y: first ? GROUND - 6 : -20, vx: 0, vy: 0, t: 0, spin: 0 }; W.drops.set(i, p); G.pickups.push(p); }
  for (const [i, p] of W.drops) if (!L.some((d) => d[0] === i)) { W.drops.delete(i); p.gone = true; const K = Math.abs(W.k[0].x - p.x) < Math.abs(W.k[1].x - p.x) ? W.k[0] : W.k[1]; if (Math.abs(K.x - p.x) < 70) dlPicked(K); }
}
function dwFocus() { const W = G.watch; return W.ph < 2 ? WORLD_W / 2 : dlMid(W.k[W.me], W.k[1 - W.me]); }
function dwHud(c) {
  const W = G.watch, [a, b] = W.k, z = easeInOut(W.zoom), x = 110, A = W.k[W.me], B = W.k[1 - W.me]; if (z > 0.01) dlCloseUp(c, z);
  if (z <= 0.98) {   // (the Back button stands at the top left)
    c.save(); c.globalAlpha = 1 - z; if (G.phase !== 'over') dlNames(c, A, B, A.name, B.name, DL_HIS, 'watch' + B.side); dlSide(c, safe.l + x, 1, a, 'watch0', a.name, DL_HIS); dlSide(c, VW - safe.r - x, -1, b, 'watch1', b.name, DL_HIS);
    if (!W.over && T - W.heard > 1.5 && (T * 2.4 | 0) % 2) drawIcon(c, dlLineIcon(), VW / 2, 46, 1.6); c.restore();
  }
  dlEyes(c, W);
}
function dwPause() { if ((document.hidden && !window.KP_TEST) || !$('rotate').hidden || Trans.blocking) return; sfx('ui'); dwLeave(); }   // Escape
function dwLeave() { const W = G && G.watch; if (!W || W.left || Trans.blocking) return; W.left = true; W.view.close(); openArena(); }   // back to the old place in the arena

/* test hook only: steps without drawing, and a stand-in for my own fingers that plays like a computer knight */
if (window.KP_TEST) window.DUEL = { DL, get D() { return G && G.duel; }, get W() { return G && G.watch; }, watch: startWatch, hear: dwHear, now: dlNow, start: startDuel, done: duelDone, open: openVersus, WITS: DL_WITS, POW: DL_POW, SOFT: DL_SOFT,
  step(n, dt = 1 / 60) { for (let i = 0; i < (n || 1); i++) { T += dt; if (state === 'play' && G) { updateGame(dt); Msg.update(dt); } if (Trans.active) renderFx(dt); } },
  auto(lvl) { const m = lvl ? dlMind(lvl) : null; if (m) m.foes = 'earrow'; DL.own = DL.own || Input.read; Input.read = !m ? DL.own : () => { const h = G.hero, D = G.duel; if (!D || G.phase !== 'fight') return Object.assign({}, NOINP); h.kit = myKit(); const o = dlThink(m, h, D.R, 1 / 60); return { x: o.x, y: o.y, hit: o.hit, hitHeld: o.hitHeld, swap: o.swap, jump: o.jump, roll: o.roll, potion: !!window.DUEL.thirst && h.hp < window.DUEL.thirst, power: !!window.DUEL.power && Math.random() < window.DUEL.power, aim: h.weapon === 'bow' ? { dx: Math.cos(o.ang) * 40 * o.face, dy: Math.sin(o.ang) * 40 } : null, mAim: null, kAim: null, kHeld: false }; }; } };
