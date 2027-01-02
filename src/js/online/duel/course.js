/* online/duel/course.js: the course of a 1v1: the two meet, the cats argue, fight, over */

/* ---------- the two meet ---------- */
/* o: { link, foe: { uid, n, l }, bot: null | { lvl: 1..3 }, from: 'arena' | 'code' } */
function startDuel(o) {
  dlBind(); if (DL.now) dlHang(DL.now); const link = o.link || null, p = (link && link.peer) || {}, f = o.foe || p, look = unpackLook(link && online() ? Net.fair(f.l || p.l, String(f.uid || p.uid || '')) : f.l || p.l);
  const D = DL.now = { link, from: o.from === 'arena' ? 'arena' : 'code', lvl: link ? 0 : clamp((o.bot && o.bot.lvl) | 0 || 2, 1, 3), left: !link || link.role !== 'g', uid: String(f.uid || p.uid || ''), n: dlName(f.n || p.n), look, kit: lookKit(look), club: link && online() ? Net.clubOf(String(f.uid || p.uid || '')) : '',
    land: '', met: false, tries: 0, told: false, ready: false, skip: false, skip2: false, fightT: 0, dropT: 9, dropN: 0, drops: new Map(), over: null, done: false, fell: false, asking: false, zoom: 0, tip: !save.bowTip, tipT: 0,
    atk: null, atkN: 0, hitN: 0, arrN: 0, hits: new Map(), parried: new Set(), show: null, news: [], newsN: 0, air: [], airN: 0, sawMe: null, sawHim: null, eyes: 0, eyesMe: 0, eyesHim: 0, eyeT: -9, sits: [], up: false, seat: new Map(), seatWas: new Map(), seatFree: [], seatV: -1, seatT: 0, seatOk: 0, sitMe: [], sitHim: [], sitNew: false, sitT: 0, seen: 0, pots: 0, potOk: false, fxOk: false, fxHis: { sword: 0, bow: 0 }, fxFrom: { sword: -99, bow: -99 }, veilT: -9, hid: false, seenX: 0, net: null, off: 0, late: 0, lag: 0, heard: T, beat: Date.now(), flyT: 0, mind: null, R: null, cats: null };
  if (D.from === 'arena' && typeof Net !== 'undefined' && Net.show) D.show = Net.show(link);   // from now on the people in the arena may ask to watch
  const place = dlStands() ? 'stands' : pick(DL_LANDS); if (link) { dlWire(D); if (D.left) D.land = place; dlHello(D); } else { D.land = place; D.mind = dlMind(D.lvl); dlRide(D); }
}
function dlHello(D) {   // both say hello until they hear each other, so nobody rides into an empty field
  if (DL.now !== D || D.met) return; const code = D.from === 'code'; if (++D.tries > (code ? 170 : 24)) { dlFail(D); return; }
  if (!document.hidden) dlSend(D, 'hi', { land: D.land, pot: 1, fx: 1 }); setTimeout(() => dlHello(D), 350);   // (his page is in the background, he is just sending the code to his friend: the friend waits, up to a minute)
  if (code && D.tries === 14 && state === 'versus') dlSay(D.left ? 'l' : 'r', 'dlBack');
}
function dlRide(D) { dlClear(() => { if (DL.now === D) cloudTransition(() => { if (DL.now === D) dlField(D); }, { quick: true }); }); }
function dlHang(D) { D.done = true; if (D.from === 'arena') arEnded(); if (D.show) { D.show.stop(); D.show = null; } const L = D.link; if (L) setTimeout(() => { try { L.close(); } catch (e) { /* closed */ } }, 1200); }   // the last words still get through
function dlFail(D) {   // they never met: back to where he came from
  if (DL.now !== D) return; DL.now = null; dlHang(D);
  if (D.from === 'arena') dlClear(() => { if (state !== 'arena') return; openArena(); setTimeout(() => dlClear(() => { if (state === 'arena' && typeof arNote === 'function') arNote(lang('dlNoLine')); }), 500); });
  else if (state === 'versus') { DL.host = DL.join = null; dlBuild(); dlSay('l', ''); dlSay(D.left ? 'l' : 'r', 'dlNoLine', true); }
}
function dlField(D) {   // behind the clouds: the land, the two knights and their cats
  newGame(dlScene(D.land), { mode: 'duel', duel: D, flow: dlFlow, focus: dlFocus, hud: dlHud, onPause: dlPause, finish: dlGiveUp, quit: dlGiveUp, noCoins: true, noPotions: !!D.link && !D.potOk, onDrink: dlDrink, noFx: !!D.link && !D.fxOk, onVanish: () => dlSend(D, 'van', 1), noTimer: true, waveIdx: 0 });   // (potions and special effects: only when the other one's game knows them too)
  const h = G.hero, R = D.R = dlRival(D), vw = VW / ZOOM, mine = { fur: catFur(save.look.kitty), gear: save.look.kitty }, his = { fur: D.link ? catFur(D.look.kitty) : dlFur(D.n), gear: D.look.kitty }; h.x = WORLD_W / 2 + (D.left ? -DL_GAP : DL_GAP); h.face = D.left ? 1 : -1; R.x = WORLD_W - h.x; R.face = -h.face;
  G.camX = G.lastCam = (WORLD_W - vw) / 2; G.said.struggle = true; G.said.noArrows = 1e9; D.cats = dlCats(D.left ? [mine, his] : [his, mine]); G.enemies.push(R, D.cats);
  D.heard = T; D.beat = Date.now(); delete ICONS['pt-rival']; if (D.land === 'stands') dlBench(D); if (D.show) D.show.on(() => dlFirst(D), () => dlNow(D));
}

/* ---------- the course of a duel: intro (both arrive), cats, fight, over ---------- */
function dlFlow(dt) {
  const D = G.duel, h = G.hero, p = G.phase, quiet = T - D.heard; G.phaseT += dt;
  if (h.dead && !D.fell) { dlFell(D); return; }
  if (p === 'intro') {
    if (Trans.blocking) return;
    if (!D.told) { D.told = true; D.heard = T; dlSend(D, 'rdy', 1); if (D.link && online() && Net.fight) Net.fight(D.uid, 'on'); }      // (without this his win would not count on the leaderboard)
    if (!D.link || D.ready) { G.phase = 'cats'; G.phaseT = 0; } else if (quiet > DL_QUIET + 2) dlLeft(D);
  } else if (p === 'cats') {
    if (D.cats.t >= DL_CATS || (D.skip && (!D.link || D.skip2))) { D.cats.t = Math.max(D.cats.t, DL_BOLT); G.phase = 'fight'; G.phaseT = 0; G.cut = false; Input.reset(); sfx('horn'); sfx('setBoss', true); }
  } else if (p === 'fight') { D.fightT += dt; if (D.left) dlSupply(D, dt); }
  else if (p === 'over') { if (T - D.over.at > (D.over.why === 'ko' ? 2.5 : 1.4)) dlResult(D); return; }
  if (D.link && p !== 'intro' && quiet > DL_QUIET) { dlSend(D, 'bye', 1); dlLeft(D); }   // he is there no more
}
function dlSkip() { const D = G && G.duel; if (state !== 'play' || !D || G.phase !== 'cats' || D.skip || G.phaseT < 0.3) return; D.skip = true; dlSend(D, 'skip', 1); }
/* the end of every step: tell the other side what is new, and show both knights */
function dlFocus(h) {
  const D = G.duel, R = D.R;
  if (dlSlept(D)) return h.x;
  if (h.atk && h.atk !== D.atk) { D.atk = h.atk; D.atkN++; dlSend(D, 'a', [D.atkN, h.atk.st, h.face]); }
  for (const p of G.projs) if (p.kind === 'harrow' && !p.id && !p.spent) dlTell(D, p);
  for (const [i, p] of D.drops) if (p.gone) { D.drops.delete(i); dlSend(D, 'took', i); }
  if (D.show) dlTrack(D);
  if (D.link && !D.done) { D.beat = Date.now(); try { D.link.state(dlPack(D, h)); } catch (e) { /* 'close' will come */ } }
  /* the parchment stays away (he sees his arrows below his hearts), only the very first bow hint may speak */
  if (D.tip && save.bowTip) { D.tip = false; D.tipT = T + 9; } if (T > D.tipT && (Msg.cur || Msg.q.length)) Msg.clear();
  if (G.phase === 'intro' || G.phase === 'cats') return WORLD_W / 2;
  return dlMid(h, R.unseen > 0 ? { x: D.seenX } : R);   // (the camera must not give away where he is)
}
function dlMid(h, R) { const room = VW / 2 - 62; return h.x + clamp((R.x - h.x) / 2, -room, room); }   // both in the picture, and h in any case
function dlPause() {   // a duel goes on: only a small question whether he gives up. Against the computer the fight waits meanwhile
  const D = G.duel, away = (document.hidden && !window.KP_TEST) || !$('rotate').hidden; if (D.over || Trans.blocking) return;
  if (away) { if (!D.link && !D.asking) dlAsk(true); return; }
  sfx('ui'); dlAsk(!D.asking);
}
function dlAsk(on) { if (G && G.two) { twoAsk(on); return; } const D = G && G.duel; if (!D || D.over) return; D.asking = on; showScreen(on ? 'scr-yield' : null); if (!D.link) { G.hitstop = on ? 1e9 : 0; Input.reset(); } }
function dlGiveUp() { if (G && G.two) { twoLeave(); return; } const D = G && G.duel; if (!D || D.over) return; dlSend(D, 'quit', 1); dlOver(D, 'lose', 'gave'); D.over.at = T - 9; }
