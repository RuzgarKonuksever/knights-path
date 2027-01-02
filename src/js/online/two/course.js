/* online/two/course.js: Endless for two: how it begins, goes on and ends, falling and being lifted up */

/* =====================================================================
   ENDLESS FOR TWO — the waves of game/modes/endless.js with a friend.
     course.js   beginning, waves, lands, falling and lifting, the end
     foes.js     how both see the same foes
     invite.js   asking a friend, from the page of Endless
   The line is the one of a 1v1 (online/net/line.js). Each of the two plays the whole fight: his own knight, all foes, all arrows.
   One of them LEADS (W.lead, the one who has asked): on his side foes appear, decide and die, and he tells the other one. On the other
   side they move by the same code and are pulled to where he says. Whoever is hit decides that himself, on his own screen. When the
   leader is gone the other one leads from that moment, and nobody has to stop.
   G.two is W: { link, lead, host: I have asked, R: the friend's knight, map: number of a foe -> foe, ... }
   ===================================================================== */
const TEXT_TWO = {
  en: {
    twoBtn: 'For two', twoWho: 'Who shall come along?', twoNone: 'You have no friends here yet. Find a player under Friends first.', twoOff: 'None of your friends is here right now.', twoCall: 'Invite', twoWait: 'Waiting for {n}...', twoNo: '{n} does not want to right now.', twoBusy: '{n} is busy right now.', twoLate: '{n} did not answer.', twoNet: 'No connection. Try again later.',
    twoAsked: '{n} invites you to Endless for two. Will you come?', twoYes: 'Join', twoJoinFail: 'That did not work. Ask {n} to invite you again.', twoGone: '{n} has left. Go on alone!', twoQuit: 'Leave the fight?', twoOver: 'Together to wave {w}!', twoText: 'Wave {w}, together with {n}.', twoDown: 'You are down. {n} can lift you up.', twoLift: 'Stay with {n} to lift them up', twoUp: '{n} is up again!', twoStart: 'Waiting for {n}...'
  },
  tr: {
    twoBtn: '2 kişilik', twoWho: 'Kiminle oynayacaksın?', twoNone: 'Henüz arkadaşın yok. Önce Arkadaşlar bölümünden bir oyuncu ekle.', twoOff: 'Şu an hiçbir arkadaşın çevrimiçi değil.', twoCall: 'Davet et', twoWait: '{n} bekleniyor...', twoNo: '{n} şu an istemiyor.', twoBusy: '{n} şu an meşgul.', twoLate: '{n} cevap vermedi.', twoNet: 'Bağlantı yok. Sonra tekrar dene.',
    twoAsked: '{n} seni 2 kişilik Sonsuz\'a çağırıyor. Katılıyor musun?', twoYes: 'Katıl', twoJoinFail: 'Olmadı. {n} seni bir daha davet etsin.', twoGone: '{n} gitti. Tek başına devam!', twoQuit: 'Dövüşten çıkılsın mı?', twoOver: 'Birlikte dalga {w}!', twoText: '{n} ile birlikte {w}. dalga.', twoDown: 'Düştün. {n} seni kaldırabilir.', twoLift: 'Kaldırmak için {n} yanında dur', twoUp: '{n} ayağa kalktı!', twoStart: '{n} bekleniyor...'
  }
};
const TWO = { now: null }, TWO_LIFT = 1.8, TWO_UP = 40;      // seconds beside him until he is up, and the health he gets up with (two hearts)
const twoFoeCount = (n) => Math.min(22, Math.round((3 + n * 0.9) * 1.4)), twoBossHp = 1.6;      // for two there is more to do
function twoFoes(n) { let L = []; while (L.length < twoFoeCount(n)) L = L.concat(endFoes(n)); return L.slice(0, twoFoeCount(n)); }
const twoSend = (W, type, data) => { if (W && !W.gone && !W.done) try { W.link.send(type, data); } catch (e) { /* 'close' will come */ } };
const twoFriend = (W) => (W.gone ? null : W.R);

/* ---------- it begins ---------- */
function startTwo(o) {   // o: { link, lead: I have asked him, foe: { uid, n, l } }
  dlBind(); if (TWO.now) twoHang(TWO.now); const f = o.foe || {}, uid = String(f.uid || ''), look = unpackLook(online() ? Net.fair(f.l, uid) : f.l);
  const W = TWO.now = { link: o.link, lead: !!o.lead, host: !!o.lead, uid, n: dlName(f.n), look, kit: lookKit(look), club: online() ? Net.clubOf(uid) : '', R: null, map: new Map(), no: 0, arrN: 0, shots: new Set(),
    net: null, off: 0, late: 0, lag: 0, heard: T, flyT: 0, veilT: -9, hid: false, seen: 0, seenX: 0, atk: null, atkN: 0, pots: 0, there: -1, ready: -1, t0: 0, lift: 0, bothT: 0, downT: 0, gone: false, done: false, asking: false, phase: '', sentP: '' };
  twoWire(W); dlClear(() => { if (TWO.now === W) cloudTransition(() => { if (TWO.now === W) twoBegin(W); }, { quick: true }); });
}
function twoBegin(W) {
  newGame(modeLand(END_LANDS[0], endLevel(1)), { mode: 'endless', two: W, flow: twoFlow, finish: twoOver, quit: twoLeave, onPause: twoPause, hud: twoHud, focus: twoFocus, onDrink: () => { W.pots++; }, onVanish: () => twoSend(W, 'van', 1), wave: 0, landI: 0, best0: 1e9, coinV: 1, waveText: () => lang('waveN', { w: G.wave }) });
  const R = W.R = dlRival(W); R.mate = true; R.x = W.host ? 180 : 130; G.hero.x = W.host ? 130 : 180; W.t0 = T; W.ready = 0; twoSend(W, 'rdy', 0);
}
/* both stand on the land (the number of it): only then the next wave comes. Whoever is very slow is not waited for for ever */
const twoReady = (W) => W.gone || W.there >= G.landI || T - W.t0 > 12;
function twoFlow(dt) {
  const W = G.two; if (W.lead) { if (G.phase === 'intro' && !Trans.blocking && !twoReady(W)) { G.cut = false; return; } endlessFlow(dt); } else twoFollow(dt);
}
function twoFollow(dt) {      // the other side: what the leader says counts, here only time goes on
  if (G.phase === 'intro' && Trans.blocking) return; G.phaseT += dt; if (G.phase === 'intro' && G.phaseT > 0.3) G.cut = false;
  if (G.phase === 'victory' && !G.flags.paid) { G.flags.paid = true; waveDone(); supplies(); }
}
function twoWave(W, n, land) {      // the leader begins a wave
  if (W.lead) return; if (land !== G.landI) { W.next = [n, land]; return; } W.next = null; G.wave = n; G.waveIdx = 0; Object.assign(G.L, endLevel(n)); G.coinV = (1 + Math.floor(n / 20)) * endX(n); G.cut = false; G.queue = [];
  if (n % 5) { G.phase = 'wave'; G.phaseT = 0; sfx('horn'); } else setTimeout(() => { try { buildTheme(END_LANDS[((G && G.landI) || 0) % END_LANDS.length]); buildTheme(END_LANDS[(((G && G.landI) || 0) + 1) % END_LANDS.length]); } catch (e) { /* painted later */ } }, 4000);
}
function twoClear(W, n) { if (W.lead || n !== G.wave || G.phase === 'waveClear') return; for (const e of G.enemies) if (!e.boss && !e.gone) killEnemy(e, 1); G.phase = 'waveClear'; G.phaseT = 0; sfx('waveClear'); say('waveClear'); waveDone(); supplies(); }
function twoLand(W, i) {      // on to the next land, both behind their own clouds
  if (W.lead) return; if (!G.flags.paid) { G.flags.paid = true; waveDone(); } const go = () => { if (!(G && G.two === W)) return; if (Trans.active) { setTimeout(go, 100); return; } cloudTransition(() => { if (!(G && G.two === W)) return; G.landI = i; changeLand(END_LANDS[i % END_LANDS.length], endLevel(G.wave + 1)); twoLanded(W); bankCoins(); persist(); }, { quick: true }); }; go();
}
function twoLanded(W) { W.map.clear(); W.shots.clear(); W.t0 = T; W.ready = G.landI; twoSend(W, 'rdy', G.landI); if (G.hero.dead) twoRise(); if (W.next) twoWave(W, ...W.next); }

/* ---------- falling and being lifted up ---------- */
function twoFell() { const W = G.two; W.downT = T; W.lift = 0; if (twoFriend(W)) Msg.push(lang('twoDown', { n: W.n }), 'knight', SPEAKER_NAME.knight); }      // (the fall itself: heroDie)
function twoRise() {
  const h = G.hero; if (!h.dead) return; Object.assign(h, { dead: false, deadT: 0, downT: 0, dropW: null, hp: TWO_UP, inv: 1.6, hurtT: 0, flash: 0, atk: null, bow: null, roll: null, vx: 0, block: false }); G.said.struggle = false; potionFx(h);
}
function twoCare(W, dt) {      // who lifts whom, and is it over?
  const h = G.hero, R = twoFriend(W);
  if (R && R.dead && !h.dead && (R.downT || 0) > 0.9 && Math.abs(R.x - h.x) < 36 && Math.abs(R.y - h.y) < 40 && h.onGround && !h.atk && !h.bow && !h.roll) { W.lift += dt; if (W.lift >= TWO_LIFT) { W.lift = 0; twoSend(W, 'lift', 1); sfx('love', 2); } }
  else W.lift = Math.max(0, W.lift - dt * 2);
  const all = h.dead && (!R || R.dead); W.bothT = all ? W.bothT + dt : 0; if (all && (W.lead ? W.bothT > 1.6 : W.bothT > 5)) { twoSend(W, 'over', 1); twoOver(); }
}

/* ---------- somebody leaves, the end ---------- */
function twoGone(W) {      // his line is closed: whoever is left goes on alone, and leads
  if (W.gone || W.done) return; W.gone = true; if (!(G && G.two === W)) { if (TWO.now === W) { TWO.now = null; twoHang(W); } return; }
  const R = W.R; if (R) puff(R.x, R.y - 20, 8, '#d8d2c4', true); if (!W.lead) G.queue = G.phase === 'wave' ? endFoes(G.wave).slice(0, G.queue.length) : []; W.lead = true; W.lift = 0; for (const e of G.enemies) { e.for = W.host ? 0 : 1; e.net = null; e.mineT = 0; }
  Msg.push(lang('twoGone', { n: W.n }), 'knight', SPEAKER_NAME.knight);
}
function twoHang(W) { if (W.done) return; W.done = true; const L = W.link; setTimeout(() => { try { L.close(); } catch (e) { /* closed */ } }, 900); }      // the last words still get through
function twoPause() { const W = G.two; if (Trans.blocking || (document.hidden && !window.KP_TEST) || !$('rotate').hidden) return; sfx('ui'); twoAsk(!W.asking); }      // (two cannot stop the time)
function twoAsk(on) { const W = G && G.two; if (!W) return; W.asking = on; $('dl-askt').textContent = lang(on ? 'twoQuit' : 'dlYield'); showScreen(on ? 'scr-yield' : null); Input.reset(); }
function twoLeave() { const W = G && G.two; if (!W || W.done) return; twoOver(); }
function twoOver() {
  const W = G.two; if (state !== 'play' || W.over) return; W.over = true; $('dl-askt').textContent = lang('dlYield'); endPay(); const n = G.wave; twoHang(W); TWO.now = null; sfx('defeat');
  const back = () => { sfx('ui'); cloudTransition(() => { goMenu(); openMode('endless'); }, { quick: true }); };
  showResultPage({ title: lang('twoOver', { w: n }), lines: coinLine(paid(G.coins)), text: lang('twoText', { w: n, n: W.n }), main: [lang('back'), back], back: [lang('menu'), () => { sfx('ui'); cloudTransition(goMenu, { quick: true }); }] });
}

/* ---------- what is seen: his name over him, or at the edge where he is; how far the lifting is ---------- */
function twoFocus(h, fx) { const W = G.two, R = twoFriend(W); twoStep(W); return h.dead && R && !R.dead ? R.x : fx; }
function twoHud(c) {
  const W = G.two; G.hud = null; try { drawHUD(c); } finally { G.hud = twoHud; } const R = twoFriend(W); if (G.phase === 'intro' && !W.gone && !twoReady(W)) outlined(c, lang('twoStart', { n: W.n }), VW / 2, 120, '#f6eed8', 'center', 16); if (!R || Trans.blocking) return;
  const x0 = (R.x - G.camX) * ZOOM, y0 = (R.y - 58 - VIEW_Y0) * ZOOM, x = clamp(x0, safe.l + 40, VW - safe.r - 40), y = clamp(y0, 84, 250), out = Math.abs(x - x0) > 1, w = 34;
  if (R.dead) { const near = W.lift > 0, k = W.lift / TWO_LIFT; outlined(c, near ? W.n : lang('twoLift', { n: W.n }), clamp(x, safe.l + 130, VW - safe.r - 130), y - 6, '#f2c35a', 'center', 13); if (near) { c.fillStyle = 'rgba(18,12,8,.85)'; c.fillRect(x - w, y, w * 2, 7); c.fillStyle = '#9ad45a'; c.fillRect(x - w + 1, y + 1, (w * 2 - 2) * k, 5); } }
  else { outlined(c, W.n, x, y, W.club || '#bfe0a0', 'center', 12); for (let i = 0; i < 5; i++) drawHeart(c, x - 27 + i * 11, y + 4, 'hero', 9, clamp((R.hp - i * HEART_HP) / HEART_HP, 0, 1)); }
  if (out) { const s = x0 > x ? 1 : -1; c.fillStyle = '#f2c35a'; c.beginPath(); c.moveTo(x + s * 36, y + 3); c.lineTo(x + s * 29, y - 3); c.lineTo(x + s * 29, y + 9); c.closePath(); c.fill(); }
}
