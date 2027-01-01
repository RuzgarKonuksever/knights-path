/* online/arena/kitty-fight.js: two players let their cats fight: nobody plays, both only watch. The better dressed cat wins */

/* ---------- Kitty Fight: five a day for each player, 30 coins for the winner. Equal cats: the dice (the seed of the invitation) decide, for both the same ---------- */
const KF_DAY = 5, KF_PAY = 30, KF_END = 5.4, KF_G = 88;
const kfLeft = () => KF_DAY - dayCount('kf', 0), kfRank = (id) => { const it = lookItem('kitty', id); return it.club ? 1e4 : it.price; };
function kfAsk(q) {
  if (q.b || AR.duel || AR.kf) return; if (kfLeft() <= 0) { arNote(lang('kfDone', { n: KF_DAY })); return; } if (!AR.room || q.out) { arNote(lang('arGone', { n: q.n })); return; }
  const ask = AR.ask = { uid: q.uid, n: q.n, l: q.l, cats: true }, p = AR.room.cats(q.uid); ask.stop = () => p.cancel();
  arCard('ask', { lines: [lang('arWait', { n: q.n })], acts: [[lang('arCancel'), 'wood', arUnask]] });
  p.then((r) => { if (AR.ask !== ask) return; AR.ask = null; if (r.ok) kfStart(ask, r.seed, true); else arNote(r.why === 'full' ? lang('kfFull', { n: ask.n, k: KF_DAY }) : lang(r.why === 'no' ? 'arSaidNo' : r.why === 'gone' ? 'arGone' : 'arLate', { n: ask.n })); });
}
function kfCalled(i) {
  const n = cleanName(i.n); if (state !== 'arena' || AR.duel || AR.call || AR.trade || AR.ask || AR.kf || AR.page) { i.say('no'); return; } if (kfLeft() <= 0) { i.say('full'); return; }
  const end = () => { if (AR.call === i) { AR.call = null; arShut(); } }; AR.call = i; arChat(false); sfx('meow'); buzz(60); i.gone = () => { if (AR.call === i) { AR.call = null; arNote(lang('arBack', { n })); } };
  arCard('call', { wide: true, title: n, lines: [lang('kfCall')], secs: true, acts: [[lang('arYes'), 'fight', () => { end(); i.say('kfok'); kfStart({ uid: i.uid, n, l: i.l }, i.seed, false); }], [lang('arNo'), 'wood', () => { end(); i.say('no'); }]] }); clearTimeout(AR.callTo); AR.callTo = setTimeout(() => { if (AR.call === i) { end(); i.say('no'); } }, AR_CALL * 1000);
}
/* asked: I have asked him, so my cat stands on the left on both screens */
function kfStart(foe, seed, asked) {
  const mine = unpackLook(AR.me.l).kitty, his = unpackLook(foe.l).kitty, a = kfRank(mine), b = kfRank(his), dice = [...String(seed)].reduce((n, ch) => (n * 33 + ch.charCodeAt(0)) >>> 0, 5) % 2 === 0, win = a !== b ? a > b : dice === asked;
  dayCount('kf'); const pay = win ? addCoins(KF_PAY) : 0; persist(); arShut(); arChat(false); Input.reset();      // (booked at once: closing the page changes nothing)
  const cat = (side, gear, name, club) => ({ side, gear, fur: catFur(gear), name, club, x: 100 + side * 120, y: GROUND, puff: 0, lean: 0, open: 0, paw: 0, shut: 0 }), me = cat(asked ? -1 : 1, mine, arName(), arClub(AR.me)), he = cat(asked ? 1 : -1, his, foe.n, arClub(foe)), two = asked ? [me, he] : [he, me];
  const K = AR.kf = { t: 0, two, win: win ? me : he, me, pay, left: kfLeft(), cue: 0, bits: [], done: false, last: 0 }; $('kf-text').textContent = ''; $('kf-ok').hidden = true; $('kf-ov').hidden = false; sfx('setBoss', true);
  const step = (now) => { if (AR.kf !== K) return; const dt = K.last ? Math.min(0.05, (now - K.last) / 1000) : 0.016; K.last = now; kfStep(K, dt); kfDraw(K); requestAnimationFrame(step); }; requestAnimationFrame(step);
}
function kfShut() { if (!AR.kf || !AR.kf.done) return; sfx('ui'); AR.kf = null; $('kf-ov').hidden = true; sfx('setBoss', false); refreshCoins(); AR.eat = performance.now() + 350; popNext(); }
const KF_CUES = [[0.9, 'hiss', 0], [1.3, 'yowl', 1], [1.8, 'hit', 0], [2.2, 'hit', 1], [2.6, 'hit', 0], [3.0, 'hit', 1], [3.3, 'yowl', 0], [3.7, 'last', 0]];
function kfStep(K, dt) {
  const t = (K.t += dt), lose = K.two.find((k) => k !== K.win), soft = 1 - Math.exp(-dt * 14);
  while (K.cue < KF_CUES.length && t >= KF_CUES[K.cue][0]) {
    const [, what, i] = KF_CUES[K.cue++], k = what === 'last' ? K.win : K.two[i], o = K.two.find((q) => q !== k); if (what === 'hiss' || what === 'yowl') { sfx(what, i); k.cry = t + 0.45; continue; }
    k.paw = 1; k.jump = t; o.hurt = t; sfx('flap'); sfx('type'); for (let n = 0; n < (what === 'last' ? 14 : 6); n++) K.bits.push({ x: o.x - o.side * 10, y: GROUND - 14, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 90, t, c: pick(['#fff0c0', '#ffd24a', o.fur.o, o.fur.l]) }); if (what === 'last') { K.fell = t; sfx('meow', true); }
  }
  for (const k of K.two) {
    const o = K.two.find((q) => q !== k), at = 100 + k.side * 17, cry = k.cry > t, jump = k.jump != null && t - k.jump < 0.3 ? Math.sin((t - k.jump) / 0.3 * Math.PI) : 0, hurt = k.hurt != null && t - k.hurt < 0.25 ? 1 : 0; k.open += ((cry ? 1 : 0) - k.open) * soft * 1.4; k.paw = Math.max(0, k.paw - dt * 5);
    if (!K.fell) { k.x = t < 0.8 ? lerp(100 + k.side * 120, at, easeOut(t / 0.8)) : at - k.side * jump * 9 + k.side * hurt * 4; k.y = GROUND - jump * 8; k.puff += ((t > 0.75 ? 1 : 0) - k.puff) * soft; k.lean += ((cry ? 1 : hurt ? -1 : 0.2) - k.lean) * soft; }
    else { const u = t - K.fell; k.y = GROUND; if (k === lose) { const q = Math.min(1, u / 0.5); k.x = at + k.side * 22 * easeOut(q); k.y = GROUND - Math.sin(q * Math.PI) * 16; } else k.x = at + (100 - at) * easeOut(Math.min(1, Math.max(0, u - 0.3) / 0.6)); }
  }
  for (const q of K.bits) { q.vy += 320 * dt; q.x += q.vx * dt; q.y = Math.min(GROUND, q.y + q.vy * dt); } K.bits = K.bits.filter((q) => t - q.t < 0.8);
  if (!K.done && t > KF_END) { K.done = true; const win = K.win === K.me; sfx(win ? 'chestwin' : 'meow', win ? 2 : false); $('kf-text').innerHTML = esc(lang(win ? 'kfWin' : 'kfLose', { n: K.win.name })) + (K.pay ? ' <i class="coin"></i> +' + K.pay : '') + '<small>' + esc(lang('kfLeft', { n: K.left })) + '</small>'; $('kf-ok').hidden = false; }
}
/* a small garden ring for cats: a rug with a paw, a fence, little flags, balls of wool */
function kfPlace() {
  return pixIcon('kf-place', 200, 104, () => {
    for (let y = 0; y < 60; y++) rect(0, y, 200, 1, mix('#8fc4e8', '#f8dcc0', y / 60)); oval(160, 14, 9, 9, '#fff2c0'); for (const [x, y, r] of [[30, 16, 7], [40, 14, 9], [51, 17, 6], [112, 10, 6], [121, 9, 8], [130, 11, 5]]) oval(x, y, r, r * 0.6, '#ffffff');
    oval(40, 66, 62, 20, '#8fb865'); oval(150, 68, 76, 22, '#7fac59'); rect(0, 60, 200, 44, '#6f9c4c'); for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i) * 200), y = 72 + Math.floor(hash(i + 200) * 32); rect(x, y, 1, 2, i % 2 ? '#85b25e' : '#5d8740'); } for (let i = 0; i < 12; i++) { const x = 6 + Math.floor(hash(i + 50) * 188), y = 74 + Math.floor(hash(i + 90) * 26); dot(x, y, i % 3 ? '#ffffff' : '#f7c8d8'); dot(x, y + 1, '#f0c040'); }
    for (let x = 4; x < 200; x += 12) { rect(x, 46, 6, 24, '#5b4128'); rect(x + 1, 47, 4, 22, '#c9a273'); rect(x + 1, 47, 1, 22, '#e2c193'); poly([x, 46, x + 3, 42, x + 6, 46], '#5b4128'); dot(x + 2, 45, '#c9a273'); } rect(0, 51, 200, 3, '#5b4128'); rect(0, 52, 200, 1, '#b08a5c'); rect(0, 62, 200, 3, '#5b4128'); rect(0, 63, 200, 1, '#b08a5c');
    for (let i = 0; i < 16; i++) { const x = i * 13, y = 28 + Math.round(Math.sin(i / 15 * Math.PI) * 9); line(x, y, x + 13, 28 + Math.round(Math.sin((i + 1) / 15 * Math.PI) * 9), '#6e5139'); poly([x + 3, y + 1, x + 10, y + 1, x + 6.5, y + 8], ['#d0503e', '#f0c040', '#5f9cc8', '#8fb865'][i % 4]); }
    oval(100, 90, 66, 11, '#5e241d'); oval(100, 90, 63, 9.4, '#b04a3e'); oval(100, 90, 57, 7.6, '#e8c878'); oval(100, 90, 54, 6.6, '#c25a4a'); oval(100, 92, 5, 2.2, '#e8c878'); for (const [x, y] of [[92, 88], [97, 86.6], [103, 86.6], [108, 88]]) oval(x, y, 2.2, 1.2, '#e8c878');
    for (const [x, y, c] of [[20, 92, '#9c6fbe'], [182, 88, '#5f9cc8']]) { disc(x, y, 6, '#2a1e15'); disc(x, y, 5, c); line(x - 4, y - 1, x + 3, y + 3, mix(c, '#ffffff', 0.4)); line(x - 2, y - 4, x + 4, y, mix(c, '#ffffff', 0.4)); line(x + 5, y + 3, x + 12, y + 5, c); }
  });
}
function kfDraw(K) {
  const cv = $('kf-view'), g = cv.getContext('2d'), B = kfDraw.b || (kfDraw.b = mkCanvas(200, 104)), b = B.getContext('2d'), t = K.t, T0 = T; b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.clearRect(0, 0, 200, 104); b.drawImage(kfPlace(), 0, 0); b.setTransform(1, 0, 0, 1, 0, KF_G - GROUND);
  for (const k of K.two) {
    const won = k === K.win; if (t < 0.8) { drawCat(b, { x: k.x, y: k.y, groundY: GROUND, face: -k.side, state: 'run', anim: t * 1.2, t, gear: k.gear, fur: k.fur }); continue; }
    if (!K.fell || t - K.fell < (won ? 0.3 : 0.5)) { dlArch(b, k, t); continue; } drawCat(b, { x: k.x, y: k.y, groundY: GROUND, face: won ? 1 : -k.side, state: won ? 'pet' : 'sit', anim: t, t, gear: k.gear, fur: k.fur, s: won ? 1.25 : 1 });
    if (won) for (let i = 0; i < 3; i++) { const a = (t * 0.6 + i / 3) % 1; if (a < 0.8) pixHeart(b, k.x + Math.sin(a * 5 + i * 2) * 14, k.y - 34 - a * 20, HEART_COL.love); } else for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; fxGlint(b, k.x + k.side * -3 + Math.cos(a) * 9, k.y - 27 + Math.sin(a) * 2.5, 1, '#ffe070'); }      // he sees stars
  }
  for (const q of K.bits) { b.fillStyle = q.c; b.globalAlpha = 1 - (t - q.t) / 0.8; b.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); } b.globalAlpha = 1; T = T0;
  const k = cv.width / 200; g.imageSmoothingEnabled = false; g.drawImage(B, 0, 0, cv.width, cv.height); g.save(); g.scale(k, k); for (const q of K.two) outlined(g, q.name, clamp(q.x + q.side * (K.fell ? 4 : 15), 34, 166), KF_G + 11, q.club || '#f6eed8', 'center', 9); g.restore();
}
