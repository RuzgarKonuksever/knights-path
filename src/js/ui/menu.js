/* ui/menu.js: the main menu and the question for a nickname */

/* ---------- the main menu and its pages (no clouds between menu pages, so every tap answers at once) ---------- */
function toMenu() { leaveFriends(); state = 'menu'; Input.reset(); refreshCoins(); refreshMenu(); showScreen('scr-menu'); bannerName(); if (online()) { Net.clubStart(); newsShow(true); popNext(); } }
/* the menu's small extras: your name, the arena's lock, the note about accounts, and a mark on Daily until today's challenge is won */
const arenaOpen = () => save.unlocked > 3, online = () => typeof Net !== 'undefined';
function refreshMenu() {
  bannerName(); MBAN.t = 0; const un = online() ? Net.unread() : 0; $('m-fr-n').hidden = !un; $('m-fr-n').textContent = un; $('m-news').hidden = !online() || !Net.news(); $('m-admin').hidden = !online() || Net.mine() !== 'admin'; $('m-arena').classList.toggle('locked', !arenaOpen());
  const go = Math.min(save.unlocked, LEVELS.length); $('m-next').textContent = lang('nextLand', { n: go, name: langName(LEVELS[go - 1].name) }); $('m-daily').classList.toggle('new', save.daily.last !== dayId()); $('m-note').hidden = !online() || !!Net.email;
}
let noteT = 0;
function menuNote(text) { const el = $('m-tip'); el.textContent = text; el.hidden = false; clearTimeout(noteT); noteT = setTimeout(() => { el.hidden = true; }, 2600); }
/* the first Play only asks for a nickname */
const NickQ = { then: null };
function closeNick() { $('nick-in').blur(); $('scr-nick').hidden = true; NickQ.then = null; }   // not now: the next Play asks again
function askNick(then) { NickQ.then = then || null; const f = $('nick-in'); f.value = save.nick; $('scr-nick').hidden = false; setTimeout(() => { try { f.focus(); } catch (e) { /* no keyboard */ } }, 60); }
const tidyNick = (s) => { s = String(s || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim(); return typeof cleanName === 'function' && s ? cleanName(s) : s; };
function nickDone() {
  const n = tidyNick($('nick-in').value); if (!n) { sfx('ui'); $('nick-in').focus(); return; }
  save.nick = n; persist(); sfx('love', 1); $('nick-in').blur(); $('scr-nick').hidden = true; refreshMenu(); if (state === 'account') buildAccount();
  const f = NickQ.then; NickQ.then = null; if (f) f();
}
const withNick = (fn) => { if (save.nick) fn(); else askNick(fn); };
