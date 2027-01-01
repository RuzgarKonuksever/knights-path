/* ui/input.js: keys, mouse and fingers (Input) */

/* =====================================================================
   UI — touch controls (with slide-to-aim bow), heart bars, timer
   plaque, typed parchment message scroll, boss banner
   ===================================================================== */
/* ---------- keys and mouse buttons (Settings > Keys changes them, kept in save.keys) ----------
   every action has two places; the arrow keys always work too, unless the player gave them another job */
const KEY_ACTS = ['left', 'right', 'jump', 'block', 'hit', 'swap', 'roll', 'potion', 'power', 'pause'];
const KEY_DEF = { left: ['KeyA', ''], right: ['KeyD', ''], jump: ['KeyW', 'Space'], block: ['KeyS', ''], hit: ['Mouse0', 'KeyJ'], swap: ['Mouse2', 'KeyQ'],
  roll: ['ShiftLeft', 'KeyL'], potion: ['KeyE', 'KeyH'], power: ['KeyF', 'KeyR'], pause: ['KeyP', ''] };
const KEY_FIX = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ArrowDown: 'block', Escape: 'pause' };
/* in the arena W A S D and the arrows always walk, whatever these keys are for in a fight: somebody who blocks with another key must still be able to go down */
const KEY_WALK = { KeyW: 'jump', KeyA: 'left', KeyS: 'block', KeyD: 'right', ArrowUp: 'jump', ArrowLeft: 'left', ArrowDown: 'block', ArrowRight: 'right' };
save.keys = Object.assign({}, save.keys);
for (const a of KEY_ACTS) { const k = save.keys[a]; if (!Array.isArray(k) || k.length !== 2 || k.some((v) => typeof v !== 'string')) save.keys[a] = KEY_DEF[a].map((c) => (KEY_ACTS.some((b) => b !== a && Array.isArray(save.keys[b]) && c && save.keys[b].includes(c)) ? '' : c)); }   // a new action never takes a key away that he has given another job
function keyAct(code) { if (!code) return null; if (state === 'arena' && KEY_WALK[code]) return KEY_WALK[code]; for (const a of KEY_ACTS) if (save.keys[a].includes(code)) return a; return KEY_FIX[code] || null; }
function keyName(code) {
  if (!code) return '';
  const m = /^Mouse(\d)$/.exec(code); if (m) return lang(['mouseL', 'mouseM', 'mouseR'][+m[1]] || 'mouseX', { n: +m[1] + 1 });
  const nm = { Space: 'keySpace', ShiftLeft: 'keyShift', ShiftRight: 'keyShiftR', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'AltGr', Enter: 'Enter', Tab: 'Tab',
    ArrowLeft: '\u2190', ArrowRight: '\u2192', ArrowUp: '\u2191', ArrowDown: '\u2193' }[code];
  return nm ? (/^key/.test(nm) ? lang(nm) : nm) : code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
}
const keyFor = (a) => keyName(save.keys[a][0] || save.keys[a][1]);   // the key to name in a hint

const ROLL_MS = 72, ROLL_MS2 = 118;      // a flick is quicker than this, pushing the stick to walk takes longer; two flicks the same way may be slower
const Input = (() => {
  const joy = { id: null, bx: 0, by: 0, dx: 0, dy: 0 }, hitB = { id: null, sx: 0, sy: 0, x: 0, y: 0 }, swapB = { id: null };
  /* a press is remembered (edge) until the game reads it, so a tap is never lost, however short it is and whatever the knight is doing */
  const dn = {}, edge = {}, mouse = { x: 0, y: 0, moved: 0 }; let relAim = null, hitAt = -1e9, rollEdge = 0, lastTouch = -1e9, aimMouse = false;
  /* sizes and sides come from Settings (save.ctrl): joy / btn scale the stick and the buttons, left: left-handed (stick on the right) */
  const CS = () => save.ctrl || {}, lefty = () => !!CS().left, kJ = () => clamp(CS().joy || 1, 0.5, 2), kB = () => clamp(CS().btn || 1, 0.5, 2);
  const JR0 = 50, HR0 = 38, SR0 = 25, jr = () => JR0 * kJ(), hr = () => HR0 * kB(), sr = () => SR0 * kB();
  const home = () => { const R = jr(); return { x: lefty() ? VW - safe.r - 30 - R : safe.l + 30 + R, y: H - 26 - R }; };
  const hitPos = () => { const R = hr(); return { x: lefty() ? safe.l + 28 + R : VW - safe.r - 28 - R, y: H - 26 - R }; };
  const swapPos = () => { const p = hitPos(), k = kB(), s = lefty() ? 1 : -1; return { x: p.x + s * 66 * k, y: p.y - 50 * k }; };
  const potPos = () => { const p = swapPos(), k = kB(), s = lefty() ? 1 : -1; return { x: p.x + s * 60 * k, y: p.y + 18 * k }; };   // healing potion flask
  const powPos = () => { const p = hitPos(), k = kB(), s = lefty() ? 1 : -1; return { x: p.x - s * 4 * k, y: Math.max(p.y - 84 * k, 52 + 24 * k) }; };   // the special effect, over the fight button
  const pausePos = () => ({ x: VW - safe.r - 22, y: 22 });
  const toV = (e) => { const r = cvs.getBoundingClientRect(); return { x: (e.clientX - r.left) / SCALE, y: (e.clientY - r.top) / SCALE }; };
  const capture = (e) => { try { cvs.setPointerCapture(e.pointerId); } catch (err) { /* not supported */ } };
  const live = () => (state === 'play' || state === 'arena') && !Trans.blocking;
  const held = (a) => { for (const k in dn) if (dn[k] === a) return true; return false; };

  /* ---------- fingers ---------- */
  function down(e) {
    if (e.pointerType === 'mouse') return;   // the mouse has its own handlers below
    lastTouch = performance.now(); if (!live()) return;
    e.preventDefault(); touchMode = true;
    const p = toV(e);
    if (state === 'arena') {   // walking around: the stick, and everything else is a tap on the place
      const hm = home(); if (joy.id === null && Math.hypot(p.x - hm.x, p.y - hm.y) < jr() * 1.7) grab(e, p); else arenaTap(p.x, p.y);
      return;
    }
    if (G && G.noHero) return;   // you only watch: there is nothing to press on the field
    const pp = pausePos(), sp = swapPos();
    if (Math.hypot(p.x - pp.x, p.y - pp.y) < 24) { pauseGame(); return; }
    if (Math.hypot(p.x - sp.x, p.y - sp.y) < sr() * 1.5) { swapB.id = e.pointerId; edge.swap = true; capture(e); return; }
    const pt = potPos(); if (!(G && G.noPotions) && Math.hypot(p.x - pt.x, p.y - pt.y) < sr() * 1.3) { edge.potion = true; return; } const pw = powPos(); if (pwShown() && Math.hypot(p.x - pw.x, p.y - pw.y) < sr() * 1.3) { edge.power = true; return; }   // then the fight side (right, or left when left-handed) or the stick
    if ((p.x > VW * 0.5) !== lefty()) { if (hitB.id === null) { hitB.id = e.pointerId; aimMouse = false; const c0 = hitPos(); hitB.cx = c0.x; hitB.cy = c0.y; hitB.sx = hitB.x = p.x; hitB.sy = hitB.y = p.y; edge.hit = true; hitAt = performance.now(); capture(e); } return; }
    if (joy.id === null) grab(e, p);
  }
  function grab(e, p) { const hm = home(); joy.id = e.pointerId; joy.bx = hm.x; joy.by = hm.y; joy.armed = false; capture(e); joyAt(p); }
  function move(e) {
    if (e.pointerType === 'mouse') return;
    if (e.pointerId === hitB.id) { e.preventDefault(); const p = toV(e); hitB.x = p.x; hitB.y = p.y; return; }
    if (e.pointerId !== joy.id) return;
    e.preventDefault(); joyAt(toV(e));
  }
  function joyAt(p) {   // fixed base at home: the knob follows the finger relative to it, clamped to the ring
    const R = jr(); let dx = (p.x - joy.bx) / R, dy = (p.y - joy.by) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
    joy.dx = dx; joy.dy = dy;
    /* dodge roll: a quick flick from near the center to past 0.8 (ROLL_MS), or two slower ones the same way. Just pushing the stick to walk is no flick, and right after a strike nothing rolls */
    const now = performance.now(), ad = Math.abs(dx), s = Math.sign(dx);
    if (ad < 0.3) { joy.ct = now; joy.armed = true; }
    else if (ad > 0.8 && joy.armed && Math.abs(dy) < 0.6) { joy.armed = false; const q = now - joy.ct; if (now - hitAt > 220 && (q < ROLL_MS || (q < ROLL_MS2 && now - (joy.lf || -1e9) < 380 && joy.ls === s))) rollEdge = s; joy.lf = q < ROLL_MS2 ? now : -1e9; joy.ls = s; }
  }
  function up(e) {
    if (e.pointerType === 'mouse') return;
    lastTouch = performance.now();
    if (e.pointerId === joy.id) { joy.id = null; joy.dx = joy.dy = 0; }
    if (e.pointerId === hitB.id) { if (e.type === 'pointerup') { const p = toV(e); hitB.x = p.x; hitB.y = p.y; } relAim = { dx: hitB.x - hitB.cx, dy: hitB.y - hitB.cy }; hitB.id = null; }
    if (e.pointerId === swapB.id) swapB.id = null;
  }

  /* ---------- keys and mouse buttons ---------- */
  function press(code, act) { if (!(code in dn)) { edge[act] = true; if (act === 'hit') aimMouse = code.startsWith('Mouse'); } dn[code] = act; }
  function mdown(e) {
    if (performance.now() - lastTouch < 900) return;   // the ghost click after a finger
    const p = toV(e); mouse.x = p.x; mouse.y = p.y; if (!live()) return;
    e.preventDefault(); touchMode = false; window.focus();
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    if (state === 'arena') { if (e.button === 0) arenaTap(p.x, p.y); return; }
    if (G && G.noHero) return;
    const pp = pausePos(); if (e.button === 0 && Math.hypot(p.x - pp.x, p.y - pp.y) < 24) { pauseGame(); return; }
    const code = 'Mouse' + e.button, a = keyAct(code); if (a === 'pause') pauseGame(); else if (a) press(code, a);
  }
  function mmove(e) {
    if (performance.now() - lastTouch < 900) return;
    const p = toV(e); mouse.moved += Math.hypot(p.x - mouse.x, p.y - mouse.y); mouse.x = p.x; mouse.y = p.y;
    if (mouse.moved > 12) { mouse.moved = 0; if (live()) touchMode = false; if (held('hit')) aimMouse = true; }   // aiming with the mouse while a key holds the string works too
  }
  const typing = (e) => { const t = e.target; return !!t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && t.type !== 'range')); };
  function key(e, v) {
    if (!v) { delete dn[e.code]; return; }
    if (typing(e) || e.ctrlKey || e.metaKey) return;
    const a = keyAct(e.code); if (!a) return;
    if (a === 'pause') { if (e.repeat) return; if (state === 'play') pauseGame(); else if (state === 'paused' && !SET.open) resumeGame(); return; }
    if (!live()) return;
    e.preventDefault(); touchMode = false; if (!e.repeat) press(e.code, a); else if (!(e.code in dn)) dn[e.code] = a;   // still held from before the clouds opened
  }
  function read() {
    let x = 0, y = 0; if (joy.id !== null) { x = joy.dx; y = joy.dy; }
    const kx = (held('right') || edge.right ? 1 : 0) - (held('left') || edge.left ? 1 : 0), ky = (held('block') ? 1 : 0) - (held('jump') ? 1 : 0);
    if (kx) x = kx; if (ky) y = ky;
    const kHit = held('hit');
    const aim = hitB.id !== null ? { dx: hitB.x - hitB.cx, dy: hitB.y - hitB.cy } : relAim;   // bow aim: from the fight button's center (taken at touch time; VW differs during the update)
    const r = { x, y, hit: !!edge.hit, hitHeld: hitB.id !== null || kHit, swap: !!edge.swap, aim, potion: !!edge.potion, power: !!edge.power, jump: !!edge.jump,
      roll: rollEdge || (edge.roll ? kx || 'face' : 0), kHeld: kHit && !aimMouse, kAim: kHit && !aimMouse && (kx || ky) ? { dx: kx * 40, dy: ky * 40 } : null, mAim: aimMouse && hitB.id === null && !relAim ? { x: mouse.x, y: mouse.y } : null };   // also after letting go: a quick second click may have to wait for the bow
    for (const k in edge) edge[k] = false; rollEdge = 0; relAim = null;
    return r;
  }
  function reset() { for (const k in dn) delete dn[k]; for (const k in edge) edge[k] = false; joy.id = hitB.id = swapB.id = null; joy.dx = joy.dy = 0; rollEdge = 0; relAim = null; }
  function bind() {
    cvs.addEventListener('pointerdown', down, { passive: false });
    cvs.addEventListener('pointermove', move, { passive: false });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cvs.addEventListener(ev, up);
    cvs.addEventListener('mousedown', mdown); window.addEventListener('mousemove', mmove); window.addEventListener('mouseup', (e) => { if (e.button > 2) e.preventDefault(); delete dn['Mouse' + e.button]; });   // (the side buttons must not leaf through the browser's pages)
    window.addEventListener('keydown', (e) => key(e, true)); window.addEventListener('keyup', (e) => key(e, false));
    window.addEventListener('blur', reset);
  }
  return { get JR() { return jr(); }, get HR() { return hr(); }, get SR() { return sr(); }, joy, hitB, mouse, home, hitPos, swapPos, potPos, powPos, pausePos, read, reset, bind, hitHeld: () => hitB.id !== null, swapHeld: () => swapB.id !== null };
})();
