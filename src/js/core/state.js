/* core/state.js: what the whole game shares while it runs: canvas, screen size, state, the running fight G */

/* ---------- shared runtime state ---------- */
let cvs = null, c = null, fxCv = null, fc = null;
let VW = 640, SCALE = 1, DPR = 1;
const safe = { l: 0, r: 0, t: 0, b: 0 };
let state = 'title';          // title | menu | levels | shop ... | play | paused | result | versus | account | arena
let G = null;                 // the running level
let T = 0;                    // global clock (seconds)
let touchMode = false;
const deathCount = LEVELS.map(() => 0);
let checkpoint = null;        // last wave / boss start of the running level: { li, wave, boss, coins, time, arrows } (not saved)
