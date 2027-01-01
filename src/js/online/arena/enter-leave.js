/* online/arena/enter-leave.js: coming in and going out */

/* ---------- coming in and going out ---------- */
function openArena() {
  if (save.unlocked <= 3) return false; arBind(); cloudTransition(arEnter, { quick: true }); return true;
}
/* where you come in: somewhere between the gate and the statue (from there both sign posts are in view), not behind it, so that not everybody stands on one spot */
function arStart() { for (let i = 0; i < 40; i++) { const x = rand(384, 616), y = rand(236, 318); if (Math.abs(x - 500) > 44 && !arIn(x, y) && !AR.bots.some((b) => Math.hypot(b.x - x, b.y - y) < 40)) return [x, y]; } return [440, 304]; }
function arEnter() {
  standsPrep();   // the place for the fights is painted bit by bit while people walk around here
  ArenaArt.build(); state = 'arena'; G = null; Input.reset(); Msg.clear(); showScreen('scr-arena'); sfx('setSong', 'sunset'); sfx('setBoss', false); sfx('ambience', 'village');
  if (!AR.me) { const s = arStart(); AR.me = arMan({ x: s[0], y: s[1] }); } const me = AR.me; me.n = arName(); me.l = packLook(save.look); me.k = save.career.kills; me.tag = null; me.blade = ''; me.dx = me.dy = 0; if (AR.back) { [me.x, me.y] = AR.back; me.view = 3; AR.back = null; } for (const q of arPeople()) q.say = null;
  AR.bestT = AR.duel ? performance.now() + 14000 : 0; if (AR.duel && AR.room) arStatue();
  AR.tops = {}; AR.duel = AR.eye = false; AR.vs = 0; AR.gate = true; AR.trade = !!TR; AR.call = AR.ask = AR.knock = null; arShut(); AR.chat = true; arChat(false); arPage(''); arBar(); arCam(1);
  if (AR.room) { AR.room.busy(false, save.career.kills); AR.sent = null; arCount(); } else { AR.net = 'off'; arJoin(); if (AR.net === 'off') arFillBots(); else setTimeout(() => { if (state === 'arena' && AR.net === 'wait') arFillBots(); }, typeof Net !== 'undefined' && Net.state === 'on' ? 1400 : 0); }
  clearInterval(AR.watch); AR.watch = setInterval(arWatch, 1000);
}
function closeArena() { if (Trans.blocking || AR.duel) return; cloudTransition(() => { arOut(); goMenu(); }, { quick: true }); }
function arOut() { clearInterval(AR.watch); rainEnd(); AR.shows = []; AR.prints = []; AR.kf = null; $('kf-ov').hidden = true; arChat(false); arShut(); arOutside(); AR.page = ''; $('ar-page').hidden = true; AR.duel = AR.eye = false; AR.vs = 0; AR.back = null; arLeave(); AR.bots = []; AR.me = null; }
function arWatch() {   // whoever goes on to somewhere else leaves the place properly; and a lost connection is tried again now and then
  if (state === 'arena' && AR.duel && !Trans.blocking && (AR.stay = (AR.stay || 0) + 1) > 14) { AR.duel = AR.eye = false; AR.vs = 0; arShut(); if (AR.room) AR.room.busy(false); }   // the duel never began: walk on
  if (state === 'arena') { arBest(); if (AR.net === 'off' && !document.hidden && (AR.again = (AR.again || 0) + 1) >= 45) { AR.again = 0; arJoin(); } return; }
  if (!Trans.blocking && (!AR.duel || ['title', 'menu', 'levels', 'shop', 'armory', 'trophies', 'account', 'mode', 'versus', 'story'].includes(state))) arOut();
  else if (AR.duel && (AR.beat = (AR.beat || 0) + 1) >= 25) { AR.beat = 0; arSendMe(0, true); }   // still here, only busy
}
function arHide() {   // the page is hidden: stop walking, and leave the others after a while
  clearTimeout(AR.hideT); if (!AR.me) return;
  if (!document.hidden) { if (state === 'arena' && !AR.room) arJoin(); return; }
  Input.reset(); AR.me.dx = AR.me.dy = 0; arSendMe(0, true); AR.hideT = setTimeout(() => { if (document.hidden) { arLeave(); arShut(); arCount(); } }, AR.duel && !AR.eye ? 60000 : 15000);
}
function arEsc() { if (AR.kf) kfShut(); else if (AR.chat) arChat(false); else if (AR.call && AR.call.trade && !$('tr-cloud').hidden) trNo(); else if (AR.page) { sfx('ui'); if (AR.inside && AR.inside.esc) AR.inside.esc(); else arPage(''); } else if (AR.card) { if (AR.card.kind === 'ask') arUnask(); else if (AR.card.kind === 'call') $('ar-card').querySelector('.btn.wood').click(); else if (AR.card.kind !== 'wait') arShut(); } else closeArena(); }
function arBind() {
  if (AR.bound) return; AR.bound = true;
  const tap = (id, fn) => $(id).addEventListener('click', (e) => { e.currentTarget.blur(); sfx('ui'); fn(e); });
  tap('ar-back', () => { if (performance.now() > AR.eat) closeArena(); }); tap('ar-b-chat', () => arChat(!AR.chat)); tap('ar-log', () => arChat(true)); tap('ar-b-tasks', () => arPage('tasks')); tap('ar-b-top', () => arPage('top')); tap('ar-pback', () => { AR.eat = performance.now() + 350; arPage(''); });
  tap('ar-tabs', (e) => { const b = e.target.closest('[data-tab]'); if (b) { AR.tab = b.dataset.tab; arPage('top'); } });
  arIcon($('ar-b-chat'), 'chat'); arIcon($('ar-b-tasks'), 'tasks'); arIcon($('ar-b-top'), 'top');
  $('kf-ok').addEventListener('click', kfShut);
  $('ar-form').addEventListener('submit', (e) => { e.preventDefault(); arSay(); });
  $('ar-in').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.code === 'Escape') arChat(false); }); $('ar-in').addEventListener('keyup', (e) => e.stopPropagation());   // the game's keys sleep while you write
  document.addEventListener('pointerdown', (e) => { if (state === 'arena' && AR.chat && !$('ar-write').contains(e.target) && !$('ar-b-chat').contains(e.target)) { AR.eat = performance.now() + 350; arChat(false); } }, true);
  window.addEventListener('keydown', (e) => { if (state !== 'arena' || Trans.blocking || e.repeat) return; if (e.code === 'Escape') arEsc(); else if (e.code === 'Enter' && !AR.page && !AR.card && document.activeElement === document.body) { e.preventDefault(); arChat(true); } });
  document.addEventListener('visibilitychange', arHide); window.addEventListener('pagehide', () => { if (AR.room) arLeave(); }); window.addEventListener('online', () => { if (state === 'arena' && AR.net === 'off') arJoin(); });
  window.addEventListener('offline', () => { if (state === 'arena' && AR.room) { arLeave(); arShut(); arFillBots(); arCount(); arList(); } });
}
/* test hook only: the arena without waiting for the screen */
if (window.KP_TEST) window.KPA = { AR, open: openArena, close: closeArena, enter: () => { arBind(); arEnter(); }, tap: arenaTap, chat: arChat, page: arPage, today: arToday, fights: arFights, gate: arGate, fight: arFight, plate: { ready: plateReady, take: plateTake, glow: plateGlow }, isIn: arIn, way: arWay, walk: arStep, push: arPush,
  step(sec) { const dt = 1 / 60; for (let t = 0; t < (sec || dt); t += dt) { T += dt; updateArena(dt); } c.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, 0, 0); c.globalAlpha = 1; renderArena(c, dt); } };
