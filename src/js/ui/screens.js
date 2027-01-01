/* ui/screens.js: defaults of the settings, showing a screen, changing the language */

/* ---------- settings, kept in the save: language, volumes, vibration and the touch controls ---------- */
if (save.lang !== 'en' && save.lang !== 'tr') save.lang = /^tr/i.test(navigator.language || '') ? 'tr' : 'en';
for (const k of ['musicVol', 'sfxVol']) save[k] = save[k] == null || isNaN(+save[k]) ? 1 : clamp(+save[k], 0, 1);
if (typeof save.vibrate !== 'boolean') save.vibrate = true;
save.ctrl = Object.assign({ joy: 1, btn: 1, alpha: 1, left: false }, save.ctrl);
function audioInit() { sfx('init'); sfx('setMusicVolume', save.musicVol); sfx('setSfxVolume', save.sfxVol); }

const $ = (id) => document.getElementById(id);
const media = (q) => !!(window.matchMedia && window.matchMedia(q).matches);
const isTouch = media('(pointer: coarse)') || (navigator.maxTouchPoints > 0 && !media('(any-pointer: fine)'));   // a PC with a touch screen still starts with keys and mouse
const SET = { open: false, from: 'menu', tab: 'sound' };
function showScreen(id) { document.querySelectorAll('[data-screen]').forEach((s) => { s.hidden = s.id !== id; }); SET.open = id === 'scr-settings'; }
function applyLang() {   // switching the language re-labels every screen at once
  document.documentElement.lang = save.lang;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = lang(el.dataset.t); });
  document.querySelectorAll('[data-ta]').forEach((el) => { el.setAttribute('aria-label', lang(el.dataset.ta)); });
  syncSettings();
  if (state === 'shop') buildShop(''); else if (state === 'armory') buildArmory(''); else if (state === 'trophies') buildTrophies(); else if (state === 'levels') mapAria(); else if (state === 'account') buildAccount(); else if (state === 'mode') buildMode();
  refreshMenu();
}
function refreshCoins() { for (const id of ['menu-coins', 'coin-total', 'shop-coins', 'arm-coins', 'troph-coins', 'mode-coins']) $(id).textContent = save.coins; }
