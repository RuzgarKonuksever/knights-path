/* art/people/banner.js: the torn cloth with your name at the top left of the menu (things of the kind banner in core/items.js) */

/* ---------- the banner: an old cloth on a pole, a round metal sign at its left end, the lower edge in rags. What the element does moves with T ---------- */
const BANNERS = {   // c: cloth from light to deep, band: two woven lines, pole, metal, name: the letters, edge: the line around them
  plain: { c: ['#e9d2a2', '#d2b17a', '#ad8750', '#7c5a30'], band: '#8a3a2c', bandL: '#b4604a', pole: ['#8a5c34', '#4e311a'], metal: ['#e8c878', '#8f6a2c'], name: '#3a2212', edge: '#f3e2bb', sign: 'sword' },
  fire: { c: ['#f0a04a', '#c8502a', '#8a2a1a', '#4e1410'], band: '#ffc844', bandL: '#fff2b0', pole: ['#5a3020', '#2a1410'], metal: ['#ffb040', '#8a3a14'], name: '#fff0c0', edge: '#4a120c', sign: 'fire' },
  ice: { c: ['#e6f8ff', '#a2d6f2', '#5f9cc8', '#2f5e88'], band: '#ffffff', bandL: '#ffffff', pole: ['#7fa8c4', '#2f4a66'], metal: ['#ffffff', '#6fa4cc'], name: '#16385a', edge: '#f4fcff', sign: 'ice' },
  storm: { c: ['#a890f0', '#5e48b0', '#372a78', '#1a1440'], band: '#d9c4ff', bandL: '#ffffff', pole: ['#4a4068', '#1f1a34'], metal: ['#efe4ff', '#7a58dc'], name: '#ffffff', edge: '#1a1240', sign: 'storm' },
  shade: { c: ['#6a4a98', '#3a2858', '#211636', '#0e0918'], band: '#a070e0', bandL: '#d8b4ff', pole: ['#3a2c50', '#140e20'], metal: ['#b07cf4', '#3a2360'], name: '#dcc0ff', edge: '#0e0718', sign: 'shade' },
  dragon: { c: ['#8aa85a', '#55763a', '#345026', '#1b2c15'], band: '#d8b04a', bandL: '#fbe6a0', pole: ['#6a4a2a', '#2e1e10'], metal: ['#f0cc60', '#8a6420'], name: '#f6ecc0', edge: '#16240f', sign: 'dragon' },
  royal: { c: ['#a04a78', '#74284e', '#4c1632', '#280a1a'], band: '#e6bc58', bandL: '#fff0b0', pole: ['#5a3a24', '#2a180e'], metal: ['#ffdf80', '#94691c'], name: '#ffe8a8', edge: '#2a0a18', sign: 'crown' },
  sea: { c: ['#6ac0b8', '#2f8088', '#1c545e', '#0d2c34'], band: '#f0e0b0', bandL: '#ffffff', pole: ['#7a6248', '#35281a'], metal: ['#f4ead0', '#8a7a54'], name: '#f4fff8', edge: '#0c2a32', sign: 'moon' },
  vip: { c: ['#fff0a0', '#ffc928', '#d08a10', '#7e4a06'], band: '#8a1c2a', bandL: '#d84a58', pole: ['#ffe27a', '#9a6008'], metal: ['#fffbe0', '#c8860e'], name: '#fff2a8', edge: '#5a2c02', sign: 'crown', rich: true },
  admin: { c: ['#2b2f34', '#1a1c20', '#0f1113', '#060708'], band: '#3b4046', bandL: '#565d65', pole: ['#33383e', '#0d0f11'], metal: ['#8a939c', '#33383e'], name: '#060708', edge: '#a3acb5', sign: 'skull' }
};
const BAN_W = 118, BAN_H = 40, BAN_X = 9, BAN_Y = 7;      // the whole picture, and where the cloth begins in it
function bannerSign(x, y, k, m) {
  const L = m[0], D = m[1]; disc(x, y, 9.5, '#120b07'); disc(x, y, 8.5, D); disc(x - 0.5, y - 0.5, 7.6, mix(L, D, 0.45)); disc(x, y, 6.4, mix(D, '#000000', 0.5)); for (const [a, b] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) dot(x + a, y + b, L);
  if (k === 'sword') { line(x - 4, y + 4, x + 4, y - 4, L, 2); line(x - 4, y + 1, x - 1, y + 4, '#a8643a'); dot(x + 4, y - 5, '#ffffff'); line(x + 4, y + 4, x - 4, y - 4, mix(L, '#ffffff', 0.3)); line(x + 4, y + 1, x + 1, y + 4, '#a8643a'); }
  else if (k === 'crown') { rect(x - 4, y + 1, 9, 3, L); rect(x - 4, y + 3, 9, 1, D); for (const [a, h] of [[-4, 4], [-2, 2], [0, 5], [2, 2], [4, 4]]) rect(x + a, y + 1 - h, 1, h, L); dot(x, y + 2, '#ff3348'); dot(x - 3, y + 2, '#5ad0ff'); dot(x + 3, y + 2, '#5ad0ff'); dot(x, y - 4, '#ffffff'); }
  else if (k === 'skull') { rect(x - 3, y - 4, 7, 6, L); rect(x - 4, y - 3, 9, 4, L); rect(x - 2, y + 2, 5, 2, L); rect(x - 3, y - 2, 2, 2, '#050607'); rect(x + 2, y - 2, 2, 2, '#050607'); dot(x, y + 1, '#050607'); dot(x - 1, y + 3, '#050607'); dot(x + 1, y + 3, '#050607'); }
  else if (k === 'dragon') { poly([x - 5, y + 3, x - 3, y - 3, x + 1, y - 5, x + 5, y - 1, x + 5, y + 1, x + 1, y + 1, x + 2, y + 4, x - 2, y + 5], L); line(x - 3, y - 3, x - 5, y - 5, L); line(x - 1, y - 4, x - 2, y - 6, L); dot(x + 1, y - 2, '#b02018'); dot(x + 4, y, D); line(x - 4, y + 2, x - 2, y - 2, D); }
  else if (k === 'moon') { disc(x, y, 5, L); disc(x + 2, y - 1, 4.2, mix(D, '#000000', 0.5)); dot(x + 3, y - 2, '#ffffff'); dot(x + 1, y + 1, '#ffffff'); }
  else SP.c.drawImage(fxIcon(k), 0, 0, 16, 16, x - 6, y - 6, 13, 13);
}
function bannerDraw(c, k) {
  const B = BANNERS[k] || BANNERS.plain, C = B.c, x = BAN_X, y = BAN_Y, w = 100, h = 24, sd = 17, f = Math.floor(T * 9); c.clearRect(0, 0, BAN_W, BAN_H); spr(c, 0, 0, 1);
  rect(x - 5, y - 4, w + 10, 5, '#120b07'); rect(x - 4, y - 3, w + 8, 3, B.pole[1]); rect(x - 4, y - 3, w + 8, 1, B.pole[0]);
  for (const e of [x - 5, x + w + 5]) { disc(e, y - 1.5, 4, '#120b07'); disc(e, y - 1.5, 3, B.metal[1]); disc(e - 0.5, y - 2, 2, B.metal[0]); }
  const fold = (i) => Math.sin(i * 0.21 + sd + T * 0.5) * 0.5 + Math.sin(i * 0.083 + sd * 2 + T * 0.3) * 0.5;      // the cloth moves a little
  const low = (i) => h - Math.round(fxr(sd + Math.floor(i / 5) * 7) * 4 + fxr(sd + i * 3 + 50) * 1.6) + (fxr(sd + Math.floor(i / 9) * 13 + 90) > 0.72 ? 3 : 0) - (Math.min(i, w - 1 - i) < 2 ? 2 : 0);
  for (let i = 0; i < w; i++) {
    const q = fold(i), H1 = low(i) + Math.round(q * 1.2), lit = q > 0.35 ? 0 : q > -0.35 ? 1 : 2; rect(x + i, y, 1, H1 + 1, '#120b07'); rect(x + i, y + 1, 1, H1 - 1, C[lit]); if (q > 0.75) rect(x + i, y + 2, 1, H1 - 6, mix(C[0], '#ffffff', 0.25));
    rect(x + i, y + 1, 1, 2, mix(C[2], C[3], 0.5)); rect(x + i, y + H1 - 2, 1, 2, C[3]); rect(x + i, y + H1 - 4, 1, 1, C[2]); rect(x + i, y + 4, 1, 1, lit ? B.band : B.bandL); if (H1 > 21) rect(x + i, y + 18, 1, 1, lit ? B.band : B.bandL);
    if (fxr(sd + i * 11) < 0.1) rect(x + i, y + 6 + Math.floor(fxr(sd + i) * 10), 1, 1, C[2]);
    if (B.rich) { rect(x + i, y + H1 - 1, 1, 1, i % 4 === 0 ? '#fffbe0' : '#ffdf5a'); if (i % 8 === 3) { rect(x + i, y + H1 + 1, 1, 3, B.metal[0]); rect(x + i, y + H1 + 4, 1, 1, B.metal[1]); } }
  }
  for (let i = 0; i < 5; i++) rect(x + 14 + Math.floor(fxr(sd + i * 31) * (w - 20)), y + h - 3, 1, 2 + Math.floor(fxr(sd + i * 17) * 4), '#120b07');
  for (const [a, b] of [[w - 6, 21], [55, 20]]) poly([x + a, y + b + 3, x + a + 2, y + b - 5, x + a + 4, y + b + 3], '#120b07');      // tears
  for (let i = 0; i < 3; i++) { const q = x + 4 + i * ((w - 8) / 2); rect(q - 1, y - 4, 3, 7, '#120b07'); rect(q, y - 3, 1, 5, B.metal[0]); rect(q + 1, y - 3, 1, 5, B.metal[1]); }
  bannerSign(x + 6, y + 11, B.sign, B.metal);
  if (k === 'fire') { for (let i = 0; i < 16; i++) fxTongue(x + 14 + i * (w - 18) / 15, y + 23, (5 + fxr(i * 5 + 3) * 6) * (0.6 + 0.7 * fxn(f * 0.8 + i * 3.1)), 3.4, (fxn(f * 0.5 + i * 7) - 0.5) * 4); fxFlames(c, 3); }
  else if (k === 'ice') { for (let i = 0; i < 11; i++) { const q = x + 14 + i * (w - 18) / 10, l = 3 + fxr(i * 7 + 2) * 7; poly([q - 1.6, y + 21, q + 1.6, y + 21, q, y + 22 + l], '#d8f4ff'); rect(q - 1, y + 21, 1, Math.round(l * 0.6), '#ffffff'); } for (let i = 0; i < 5; i++) { const a = (T * 0.16 + fxr(i * 3)) % 1; fxFlake(c, x + 18 + fxr(i * 7) * (w - 24) + Math.sin(a * 8 + i) * 2, y + 3 + a * 26, i % 2 === 0); } }
  else if (k === 'storm') { const g = Math.floor(T * 11); if (fxr(g) < 0.55) fxBolt(c, x + 15, y + 20, x + w * 0.55, y + 24, 3, g * 7); if (fxr(g + 50) < 0.5) fxBolt(c, x + w * 0.5, y + 3, x + w + 4, y + 9, 3, g * 11); if (fxr(g + 90) < 0.4) fxBolt(c, x + w - 8, y + 18, x + w + 5, y + 27, 2, g * 13, 4); }
  else if (k === 'shade' || k === 'admin') { const Q = k === 'shade' ? ['#211636', '#211636', '#3a2360', '#5a3a90'] : SMOKE; for (let i = 0; i < 22; i++) { const v = T * 0.35 + fxr(i * 5), F = Math.floor(v), a = v - F, j = F * 7 + i; fxWisp(c, x + fxr(j * 5) * w, y + 30 - a * 9, 1.6 + 2.2 * Math.sin(Math.PI * a), Q[j & 3], 0.62 * (1 - a * 0.7), j * 7); } }
  else if (k === 'vip') { for (const [a, b, r, p] of [[0.97, 3, 4, 0], [0.33, 2, 2, 0.3], [0.62, 21, 3, 0.6], [0.2, 22, 2, 0.8]]) fxStar(c, x + w * a, y + b, r * (0.3 + 0.7 * Math.sin(Math.PI * ((T * 0.6 + p) % 1))), '#fff0a0'); for (let i = 0; i < 9; i++) { const v = T * 0.25 + fxr(i), F = Math.floor(v), a = v - F, j = F * 5 + i; c.fillStyle = j % 2 ? '#fff6c0' : '#ffd84a'; c.fillRect(Math.round(x + fxr(j * 7) * w), Math.round(y + 30 - a * 34), 1, 1); } }
}
/* the letters on it get the title font in full: the page itself only has its digits. Until it is here (or without a connection) the ordinary one does */
function bannerFont() {
  if (!window.FontFace || !document.fonts) return; fetch('https://fonts.googleapis.com/css2?family=Germania+One&display=swap').then((r) => r.text()).then((s) => {
    for (const m of s.matchAll(/src:\s*url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)[^}]*?unicode-range:\s*([^;}]+)/g)) { const F = new FontFace('Banner One', 'url(' + m[1] + ')', { unicodeRange: m[2] }); F.load().then((q) => document.fonts.add(q), () => {}); }
  }).catch(() => {});
}
/* ---------- the name on the cloth ----------
   x, y: the middle of the free place beside the sign, in half pixels of the cloth. A row of ink: light, middle, deep, and the line around the letters.
   Gold for VIP, silver for ADMIN (black on a light cloth) */
const BAN_NAME = { x: 133, y: 37, w: 148 }, BAN_INK = { vip: ['#fff8cc', '#ffd23c', '#d98a10', '#3a1d02'], admin: ['#ffffff', '#c3ccd4', '#77828c', '#050607'], black: ['#3a4148', '#15181c', '#050607', ''] };
function bannerInk(id, club) {
  const B = BANNERS[id] || BANNERS.plain, light = ['plain', 'ice'].includes(id); if (club === 'vip') return BAN_INK.vip; if (club === 'admin') return light || id === 'vip' ? BAN_INK.black : BAN_INK.admin;
  return [mix(B.name, '#ffffff', light ? 0.16 : 0.35), B.name, mix(B.name, light ? '#000000' : B.c[2], light ? 0.25 : 0.3), light ? '' : B.edge];
}
/* the letters, three times: on a fold that is lit, on the plain cloth and in the shade */
function bannerLetters(name, ink) {
  const font = (px) => '400 ' + px + 'px "Banner One", "Germania One", "Pixelify Sans", serif', m = mkCanvas(BAN_NAME.w + 8, 40), x = m.getContext('2d', { willReadFrequently: true }), txt = arText(name), W = m.width, H = m.height; let px = 28;
  x.font = font(px); while (px > 11 && x.measureText(txt).width > BAN_NAME.w) x.font = font(--px); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff';
  const q = x.measureText('Ah'), base = Math.round(H / 2 + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2), tall = q.actualBoundingBoxAscent || px * 0.7; x.fillText(txt, W / 2, base);
  const a = x.getImageData(0, 0, W, H).data, on = (i, j) => i >= 0 && j >= 0 && i < W && j < H && a[(j * W + i) * 4 + 3] > 118;
  return [0.16, 0, -0.2].map((lit) => {
    const cv = mkCanvas(W, H), c = cv.getContext('2d'), put = (i, j, col) => { c.fillStyle = lit ? mix(col, lit > 0 ? '#ffffff' : '#000000', Math.abs(lit)) : col; c.fillRect(i, j, 1, 1); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      if (on(i, j)) { const u = (j - base + tall) / tall; put(i, j, u < 0.3 ? ink[0] : u < 0.7 ? ink[1] : ink[2]); }
      else if (ink[3] && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1) || on(i, j - 2) || on(i - 1, j - 1) || on(i + 1, j - 1))) put(i, j, ink[3]);
      else if (!ink[3] && on(i, j - 1)) { c.fillStyle = 'rgba(255,255,255,.34)'; c.fillRect(i, j, 1, 1); }      // pressed into a light cloth: a bright lower edge
    }
    return cv;
  });
}
function bannerNameDraw(g, name, id, club) {
  const F = document.fonts, key = [name, id, club, F ? F.status + F.check('20px "Banner One"', name) : ''].join('|'); if (bannerNameDraw.key !== key) { bannerNameDraw.key = key; bannerNameDraw.L = bannerLetters(name, bannerInk(id, club)); }
  const L = bannerNameDraw.L, W = L[0].width, H = L[0].height, x0 = BAN_NAME.x - W / 2, y0 = BAN_NAME.y - H / 2, sd = 17;
  for (let i = 0; i < W; i++) { const k = Math.floor((x0 + i) / 2) - BAN_X, q = Math.sin(k * 0.21 + sd + T * 0.5) * 0.5 + Math.sin(k * 0.083 + sd * 2 + T * 0.3) * 0.5; g.drawImage(L[q > 0.35 ? 0 : q > -0.35 ? 1 : 2], i, 0, 1, H, x0 + i, y0 + Math.round(q * 1.3), 1, H); }      // (the same folds as in bannerDraw)
}
