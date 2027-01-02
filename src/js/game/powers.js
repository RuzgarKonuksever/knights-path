/* game/powers.js: the special effects in a fight: fire burns, storm stuns, ice freezes, shadow hides */

/* ---------- the special effects of the fire, storm, shadow and ice weapons (FX in core/weapons.js) ----------
   The button lights the weapon in hand up (h.lit), the next hit of it that lands carries the effect and uses up one of G.fxN[weapon]; a miss or a blocked hit costs
   nothing. With the shadow sword he vanishes at once (h.unseen: seconds left), and the hit that comes out of the dark does the damage.
   Whoever suffers an effect has e.pw = { id, t: how long already, n: bites so far, dir }. Every effect does FX_DMG in all (d), in so many bites.
   Pressing the button only makes the weapon strong: nobody is hurt by that alone. After one was used the next has to wait (h.fxFrom); the sword and the bow each have a clock of their own: */
const PW_BITES = { fire: [6, 0.5, 0.5], storm: [3, 0.25, 0.5], shade: [1, 0, 0], ice: [1, 0, 0], vip: [1, 0, 0], admin: [1, 0, 0] };   // how many, when the first one comes, how long until the next (s)
const PW_COL = { fire: '#ffae4a', storm: '#d6bcff', shade: '#c08cff', ice: '#bdeaff', vip: '#ffe070', admin: '#a9b2bb' }, VEIL = { x: 0, y: 0 }, NOBODY = { dead: true };   // VEIL: where he vanished
const pwHand = (h) => (h.weapon === 'sword' ? heroSword() : heroBow()).fx || '', pwGear = () => heroSword().fx || heroBow().fx || '';   // the effect of the weapon in hand; of anything he carries
const pwWait = (h) => Math.max(0, (h.fxFrom && h.fxFrom[h.weapon] || -99) - T);   // seconds until the button works again, with the weapon in his hand
function pwUse(h) {   // the button
  const id = pwHand(h), no = () => { sfx('ui'); }; if (!id || G.noFx || !(G.fxN[h.weapon] > 0) || pwWait(h) > 0) { no(); return; }
  if (id !== 'shade') { if (h.lit[h.weapon]) return; h.lit[h.weapon] = true; sfx('fxready'); burst(h.x + h.face * 14, h.y - 34, 9, PW_COL[id], 0.22); return; }
  if (h.unseen > 0 || (G.duel && T - h.seenAt < 2)) { no(); return; }   // (in a duel nobody stays in the dark for long)
  G.fxN[h.weapon]--; h.fxFrom[h.weapon] = T + fxWait(id); h.unseen = FX.shade.time; VEIL.x = h.x; VEIL.y = h.y; pwVeil(h); sfx('fxshade'); if (G.onVanish) G.onVanish();
}
function pwTip(h) {   // told once, the first time he fights with such a weapon, when nobody else is talking
  if (Msg.cur || Msg.q.length || !/wave|boss|fight/.test(G.phase) || G.phaseT < 1.2) return; save.fxTip = true; persist(); if (G.duel) G.duel.tipT = T + 10;
  const key = keyFor('power'); Msg.push(lang('fxTip' + (pwHand(h) === 'shade' ? 'Shade' : '') + (touchMode || !key ? '' : 'Keys'), { key, n: FX_USES[h.weapon] }), 'knight', SPEAKER_NAME.knight);
}
function pwVeil(h) { G.fx.push({ kind: 'veil', x: h.x, y: h.y, w: h.w, h: h.h, t: 0, life: 0.5 }); }   // the smoke he vanishes into and steps out of
function pwShow(h) { if (!(h.unseen > 0) && h.seenAt > T - 0.05) return; h.unseen = 0; h.seenAt = T; pwVeil(h); sfx('fxback'); }
/* which effect a hit of mine carries (arrow: what the arrow took along when it was shot), and what it costs when it has landed */
function pwCarry(src, arrow) { const h = G.hero; if (h.unseen > 0) return 'shade'; if (src === 'arrow') return h.lit.bow ? arrow || '' : ''; return h.lit.sword && src === 'sword' ? heroSword().fx || '' : ''; }
function pwSpend(src) {
  const h = G.hero, k = src === 'arrow' ? 'bow' : 'sword'; G.fxN[k] = Math.max(0, G.fxN[k] - 1); h.fxFrom[k] = T + fxWait((k === 'bow' ? heroBow() : heroSword()).fx); h.lit[k] = false;
  if (!h.lit.bow) for (const p of G.projs) if (p.kind === 'harrow') p.fx = '';
}
function pwLand(e, src, dir, arrow) {   // a hit of mine has landed on a foe and he still stands
  const id = pwCarry(src, arrow), h = G.hero; if (!id) return; if (G.two) twoSend(G.two, 'pw', [e.no || 0, dlFxNo(id), dir || 1, src === 'arrow' ? 1 : 0]); if (id === 'shade') pwShow(h); else pwSpend(src); if (id === 'ice') comboFresh(h);
  if (e.pw) { pwHurry(e, pwBite); if (e.gone || e.state === 'dying') return; }
  if (id === 'shade') { pwBurst(e, id); pwBite(e, FX_DMG.sword, id); } else { pwStart(e, id, dir, src === 'arrow' ? 'bow' : 'sword'); pwStep(e, 0, pwBite); }
}
function pwHurry(e, bite) { const F = e.pw, k = PW_BITES[F.id][0], rest = k - F.n; pwEnd(e); if (rest > 0) bite(e, (F.d * rest) / k, F.id); }      // another effect begins: the old one does the rest of its damage at once
function pwBurst(e, id) { fxHit(id, e.x, e.y - e.h * 0.55); }
function pwStart(e, id, dir, by) { e.pwBy = by || ''; e.pw = { id, t: 0, n: 0, d: FX_DMG[by] || FX_DMG.sword, dir: dir || 1, at: T, on: false }; pwBurst(e, id); if (id !== 'storm') sfx(id === 'vip' ? 'fxbreak' : id === 'admin' ? 'fxback' : 'fx' + id); }
function pwEnd(e) { const F = e.pw; e.pw = null; e.pwEndT = T; if (F && F.id === 'ice') { sfx('fxbreak'); fxBreak(e.x, e.y, e.w, e.h); } }
/* the clock of an effect; bite(e, damage, id) does each part of the damage, false: not now, he cannot be hurt at this moment */
function pwStep(e, dt, bite) {
  const F = e.pw, [k, first, gap] = PW_BITES[F.id]; F.t += dt;
  while (F.n < k && F.t >= first + F.n * gap - 1e-6) { if (bite(e, F.d / k, F.id) === false) break; if (e.pw !== F) return; F.n++; }
  if (F.t >= FX[F.id].time) pwEnd(e);
}
function pwNumber(e, d, id) { floatText(e.x + rand(-7, 7), e.y - e.h - 8, Math.max(1, Math.round(d)), PW_COL[id], 14); if (id === 'fire') sfx('fxburn'); else if (id === 'storm') { sfx('fxstorm'); lightW(e.x, e.y - e.h / 2, 26, PW_COL.storm, 0.7); } }
function pwBite(e, d, id) {   // a foe
  if (e.gone || e.state === 'dying') return true; if (e.invuln || e.hidden || e.phased) return false; const dir = e.pw ? e.pw.dir : G.hero.face;
  e.hp -= d; if (G.two && !G.two.lead) e.hp = Math.max(0.5, e.hp); e.flash = 0.08; e.hpShow = 2.2; pwNumber(e, d, id); if (e.hp <= 0) killEnemy(e, dir); return true;
}
function pwSuffer(h, d, id) {   // your own knight, in a duel: the armor helps, the shield does not
  h.hp = Math.max(0, h.hp - d * (1 - (lookItem('armor', save.look.armor).str || 0))); h.flash = 0.1; G.heartHit = 0.3; pwNumber(h, d * (1 - (lookItem('armor', save.look.armor).str || 0)), id); if (h.hp <= 0) heroDie(); return true;
}
/* your knight's own clocks. true: he stands stiff in the ice */
function pwHero(h, dt) {
  h.hot = approach(h.hot, h.lit[h.weapon] ? 1 : 0, dt * 5); if (h.unseen > 0 && (h.unseen -= dt) <= 0) pwShow(h); if (h.pw) pwStep(h, dt, pwSuffer); return !!h.pw && h.pw.id === 'ice';
}
function pwShaken(h, inp) { h.atk = h.bow = null; h.hitBuf = 0; return Object.assign({}, inp, { hit: false, hitHeld: false, roll: 0, y: Math.min(0, inp.y) }); }   // in the storm: he can walk, but not hit, shoot, block or roll
/* the foes. While he cannot be seen they go for the spot where he vanished. Somebody in the storm only wants to get away: he sees him far off on the other side.
   In the ice time stands still, for a boss in the storm as well (he only stumbles back), so an attack, a jump or a flight goes on later exactly where it stopped */
const pwHidden = () => { const h = G.hero; return h.unseen > 0 && Math.hypot(h.x - VEIL.x, h.y - VEIL.y) > 24; };
function pwDecoy(h, x, y) { const d = Object.create(h); d.decoy = true; d.x = x; d.y = y; d.vx = d.vy = 0; d.roll = d.atk = d.bow = null; return d; }
function pwFoes(dt) {
  const h = G.hero; for (const e of G.enemies) if (e.pw && !e.update) pwStep(e, dt, pwBite);   // (a knight in a duel looks after himself)
  const veil = pwHidden() ? pwDecoy(h, VEIL.x, VEIL.y) : null, W = G.two;
  for (const e of G.enemies) {
    const id = e.pw && !e.update ? e.pw.id : ''; if (id === 'ice' || (id === 'storm' && e.boss)) { pwStill(e, id, dt); continue; }
    if (id === 'storm') { e.diveT = Math.max(e.diveT, 0.3); e.shootT = Math.max(e.shootT, 0.3); G.hero = pwDecoy(h, e.x - (Math.sign(h.x - e.x) || 1) * 900, GROUND); } else { const t = W ? twoTarget(W, e, h) : h; G.hero = t === h && veil ? veil : t; }
    const n = G.projs.length; try { updateEnemy(e, dt); } finally { G.hero = h; } if (W && !e.gone) twoAfter(W, e, n);
  }
}
const PW_FALL = { ogre: 1, darkknight: 1, golem: 1, icetroll: 1, minotaur: 1, shadowking: 1 };   // the bosses that come down when they are stopped in the air
function pwStill(e, id, dt) {
  e.flash = Math.max(0, e.flash - dt); e.hpShow = Math.max(0, e.hpShow - dt); if (e.type === 'icespider') webSlow(dt);
  if ((e.boss ? PW_FALL[e.type] && !e.giant : id === 'ice') && e.y < GROUND - 0.5) {   // down to just over the ground: his own landing is still to come
    e.fall = Math.min(900, Math.max(e.fall || 0, 0) + GRAV * dt); e.y = Math.min(GROUND - 0.5, e.y + e.fall * dt); if (e.y >= GROUND - 0.5) { if (e.fall > 200) { dust(e.x, GROUND, 8, true); sfx('stomp', 0.5); } e.fall = 0; e.vx = 0; e.vy = 0; }
  } else if (id === 'storm' && e.state === 'walk') { e.anim += dt; e.vx = (Math.sign(e.x - G.hero.x) || 1) * 34; e.x = clamp(e.x + e.vx * dt, e.w / 2, WORLD_W - e.w / 2); }
}
/* painting: in the ice even his cape stands still, in the storm he twitches, and over him comes what the effect looks like */
function pwDraw(c, e, paint) {
  const F = e.pw, T0 = T, x0 = e.x; F.on = true; if (F.id === 'ice') T = F.at; else if (F.id === 'storm') e.x += Math.sin(T * 91) > 0 ? 1.5 : -1.5;
  try { paint(); } finally { T = T0; F.on = false; }
  if (!e.hidden && !e.phased && !(e.unseen > 0)) fxOver(c, e, F.id, clamp(1 - F.t / FX[F.id].time, 0, 1)); e.x = x0;
}
function pwArrow(c, p) { const a = p.a0 != null && p.stuck ? p.a0 : (p.a0 = Math.atan2(p.vy, p.vx)); fxArrow(c, p.fx, p.x, p.y, a); }
function pwFaint(c, h, paint) {   // he cannot be seen, only his player sees him a little: painted aside, then laid on thinly, without his light and sparks
  const B = pwFaint.b || (pwFaint.b = mkCanvas(200, 170)), x = B.getContext('2d'), n = LIGHTS.length, m = G.parts.length, u = h.unseen, ox = 100 - Math.round(h.x), oy = 140 - Math.round(h.y);
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 200, 170); x.setTransform(1, 0, 0, 1, ox, oy); h.unseen = 0; try { paint(x); } finally { h.unseen = u; LIGHTS.length = n; G.parts.length = Math.min(G.parts.length, m); }
  c.globalAlpha = 0.34 + Math.sin(T * 5) * 0.05; c.drawImage(B, -ox, -oy); c.globalAlpha = 1;
}
