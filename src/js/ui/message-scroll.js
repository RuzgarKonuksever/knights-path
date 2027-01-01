/* ui/message-scroll.js: the scroll that types a message, and the banner of a boss */

/* ---------- the message scroll (types itself, tick tick tick) ---------- */
function wrapLines(c, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function scrollBox(c, cx, y, w, h, k) {
  const ww = Math.max(24, w * k), x = cx - ww / 2;
  c.fillStyle = 'rgba(8,5,3,.35)'; rr(c, x + 2, y + 4, ww, h, 4); c.fill();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#e8dbbb'); g.addColorStop(1, '#d2bf95');
  c.fillStyle = g; rr(c, x, y, ww, h, 3); c.fill();
  c.fillStyle = 'rgba(120,84,40,.12)'; ell(c, x + ww * 0.72, y + h * 0.62, Math.min(26, ww * 0.1), 7, 0.2); ell(c, x + ww * 0.2, y + h * 0.3, Math.min(14, ww * 0.06), 4, -0.3);
  c.strokeStyle = 'rgba(96,66,34,.65)'; c.lineWidth = 1.5; rr(c, x + 0.75, y + 0.75, ww - 1.5, h - 1.5, 3); c.stroke();
  c.strokeStyle = 'rgba(96,66,34,.22)'; c.lineWidth = 1; rr(c, x + 4, y + 4, ww - 8, h - 8, 2); c.stroke();
  for (const ex of [x - 6, x + ww - 6]) {
    const gg = c.createLinearGradient(ex, 0, ex + 12, 0); gg.addColorStop(0, '#2e2016'); gg.addColorStop(0.45, '#6b4f36'); gg.addColorStop(1, '#2a1c13');
    c.fillStyle = gg; rr(c, ex, y - 4, 12, h + 8, 5); c.fill();
    c.fillStyle = '#9c7c46'; rr(c, ex + 1, y - 7, 10, 4, 2); c.fill(); rr(c, ex + 1, y + h + 3, 10, 4, 2); c.fill();
  }
}
const Msg = {
  q: [], cur: null,
  clear() { this.q = []; this.cur = null; },
  push(text, who, name) { if (this.q.length >= 3) this.q.shift(); this.q.push({ text, who, name }); },
  update(dt) {
    if (!this.cur && this.q.length) { this.cur = Object.assign(this.q.shift(), { t: 0, shown: 0, phase: 'open', tick: 0, lines: null }); sfx('scroll'); }
    const m = this.cur; if (!m) return; m.t += dt;
    if (m.phase === 'open') { if (m.t > 0.28) { m.phase = 'type'; m.t = 0; } }
    else if (m.phase === 'type') {
      const a = Math.floor(m.shown); m.shown = Math.min(m.text.length, m.shown + dt * 36); m.tick -= dt;
      for (let i = a; i < Math.floor(m.shown); i++) if (m.text[i] !== ' ' && m.tick <= 0) { sfx('type'); m.tick = 0.034; }
      if (m.shown >= m.text.length) { m.phase = 'hold'; m.t = 0; m.hold = Math.max(1.6, m.text.length * 0.045) * (this.q.length ? 0.6 : 1); }
    } else if (m.phase === 'hold') { if (m.t > m.hold) { m.phase = 'close'; m.t = 0; } }
    else if (m.phase === 'close' && m.t > 0.25) this.cur = null;
  },
  draw(c) {
    const m = this.cur; if (!m) return;
    const W = Math.min(VW - 2 * Math.max(safe.l, safe.r) - 60, 440), cx = VW / 2, y = 54;
    c.font = '500 13px "Germania One", "Pixelify Sans", monospace';
    if (!m.lines) m.lines = wrapLines(c, m.text, W - 74);
    const Hh = Math.max(50, 30 + Math.min(3, m.lines.length) * 14);
    const k = m.phase === 'open' ? 0.12 + 0.88 * easeOut(Math.min(1, m.t / 0.28)) : 1, a = m.phase === 'close' ? 1 - m.t / 0.25 : 1;
    c.save(); c.globalAlpha = Math.max(0, a);
    scrollBox(c, cx, y, W, Hh, k);
    if (k > 0.97) {
      const x0 = cx - W / 2;
      c.fillStyle = '#16110d'; rr(c, x0 + 9, y + 6, 40, 40, 4); c.fill(); c.fillStyle = '#8f7240'; rr(c, x0 + 10, y + 7, 38, 38, 3); c.fill();
      c.fillStyle = '#2c241d'; rr(c, x0 + 12, y + 9, 34, 34, 2); c.fill();
      drawPortrait(c, m.who, x0 + 13, y + 10, 32);
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      c.font = '700 10px "Germania One", "Pixelify Sans", monospace'; c.fillStyle = '#86322a'; c.fillText(upper(langName(String(m.name))), x0 + 58, y + 17);
      c.font = '500 13px "Germania One", "Pixelify Sans", monospace'; c.fillStyle = '#2f2418';
      let left = Math.floor(m.shown);
      for (let i = 0; i < m.lines.length && i < 3; i++) { const ln = m.lines[i]; c.fillText(ln.slice(0, Math.max(0, left)), x0 + 58, y + 32 + i * 14); left -= ln.length + 1; }
      if (m.phase === 'hold' && ((T * 2) | 0) % 2 === 0) { c.fillStyle = '#86322a'; const tx = x0 + W - 18, ty = y + Hh - 11; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + 7, ty); c.lineTo(tx + 3.5, ty + 4); c.closePath(); c.fill(); }
    }
    c.restore();
  }
};

/* ---------- big boss banner ---------- */
function drawBanner(c) {
  const b = G.banner; if (!b) return;
  const t = b.t, a = t < 0.3 ? t / 0.3 : t > 2.4 ? Math.max(0, 1 - (t - 2.4) / 0.4) : 1, y = 166 - (1 - easeOut(Math.min(1, t / 0.4))) * 26;
  c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '400 34px "Jacquarda Bastarda 9", "Pixelify Sans", serif';
  const bt = langName(b.text), w = Math.min(VW - 60, c.measureText(bt).width + 70), x0 = VW / 2 - w / 2;
  c.fillStyle = '#4a1915';
  for (const s of [-1, 1]) { const ex = s < 0 ? x0 : x0 + w; c.beginPath(); c.moveTo(ex, y - 14); c.lineTo(ex + s * 32, y - 14); c.lineTo(ex + s * 20, y + 4); c.lineTo(ex + s * 32, y + 24); c.lineTo(ex, y + 24); c.closePath(); c.fill(); }
  const g = c.createLinearGradient(0, y - 21, 0, y + 21); g.addColorStop(0, '#83332b'); g.addColorStop(1, '#5e231d');
  c.fillStyle = g; c.fillRect(x0, y - 21, w, 42);
  c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 5; i++) c.fillRect(x0 + ((i * 97) % Math.max(1, w - 20)), y - 21, 2, 42);
  c.fillStyle = '#a8864c'; c.fillRect(x0, y - 21, w, 2); c.fillRect(x0, y + 19, w, 2);
  c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = '#220c09'; c.strokeText(bt, VW / 2, y + 1); c.fillStyle = '#efe3c8'; c.fillText(bt, VW / 2, y + 1);
  if (b.sub) outlined(c, '-  ' + upper(langName(b.sub)) + '  -', VW / 2, y - 32, '#d9c48e', 'center', 12);
  c.restore();
}
