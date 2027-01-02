/* online/arena/bubbles.js: names, speech bubbles, the button above a knight, and taps on the square */

/* ---------- names and speech bubbles: painted once at the screen's own resolution, then only copied ---------- */
const arText = (s) => String(s).replace(/f(?=[fil])/g, 'f\u200c');   // the font joins f and i to one sign that reads like an A ("Aght"): an invisible stop between them
const arFont = (px) => '700 ' + px + 'px "Germania One", "Pixelify Sans", monospace';
const arWide = (txt, px) => { c.font = arFont(px); return c.measureText(txt).width; };
function arPlate(w, h, paint) { const k = SCALE * DPR, cv = mkCanvas(w * k, h * k), x = cv.getContext('2d'); x.scale(k, k); paint(x); return { cv, w: cv.width / k, h: cv.height / k }; }
function arTag(q) {
  if (q.tag) return q.tag; const club = arClub(q); if (club === 'admin') return (q.tag = arAdminTag(arText(q.n)));
  if (club) { const nm = arText(q.n), w = Math.max(arWide(nm, 13), arWide('VIP', 11)) + 9; return (q.tag = arPlate(w, 31, (x) => { outlined(x, 'VIP', w / 2, 8, club, 'center', 11); outlined(x, nm, w / 2, 21.5, club, 'center', 13); })); }
  const name = arText(q.n), nw = arWide(name, 12), bt = q.bot ? lang('arBot') : '', bw = bt ? arWide(bt, 9.5) + 8 : 0, w = nw + (bw ? bw + 5 : 0) + 8;
  return (q.tag = arPlate(w, 18, (x) => { outlined(x, name, 4, 9, q === AR.me ? '#f7d774' : '#f6eed8', 'left', 12); if (bt) { x.fillStyle = 'rgba(18,12,8,.9)'; rr(x, nw + 8, 2, bw + 1, 14, 3); x.fill(); x.fillStyle = '#66707e'; rr(x, nw + 9, 3, bw - 1, 12, 2.5); x.fill(); x.font = arFont(9.5); x.fillStyle = '#f2ead6'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(bt, nw + 8.5 + bw / 2, 9.4); } }));
}
/* ADMIN: a pointed plate of black iron with a skull, the name below in steel. arAdminFx: dark smoke behind the plate, and now and then a light runs over it */
const AR_ADM = { h: 17, px: 11, gap: 1.7 };
function arAdminTag(name) {
  const { h, px, gap } = AR_ADM, word = [...'ADMIN'], ww = word.map((ch) => arWide(ch, px)), pw = ww.reduce((a, b) => a + b + gap, 0) + 35, w = Math.max(arWide(name, 15), pw) + 10;
  const tag = arPlate(w, h + 21, (x) => {
    const x0 = (w - pw) / 2, x1 = x0 + pw, y0 = 2, y1 = y0 + h - 2, ym = (y0 + y1) / 2, shape = (d) => { x.beginPath(); x.moveTo(x0 + 7 + d * 0.5, y0 + d); x.lineTo(x1 - 7 - d * 0.5, y0 + d); x.lineTo(x1 - d * 1.4, ym); x.lineTo(x1 - 7 - d * 0.5, y1 - d); x.lineTo(x0 + 7 + d * 0.5, y1 - d); x.lineTo(x0 + d * 1.4, ym); x.closePath(); };
    shape(0); x.lineJoin = 'miter'; x.lineWidth = 2.6; x.strokeStyle = 'rgba(5,6,7,.9)'; x.stroke(); const rim = x.createLinearGradient(0, y0, 0, y1); rim.addColorStop(0, '#f4f8fb'); rim.addColorStop(0.5, '#87929c'); rim.addColorStop(1, '#3b4249'); x.fillStyle = rim; x.fill();
    shape(1.1); const iron = x.createLinearGradient(0, y0, 0, y1); iron.addColorStop(0, '#33383e'); iron.addColorStop(0.5, '#191c1f'); iron.addColorStop(0.52, '#0c0d0f'); iron.addColorStop(1, '#16181b'); x.fillStyle = iron; x.fill();
    const s = 1.15, sx = x0 + 9, sy = ym - 4.4; x.fillStyle = '#e6ecf1'; for (const [a, b, c1, d] of [[1, 0, 6, 1], [0, 1, 8, 4], [1, 5, 6, 1], [2, 6, 1, 1.6], [3.6, 6, 1, 1.6], [5.2, 6, 1, 1.6]]) x.fillRect(sx + a * s, sy + b * s, c1 * s, d * s); x.fillStyle = '#0c0d0f'; for (const a of [1.4, 4.6]) x.fillRect(sx + a * s, sy + 2 * s, 2 * s, 2 * s); x.fillRect(sx + 3.6 * s, sy + 4.1 * s, 0.9 * s, 1 * s);
    x.font = arFont(px); x.textAlign = 'left'; x.textBaseline = 'middle'; let at = sx + 8 * s + 5; word.forEach((ch, i) => { x.fillStyle = '#000000'; x.fillText(ch, at, ym + 1.7); x.fillStyle = steelInk(x, ym - px * 0.4, ym + px * 0.44); x.fillText(ch, at, ym + 0.7); at += ww[i] + gap; });
    outlined(x, name, w / 2, h + 11, 'admin', 'center', 15);
  }); tag.adm = pw; return tag;
}
function arAdminFx(c, p, x, y, a, front) {
  const w = p.adm, h = AR_ADM.h, x0 = x - w / 2; if (!front) { for (let i = 0; i < 11; i++) { const v = T * 0.42 + fxr(i * 5), F = Math.floor(v), u = v - F, j = F * 7 + i; fxWisp(c, x0 + 4 + fxr(j * 5) * (w - 8), y + 6 - u * 13, 2 + 2.6 * Math.sin(Math.PI * u), SMOKE[j & 3], 0.5 * (1 - u) * a, j * 7); } c.globalAlpha = 1; return; }
  const u = (T * 0.36) % 1; if (u > 0.34) return; const m = x0 - 8 + (w + 16) * (u / 0.34), g = c.createLinearGradient(m - 9, 0, m + 9, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.save(); c.globalAlpha = a; c.beginPath(); c.moveTo(x0 + 7, y + 2); c.lineTo(x0 + w - 7, y + 2); c.lineTo(x0 + w, y + 2 + (h - 2) / 2); c.lineTo(x0 + w - 7, y + h); c.lineTo(x0 + 7, y + h); c.lineTo(x0, y + 2 + (h - 2) / 2); c.clip(); c.fillStyle = g; c.fillRect(m - 9, y, 18, h + 2); c.restore();
}
function arWrap(text, max, px) {   // like wrapLines, but it also breaks endless words
  c.font = arFont(px); const out = []; let cur = '';
  for (let w of String(text).split(' ')) { while (c.measureText(w).width > max) { let n = w.length - 1; while (n > 1 && c.measureText(w.slice(0, n)).width > max) n--; if (n > 1 && /[\ud800-\udbff]/.test(w[n - 1])) n--; if (cur) { out.push(cur); cur = ''; } out.push(w.slice(0, n)); w = w.slice(n); } const t = cur ? cur + ' ' + w : w; if (cur && c.measureText(t).width > max) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
/* paper for everybody, gold for VIP, black iron with a steel rim for ADMIN: [rim, inside, letters] */
const AR_TALK = { '': ['#4a3420', '#eee2c3', '#2c2117'], vip: ['#7a4206', '#ffd84a', '#2c2117'], admin: ['#9aa5af', '#121416', '#e9eff4'] }, arTone = (q) => (arClub(q) === 'admin' ? 'admin' : arVip(q) ? 'vip' : '');
function arBubble(text, tone) {
  const [rim, inside, ink] = AR_TALK[tone];
  const L = arWrap(arText(text), 172, 12), w = Math.max(26, ...L.map((s) => arWide(s, 12))) + 18, h = L.length * 14 + 11;
  return arPlate(w + 4, h + 4, (x) => {
    for (const [col, d, o] of [['rgba(10,6,4,.3)', 0, 2], [rim, 0, 0], [inside, 1.5, 0]]) { x.fillStyle = col; rr(x, 1.5 + d + o * 0.75, 1.5 + d + o * 1.25, w - d * 2, h - d * 2, 5); x.fill(); }
    x.font = arFont(12); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((s, i) => x.fillText(s, w / 2 + 1.5, 14 + i * 14));
  });
}
const arTail = (tone) => arPlate(16, 11, (x) => { for (const [col, y, l, r, tip] of [[AR_TALK[tone][0], 1, 1.6, 14.4, 10.6], [AR_TALK[tone][1], 0, 2.9, 13.1, 7]]) { x.fillStyle = col; x.beginPath(); x.moveTo(l, y); x.lineTo(r, y); x.lineTo(8, tip); x.fill(); } });
function arHud() {   // where the buttons and the small chat list are, in units of the game (pages may be zoomed on a big monitor)
  const box = (id) => $(id).getBoundingClientRect(), k = VW / Math.max(1, box('scr-arena').width), top = box('ar-back').bottom * k + 4, l = $('ar-log').hidden ? null : box('ar-log'); return l ? { top, l: l.left * k, r: l.right * k, b: l.bottom * k } : { top, l: 0, r: 0, b: 0 };
}
function arWords(c, folk, z) {
  const key = SCALE * DPR + save.lang + (document.fonts ? document.fonts.status : ''); if (key !== AR.words) { AR.words = key; AR.tail = AR.hud = null; for (const q of arPeople()) { q.tag = null; if (q.say) q.say.pic = null; } if (AR.best) AR.best.pic = null; }
  const X = (x) => (x - AR.cam.x) * z, Y = (y) => (y - AR.cam.y) * z, put = (p, x, y, a) => { c.globalAlpha = a; c.drawImage(p.cv, x, y, p.w, p.h); }; c.imageSmoothingEnabled = true;
  /* the best player of the week, on the ground in front of the statue */
  const B = AR.best, A = ArenaArt; if (B) {
    if (!B.pic) { const name = arText(B.n), t = lang((B.last ? 'arLast' : 'arWeek') + (B.k === 1 ? '1' : ''), { n: B.k }), w = Math.max(arWide(name, 14), arWide(t, 10.5)) + 10; B.pic = arPlate(w, 32, (x) => { outlined(x, name, w / 2, 10, '#f7d774', 'center', 14); outlined(x, t, w / 2, 24, '#efe4c8', 'center', 10.5); }); }
    const over = folk.some((q) => Math.abs(q.x - A.SX) < 74 && q.y > A.SY + 30 && q.y < A.SY + 132); B.a = (B.a == null ? 1 : B.a) + ((over ? 0.3 : 1) - (B.a == null ? 1 : B.a)) * 0.15; put(B.pic, X(A.SX) - B.pic.w / 2, Y(A.SY + 31), B.a);
  }
  /* names that would cover each other move up a little; the knight in front keeps the place */
  const laid = []; for (let i = folk.length - 1; i >= 0; i--) {
    const q = folk[i], p = arTag(q), x = (q.lx = arHold(X(q.x), p.w)) - p.w / 2, y1 = Y(q.y) - 53 * z - 3, y0 = y1 - (q.b ? 22 : 0) - (p.adm ? 34 : p.h > 24 ? 26 : 13); let up = 0;
    for (let n = 0; n < laid.length; n++) { const o = laid[n]; if (x < o.x + o.w - 6 && x + p.w - 6 > o.x && y1 - up > o.y0 + 0.01 && y0 - up < o.y1) { up = y1 - o.y0; n = -1; } }
    laid.push({ x, w: p.w, y0: y0 - up, y1: y1 - up }); q.up = q.up == null ? up : q.up + (up - q.up) * 0.18;
  }
  for (const q of folk) {
    const p = arTag(q), x = q.lx, y = Y(q.y) - 53 * z - p.h - q.up; if (p.adm) arAdminFx(c, p, x, y, q.a, false); put(p, x - p.w / 2, y, q.a); if (p.adm) arAdminFx(c, p, x, y, q.a, true);
    if (q.b) { const ic = q.eye ? dlEyeIcon() : q.deal ? AR_ICONS.trade() : MENU_ICONS.versus(), s = q.eye ? 1 : 1.15, by = y - 16 + Math.sin(T * 6) * 1.2; c.globalAlpha = 0.92 * q.a; c.fillStyle = q.eye ? 'rgba(34,44,56,.94)' : 'rgba(62,20,16,.94)'; circ(c, x, by + 8, 11.5); c.strokeStyle = '#d4b05a'; c.lineWidth = 1.4; c.stroke(); c.imageSmoothingEnabled = false; c.drawImage(ic, x - (ic.width * s) / 2, by + 8 - (ic.height * s) / 2, ic.width * s, ic.height * s); c.imageSmoothingEnabled = true; }
  }
  const up = AR.t - AR.lit; if (up < 1.6) { c.globalAlpha = clamp((1.6 - up) / 0.4, 0, 1); outlined(c, '+5', X(A.SX), Y(A.SY - 20) - 34 * (1 - (1 - Math.min(1, up / 1.1)) ** 2), '#ffdf7a', 'center', 20); }   // the coins from the plate
  AR.pops = AR.pops.filter((p) => AR.t - p.t < 1.1); for (const p of AR.pops) { const u = (AR.t - p.t) / 1.1; c.globalAlpha = Math.min(1, (1 - u) * 2); outlined(c, p.s, X(p.x), Y(p.y) - u * 26, '#ffdf7a', 'center', 16); } c.globalAlpha = 1;
  arTalk(folk, X, Y, z, put); c.globalAlpha = 1; rainWords(c);
}
/* a name at the edge of the screen is held back so that you can still read it, and leaves together with its knight */
function arHold(x, w) { const m = w / 2 + 3, l = safe.l, r = VW - safe.r; return x > r ? x - m : x < l ? x + m : clamp(x, l + m, r - m); }
/* what they say goes over all names, but not behind the buttons. The newest words stand right above the head, older ones move up out of the way */
function arTalk(folk, X, Y, z, put) {
  const L = []; let under = false;
  for (const q of folk) { const S = q.say; if (!S) continue; if (AR.t - S.t > 6.2) { q.say = null; continue; } if (!S.pic) { S.tone = arTone(q); S.pic = arBubble(S.m, S.tone); } S.q = q; L.push(S); }
  if (L.length) {
    const hud = AR.hud || (AR.hud = arHud()); if (!AR.tail) AR.tail = {}; L.sort((a, b) => b.t - a.t);
    for (let i = 0; i < L.length; i++) {
      /* above the whole name, with the plate of VIP or ADMIN */
      const S = L[i], q = S.q, p = S.pic, tag = arTag(q), top = Y(q.y) - 53 * z - q.up - (q.b ? 18 : 0) - tag.h, y = top - 10 - p.h; let up = 0; S.mx = X(q.x); S.x = clamp(S.mx - p.w / 2, safe.l + 4, VW - safe.r - 4 - p.w);
      for (let n = 0; n < i; n++) { const o = L[n]; if (S.x < o.x + o.pic.w && S.x + p.w > o.x && y - up < o.goal + o.pic.h && y - up + p.h > o.goal) { up = y + p.h - o.goal + 2; n = -1; } }
      S.goal = y - up; S.up = S.up == null ? up : S.up + (up - S.up) * 0.18; S.y = Math.max(hud.top, y - S.up);
      S.side = S.y + p.h > top + 1; if (S.side) { const l = q.lx - tag.w / 2 - 6 - p.w, r = q.lx + tag.w / 2 + 6; S.x = r + p.w < VW - safe.r - 4 ? r : Math.max(safe.l + 4, l); }      // no room above him: the words stand beside the name
      if (S.x < hud.r && S.x + p.w > hud.l && S.y < hud.b) under = true;
    }
    for (let i = L.length - 1; i >= 0; i--) {
      const S = L[i], p = S.pic, t = AR.t - S.t, k = t < 0.14 ? 0.6 + (t / 0.14) * 0.4 : 1, a = clamp((6.2 - t) / 0.35, 0, 1) * S.q.a, tx = clamp(S.mx, S.x + 14, S.x + p.w - 15), ty = S.y + p.h + 7;
      put({ cv: p.cv, w: p.w * k, h: p.h * k }, tx + (S.x - tx) * k, ty + (S.y - ty) * k, a); if (k === 1 && !S.side) put(AR.tail[S.tone] || (AR.tail[S.tone] = arTail(S.tone)), tx - 8, ty - 10.5, a);
    }
  }
  if (under !== !!AR.under) { AR.under = under; $('ar-log').classList.toggle('under', under); }   // the small chat list gives way to a bubble that stands behind it
}
function arButtons(c) {
  if (touchMode && !AR.page && !AR.chat) { c.save(); c.globalAlpha = clamp(save.ctrl.alpha || 1, 0.2, 1); drawWalkStick(c); c.restore(); }
  const D = AR.door; if ((!AR.near && !D) || AR.card || AR.page || AR.chat || AR.duel) return;
  const h = Input.hitPos(), r = Input.HR, k = r / 38, busy = !D && AR.near.b, ic = D ? AR_ICONS[D.icon]() : busy ? dlEyeIcon() : MENU_ICONS.versus(), key = touchMode ? '' : (save.keys && save.keys.hit || []).find((q) => q && !/^Mouse/.test(q)); c.save();
  ring(c, h.x, h.y, r, D ? 'rgba(66,84,44,.94)' : 'rgba(112,40,33,.93)', '#d4b05a'); c.strokeStyle = 'rgba(20,10,7,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(h.x, h.y, r + 2, 0, AR_TAU); c.stroke();
  drawIcon(c, ic, h.x, h.y - 8 * k, 1.7 * k); outlined(c, lang(D ? D.word : busy ? 'arWatch' : 'arFight'), h.x, h.y + 18 * k, '#f6e8c6', 'center', 13 * k);
  if (key) { const t = keyName(key), w = Math.max(17, arWide(t, 11) + 9); c.fillStyle = '#2a1e15'; rr(c, h.x + r * 0.62 - w / 2, h.y - r - 5, w, 17, 4); c.fill(); c.fillStyle = '#e6d6ae'; rr(c, h.x + r * 0.62 - w / 2 + 1.5, h.y - r - 3.5, w - 3, 13, 3); c.fill(); c.font = arFont(11); c.fillStyle = '#2c2117'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, h.x + r * 0.62, h.y - r + 3.4); }
  c.restore();
}

const arDoor = () => { const q = AR.door; AR.knock = null; sfx('ui'); q.open(); };
/* a tap on the place (Input calls this for everything that is not the stick): true when the tap was used */
function arenaTap(x, y) {
  if (state !== 'arena' || !AR.me || AR.page || AR.duel) return false; if (performance.now() < AR.eat) return true;   // this tap only closed the writing or a page
  const h = Input.hitPos(); if ((AR.near || AR.door) && !AR.card && Math.hypot(x - h.x, y - h.y) < Input.HR * 1.2) { if (AR.door) arDoor(); else { sfx('ui'); arOpen(AR.near); } return true; }
  const wx = x / AR.z + AR.cam.x, wy = y / AR.z + AR.cam.y; let hit = null;
  for (const q of arPeople()) if (q !== AR.me && !q.out && Math.abs(wx - q.x) < 21 && wy > q.y - 70 && wy < q.y + 12 && (!hit || q.y > hit.y)) hit = q;
  if (hit) { sfx('ui'); arOpen(hit); return true; }
  const hs = AR.card ? null : AR_HOUSES.find((q) => wx > q.x0 && wx < q.x1 && wy > q.y0 && wy < q.y1 && arHouse(q)); if (hs) { sfx('ui'); AR.knock = { house: hs, till: AR.t + 6 }; return true; }
  if (!AR.card && Math.abs(wx - ArenaArt.SX) < 36 && wy > 112 && wy < 206) { sfx('ui'); arGate(); return true; }
  if (AR.card && ['man', 'note', 'gate'].includes(AR.card.kind)) { arShut(); return true; }
  return false;
}
