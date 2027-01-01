/* online/arena/golden-plate.js: the golden plate on the statue: five coins every three hours */

/* ---------- the golden plate on the statue: 5 coins, once every 3 hours. save.plate: when they were taken last, in the server's time (read() and merge() in online/net/ know the field too) ---------- */
function plateReady() { const t = Date.now() + clockAhead; if (save.plate > t + 60000) { save.plate = t - (t % 108e5); persist(); } return t - (save.plate || 0) >= 108e5; }   // (a time that lies ahead comes from a wrong clock)
function plateTake() { if (!plateReady()) return; save.plate = Date.now() + clockAhead; save.coins += 5; persist(); refreshCoins(); AR.lit = AR.t; sfx('coin'); }   // (like the prizes of the chest they are not 'earned')
function plateGlow() { const t = AR.t - AR.lit; return t < 0.15 ? 0.25 + t * 5 : t < 1.15 ? 1 : t < 1.6 ? (1.6 - t) / 0.45 : plateReady() ? 0.25 : 0; }   // for ArenaArt.setPlate: 0.25 shimmers, 1 is the full light
/* the page behind such a door lies over the square like the tasks: you stay in the arena, and the others see you standing there. el: the page, esc: what Escape does (without it: leave).
   arOutside() closes it again, back to the square */
function arInside(id, el, esc) {
  arPage(''); arShut(); arChat(false); Input.reset(); const box = $('scr-arena'); if (el.parentNode !== box) box.append(el); AR.page = id; AR.inside = { el, esc }; AR.knock = null; el.hidden = false; box.classList.add('paged');
}
function arOutside() { const q = AR.inside; if (!q) return; AR.inside = null; AR.page = ''; q.el.hidden = true; $('scr-arena').classList.remove('paged'); AR.eat = performance.now() + 350; Input.reset(); arDot(); }
