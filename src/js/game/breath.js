/* game/breath.js: the knight's breath: nobody can strike without end */

/* ---------- breath ----------
   Every strike with the sword costs one breath, tapped or held. A short pause brings it back. Whoever has used up everything is tired and has to wait until he has three again, enough for a whole combo.
   BREATH: how many there are, how long after a strike it begins to come back (s), and how long each one takes (s). In a 1v1 it is short, so that both get their turn; in the
   lands, where many foes come at once, it is long. Knights of the computer have the same. k: any knight */
const BREATH = { duel: [5, 0.5, 0.36], land: [10, 0.15, 0.16] }, breathRule = () => BREATH[G.duel ? 'duel' : 'land'];
function breathStep(k, dt) {
  const [most, rest, each] = breathRule(); if (k.breath == null) k.breath = most; k.breathW = k.atk ? rest : Math.max(0, (k.breathW || 0) - dt); if (!k.breathW) k.breath = Math.min(most, k.breath + dt / each);
  if (k.tired && k.breath >= 3) k.tired = false; k.gasp = Math.max(0, (k.gasp || 0) - dt); k.breathA = approach(k.breathA || 0, k.breath < most ? 1 : 0, dt * (k.breath < most ? 8 : 2.5));
}
const breathOk = (k) => k.breath == null || (!k.tired && k.breath >= 1);
function breathTake(k) { if (k.breath == null) k.breath = breathRule()[0]; k.breath = Math.max(0, k.breath - 1); if (k.breath < 1) k.tired = true; }
function breathFull(k) { k.breath = breathRule()[0]; k.tired = false; }      // he has frozen somebody: now he can make use of it
function breathGone(h) { if (h.gasp > 0) return; h.gasp = 0.5; sfx('grunt'); floatText(h.x, h.y - 58, lang('noBreath'), '#f0a08e', 13); }      // he wants to strike and cannot

/* little marks on the ground under his feet, only as long as something is missing; red when he is tired */
function drawBreath(c, h) {
  const most = breathRule()[0], a = h.breathA || 0; if (a < 0.02 || h.dead || h.breath == null) return; const w = most > 5 ? 5 : 9.5, g = 2, all = most * (w + g) - g, x0 = (h.x - G.camX) * ZOOM - all / 2 + (h.gasp > 0 ? Math.sin(T * 60) * 2 : 0), y = (GROUND - VIEW_Y0) * ZOOM + 8;
  c.globalAlpha = a; c.fillStyle = 'rgba(14,9,6,.72)'; rr(c, x0 - 3, y - 2.5, all + 6, 9, 3); c.fill();
  for (let i = 0; i < most; i++) { const f = clamp(h.breath - i, 0, 1), x = x0 + i * (w + g); c.fillStyle = h.tired ? 'rgba(216,80,60,' + (0.45 + Math.sin(T * 10) * 0.2).toFixed(2) + ')' : 'rgba(255,240,210,.16)'; c.fillRect(x, y, w, 4); if (f) { c.fillStyle = h.tired ? '#d8503c' : f < 1 ? '#a8864c' : '#f0c860'; c.fillRect(x, y, w * f, 4); } } c.globalAlpha = 1;
}
/* the same around the fight button on a phone */
function breathRing(c, h, x, y, r) {
  if (!G || h.breath == null || h.weapon !== 'sword') return; const most = breathRule()[0], gap = 0.1, one = Math.PI * 2 / most; c.lineWidth = 3.4; c.lineCap = 'butt';
  for (let i = 0; i < most; i++) { const f = clamp(h.breath - i, 0, 1), s = -Math.PI / 2 + i * one + gap / 2; c.strokeStyle = h.tired ? 'rgba(200,64,46,.55)' : 'rgba(18,12,8,.4)'; c.beginPath(); c.arc(x, y, r, s, s + one - gap); c.stroke(); if (f > 0.02) { c.strokeStyle = h.tired ? '#e0604a' : '#f0c860'; c.beginPath(); c.arc(x, y, r, s, s + (one - gap) * f); c.stroke(); } }
}
