/* core/save.js: what this device remembers (save), coins, the day and the week */

/* ---------- save data (per device) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('knightspath_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('knightspath_' + k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
};
const save = Object.assign({ unlocked: 1, stars: [], coins: 0, music: true, sfx: true, tutorial: false, potions: 0, owned: [], extra: {}, prize: '', chests: 0, introSeen: false, trophies: [], bestCombo: [],
  nick: '', earned: 0, endless: { wave: 0, coins: 0 } }, store.get('save', {}));
/* things that are no longer sold: whoever has one gets its price back, exactly once: a mark among the presents (save.gifts) remembers it, because the account's save
   and older pages keep things this version does not know. read() in online/net/account-save.js does the same for the account */
const GONE = { 'armor:holy': 450, 'armor:bronze': 100 }, goneMark = (k) => 'r_' + k.split(':')[1];
function payGone(o) {   // o: { owned, extra, gifts } of any save -> [coins to give back, new marks]
  const has = Array.isArray(o.owned) ? o.owned : [], got = Array.isArray(o.gifts) ? o.gifts : [], L = Object.keys(GONE).filter((k) => has.includes(k) && !got.includes(goneMark(k)));
  return [L.reduce((n, k) => n + GONE[k] * (1 + Math.min(99, Math.max(0, Math.floor(+(o.extra || {})[k]) || 0))), 0), L.map(goneMark)];
}
{
  const [back, marks] = payGone(save); save.coins += back; if (marks.length) save.gifts = (save.gifts || []).concat(marks);
  for (const k in GONE) { const [kind, id] = k.split(':'); if (Array.isArray(save.owned)) save.owned = save.owned.filter((q) => q !== k); if (save.extra) delete save.extra[k]; if (save.prize === k) { save.coins += GONE[k]; save.prize = ''; } if (save.look && save.look[kind] === id) save.look[kind] = SHOP[kind][0].id; }
}
save.tally = Object.assign({ kills: 0, wolves: 0, bandits: 0, arrows: 0, blocks: 0, bosses: 0 }, save.tally);
save.career = Object.assign({ kills: 0, wins: 0, streak: 0, best: 0, week: 0, weekKills: 0, combo: 0 }, save.career);   // the arena: players beaten, duels won, winning streak now / best, players beaten this week, best combo
save.daily = Object.assign({ last: 0, streak: 0 }, save.daily);          // the daily challenge: the last day it was won, days in a row
save.day = Object.assign({ d: 0, c: {}, got: [] }, save.day);            // today's counters for the arena tasks, and the tasks already paid out
save.look = Object.assign({ armor: 'steel', cape: 'crimson', kitty: 'none', sword: 'iron', bow: 'b1', banner: 'plain' }, save.look);
if (!Array.isArray(save.owned)) save.owned = [];
if (!Array.isArray(save.trophies)) save.trophies = [];
/* older saves knew three lands: grow the per-land lists to ten, and a land with stars opens the next one */
for (const k of ['stars', 'bestCombo']) { const a = Array.isArray(save[k]) ? save[k] : []; for (let i = 0; i < LEVELS.length; i++) a[i] = +a[i] || 0; a.length = LEVELS.length; save[k] = a; }
save.unlocked = clamp((save.unlocked | 0) || 1, 1, LEVELS.length);
save.stars.forEach((s, i) => { if (s > 0) save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, i + 2)); });
const heroSword = () => lookItem('sword', save.look.sword);   // the equipped sword (Iron unless another is bought and equipped)
const heroBow = () => lookItem('bow', save.look.bow);
/* coins ever earned (the leaderboard's money): older saves count what is in the purse plus what was spent on gear */
if (!save.earned) save.earned = save.coins + save.owned.reduce((n, o) => { const p = String(o).split(':'), it = SHOP[p[0]] && SHOP[p[0]].find && SHOP[p[0]].find((q) => q.id === p[1]); return n + (it ? ({ gold: 150, blue: 300, diamond: 600 })[p[1]] || it.price * 2 : 0); }, 0);   // (at the prices of that time)
let onPersist = null;      // the online part listens here to copy the save to the account
function persist() { if (onPersist) { try { onPersist(); } catch (e) { console.error(e); } } store.set('save', save); }   // (in this order: the online part first looks at what another window has written there)
/* coins he has earned. double: while the owner has switched it on; VIP gets a fifth more (what is less than a whole coin waits for the next time) */
let coinRest = 0; const coinTimes = () => (typeof Net === 'undefined' ? 1 : (Net.goldOn() ? 2 : 1) * (Net.isVip() ? 1.2 : 1));
function addCoins(n) { const v = n * coinTimes() + coinRest, k = Math.floor(v + 1e-6); coinRest = Math.max(0, v - k); save.coins += k; save.earned += k; return k; }
/* the best hit combo of all fights (per land it is in save.bestCombo) */
const bestCombo = () => Math.max(save.career.combo || 0, ...save.bestCombo);
function noteCombo() { if (G && G.cmb && G.cmb.best > bestCombo()) save.career.combo = G.cmb.best; }
/* a new day begins at 19:00 in Turkey = 16:00 UTC, for everyone at the same moment (gifts, tasks, daily challenge); weeks start on Monday, 0:00 UTC.
   clockAhead: how far the server's clock is ahead of this device (online/net/account-save.js knows it), so turning the clock brings no new gifts */
let clockAhead = 0; const DAY_AT = 16 * 36e5, dayId = (t) => Math.floor(((t || Date.now() + clockAhead) - DAY_AT) / 864e5) + 1, dayEnds = () => dayId() * 864e5 + DAY_AT - clockAhead, weekId = (t) => Math.floor((Math.floor((t || Date.now()) / 864e5) + 3) / 7);
/* what the player did today, for the arena tasks: dayCount('duels') adds one */
function dayCount(key, n) { const D = save.day, d = dayId(); if (D.d !== d) { D.d = d; D.c = {}; D.got = []; } D.c[key] = (D.c[key] || 0) + (n == null ? 1 : n); return D.c[key]; }
function buzz(ms) { try { if (save.vibrate !== false && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(ms); } catch (e) { /* not supported */ } }
