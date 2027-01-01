/* frame-helpers.js: keys, mouse, fingers, a clean fight for trying things out (lab) and a simple player for long tests (play), for frame.html */
/* everything works on the game inside the frame f */
const D = () => f.contentDocument, WW = () => f.contentWindow, CV = () => D().querySelector('canvas');
function K(code, down) { WW().dispatchEvent(new (WW().KeyboardEvent)(down === false ? 'keyup' : 'keydown', { code, key: code, bubbles: true, cancelable: true })); }
function tap(code) { K(code); K(code, false); }
function M(type, x, y, button) { const e = new (WW().MouseEvent)(type, { clientX: x, clientY: y, button: button || 0, buttons: type === 'mousedown' ? 1 << (button || 0) : 0, bubbles: true, cancelable: true, view: WW() }); (type === 'mouseup' ? WW() : CV()).dispatchEvent(e); }
function click(x, y, b) { M('mousedown', x, y, b); M('mouseup', x, y, b); }
function P(type, id, x, y) { const e = new (WW().PointerEvent)(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: id === 1 }); CV().dispatchEvent(e); }
/* a clean fight: land i, no foes, the hero in the middle */
function lab(i, o) { KP.setLang('en'); KP.save.nick = 'Test'; KP.startLevel(i || 0); KP.tick(0.1); const G = KP.G; G.cat = null; G.pet = null; G.catScene = null; G.cut = false; G.phase = 'lab'; G.enemies.length = 0; G.queue.length = 0; const he = G.hero; he.x = 480; he.petting = false; he.vx = 0; Object.assign(he, o || {}); KP.tick(1.2); return G; }
const hr = () => KP.G.hero;
/* a simple player for long tests: walks to the nearest foe and hits; god: never dies. Returns a log of phases */
function play(sec, o) {
  o = o || {}; const log = []; let last = '', t = 0; const dt = 1 / 30;
  while (t < sec) {
    const G = KP.G; if (!G || KP.state !== 'play') { log.push(t.toFixed(1) + ':' + KP.state); break; }
    const he = G.hero; if (o.god) { he.hp = he.maxHp; he.arrows = Math.max(he.arrows, 5); }
    const key = G.phase + (G.wave != null ? '#' + G.wave : G.step != null ? '#' + G.step : '#' + G.waveIdx); if (key !== last) { log.push(t.toFixed(1) + ':' + key + '(' + G.enemies.map((e) => e.type).join(',') + ')$' + G.coins); last = key; }
    if (o.kill) for (const e of G.enemies) if (!e.hidden && !e.invuln && !e.gone && e.state !== 'dying') KP.damageEnemy(e, o.kill, 1, 'sword', e.x, e.y - 10, {});
    else { }
    KP.tick(dt); t += dt; if (o.stop && o.stop()) break;
  }
  return log;
}
