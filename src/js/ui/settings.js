/* ui/settings.js: tabs, and the settings: sound, touch controls, keys, language */

/* ---------- helpers of the pages with tabs; the shop, the chest and the inventory themselves are in ui/shop/ ---------- */
function tabsHTML(list, cur) { return list.map(([id, key]) => '<button type="button" class="tab" role="tab" data-tab="' + id + '" aria-selected="' + (id === cur) + '">' + lang(key) + '</button>').join(''); }
function setNote(el, note, goKind) {   // a note line, with a button to the inventory after a purchase
  if (note == null) return; el.textContent = note; el.classList.remove('off'); clearTimeout(el.offT); if (note) el.offT = setTimeout(() => el.classList.add('off'), goKind ? 8000 : 5500);      // (in the shop it lies over the shelves, so it goes away again)
  if (goKind) { const b = document.createElement('button'); b.type = 'button'; b.className = 'ibtn'; b.dataset.go = goKind; b.textContent = lang('toArmory'); el.append(' ', b); }
}

/* ---------- settings: sound, controls and language (from the main menu or the pause menu) ---------- */
function setRange(id, pct) { const el = $(id); el.value = pct; el.style.setProperty('--p', ((pct - el.min) / (el.max - el.min)) * 100 + '%'); $('o' + id.slice(1)).textContent = pct + '%'; }
function setSwitch(id, on) { const b = $(id); b.setAttribute('aria-pressed', String(on)); b.textContent = lang(on ? 'on' : 'off'); }
function syncSettings() {
  setRange('s-music', save.music ? Math.round(save.musicVol * 100) : 0); setRange('s-sfx', save.sfx ? Math.round(save.sfxVol * 100) : 0);
  setRange('s-joy', Math.round(save.ctrl.joy * 100)); setRange('s-btn', Math.round(save.ctrl.btn * 100)); setRange('s-alpha', Math.round(save.ctrl.alpha * 100));
  setSwitch('s-vib', save.vibrate); setSwitch('s-left', !!save.ctrl.left);
  document.querySelectorAll('#set-tabs .tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === SET.tab)));
  document.querySelectorAll('.set-page').forEach((p) => { p.hidden = p.dataset.page !== SET.tab; });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === save.lang)));
  buildKeys();
}
/* ---------- the keys: every action has two places; click one, then press the new key or mouse button (Esc leaves it as it is) ---------- */
const KeyCap = { act: null, slot: 0, eat: 0 };
function buildKeys() {
  const box = $('key-list'); if (!box) return;
  box.innerHTML = KEY_ACTS.map((a) => '<div class="krow"><span>' + lang('k_' + a) + '</span>' + [0, 1].map((i) => { const wait = KeyCap.act === a && KeyCap.slot === i, nm = keyName(save.keys[a][i]); return '<button type="button" class="kbtn' + (wait ? ' wait' : '') + '" data-key="' + a + ':' + i + '">' + (wait ? '...' : nm || '&ndash;') + '</button>'; }).join('') + '</div>').join('');
  $('key-note').textContent = lang(KeyCap.act ? 'keysPress' : 'keysHow') + (KeyCap.act ? '' : ' ' + lang('keysArrows'));
}
function setKey(code) {   // a key does one thing only: it leaves its old place
  for (const a of KEY_ACTS) save.keys[a] = save.keys[a].map((k) => (k === code ? '' : k));
  save.keys[KeyCap.act][KeyCap.slot] = code;
  for (const a of KEY_ACTS) if (!save.keys[a][0] && !save.keys[a][1]) save.keys[a][0] = KEY_DEF[a].find((k) => k && !KEY_ACTS.some((b) => save.keys[b].includes(k))) || '';   // no action is left without a key if its usual one is free
  persist(); sfx('ui');
}
function bindKeys() {
  $('key-list').addEventListener('click', (e) => { const b = e.target.closest('[data-key]'); if (!b) return; const p = b.dataset.key.split(':'); KeyCap.act = p[0]; KeyCap.slot = +p[1]; sfx('ui'); buildKeys(); });
  $('key-reset').addEventListener('click', () => { KeyCap.act = null; for (const a of KEY_ACTS) save.keys[a] = KEY_DEF[a].slice(); persist(); sfx('ui'); buildKeys(); });
  const take = (e, code) => { if (!KeyCap.act) return; e.preventDefault(); e.stopImmediatePropagation(); if (!code || /^(Control|Meta|OS|AltRight)/.test(code)) return;   // the browser needs those itself
    if (code !== 'Escape') setKey(code); KeyCap.act = null; if (code.startsWith('Mouse')) KeyCap.eat = performance.now() + 400; buildKeys(); };
  window.addEventListener('keydown', (e) => { if (!SET.open) KeyCap.act = null; take(e, e.code); }, true);
  window.addEventListener('mousedown', (e) => { if (!SET.open) KeyCap.act = null; const o = KeyCap.act && e.target.closest('button, input');
    if (o && !o.classList.contains('wait')) { KeyCap.act = null; return; } if (KeyCap.act) take(e, 'Mouse' + e.button); }, true);   // a click on something else: he changed his mind
  window.addEventListener('click', (e) => { if (performance.now() < KeyCap.eat && SET.open) { KeyCap.eat = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);   // the click that set a button is not a click on the page
}

let sfxPing = 0;
function onSlider(id, v) {
  audioInit();
  if (id === 's-music') { const on = v > 0; if (on) save.musicVol = v / 100; if (on !== save.music && !sfx('setMusic', on)) save.music = on; sfx('setMusicVolume', save.musicVol); }
  else if (id === 's-sfx') {
    const on = v > 0; if (on) save.sfxVol = v / 100; if (on !== save.sfx && !sfx('setSfx', on)) save.sfx = on; sfx('setSfxVolume', save.sfxVol);
    const now = performance.now(); if (now - sfxPing > 150) { sfxPing = now; sfx('ui'); }   // hear the new loudness
  } else save.ctrl[{ 's-joy': 'joy', 's-btn': 'btn', 's-alpha': 'alpha' }[id]] = v / 100;
  persist(); setRange(id, v);
}
function setLang(l) { if (!TEXT[l] || l === save.lang) return; save.lang = l; persist(); sfx('ui'); applyLang(); }
function openSettings(from) { sfx('ui'); $('set-keys').hidden = isTouch && touchMode; $('set-touch').hidden = !(navigator.maxTouchPoints > 0);   // a phone sees its buttons, a PC its keys
  if ((SET.tab === 'keys' && $('set-keys').hidden) || (SET.tab === 'controls' && $('set-touch').hidden)) SET.tab = 'sound';
  SET.from = from === 'pause' ? 'pause' : 'menu'; if (SET.from === 'menu') state = 'settings'; $('scr-settings').classList.toggle('dim', SET.from === 'pause'); syncSettings(); showScreen('scr-settings'); }
function closeSettings() { KeyCap.act = null; if (SET.from === 'pause' && state === 'paused') { sfx('ui'); showScreen('scr-pause'); } else backToMenu(); }
/* the controls page shows the touch controls as they will look in battle */
const CTRL_HERO = { weapon: 'sword', arrows: 12, bow: null, dead: false, hp: 100, maxHp: 100 };
function drawCtrlPreview() {
  const cv = $('ctrl-view'), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  const pw = Math.round(w * DPR), ph = Math.round(h * DPR); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const g = cv.getContext('2d'), k = Math.min(pw / VW, ph / H);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#1b1f1c'; g.fillRect(0, 0, pw, ph);
  g.setTransform(k, 0, 0, k, (pw - VW * k) / 2, (ph - H * k) / 2);
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#46525c'); sky.addColorStop(0.72, '#7d7c70'); sky.addColorStop(0.72, '#4e4032'); sky.addColorStop(1, '#362b21');
  g.fillStyle = sky; g.fillRect(0, 0, VW, H);
  drawTouchControls(g, CTRL_HERO);
}
