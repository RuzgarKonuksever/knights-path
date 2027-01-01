/* art/effects/signs.js: the signs of the four effects, for the button and the shop */

/* ---------- the signs of the four effects, 16x16 (the button in a fight, the shop) ---------- */
const FX_SIGN = {
  fire: { p: { r: '#a8281a', o: '#ee6a26', y: '#ffb838', w: '#fff2b8' }, m: [
    '.......r........', '.......rr.......', '......rorr......', '......rooor.....', '..r..rrooor..r..', '..rr.rooooor.rr.', '.ror.roooooorror', '.roorrooyooooror',
    '.roooroyyyooooor', '.rooooyyyyyoooor', '.roooyyywyyyooor', '.roooyywwwyyooor', '..rooyywwwyyoor.', '..rrooywwwyoorr.', '...rroyywyyorr..', '.....rrrrrrr....'] },
  storm: { p: { d: '#4a2cb0', v: '#9a72ff', l: '#dccbff', w: '#ffffff' }, m: [
    '........dddddd..', '.......dvwwwvd..', '.......dvwwvd...', '......dvwwwvd...', '......dvwwvd....', '.....dvwwwvd....', '.....dvwwwvddd..', '....dvwwwwwwvd..',
    '....dvvvlwwvd...', '.....dddvwwvd...', '.......dvwvd....', '.......dvwvd....', '......dvwvd.....', '......dvwd......', '......dvd.......', '......dd........'] },
  shade: { p: { k: '#120b1c', d: '#3a2360', m: '#6a3fae', l: '#a070e0', e: '#f0dcff' }, m: [
    '......mmmm......', '....mmddddmm....', '...mddddddddm...', '...mddkkkkddm...', '..mddkkkkkkddm..', '..mdkkkkkkkkdm..', '..mdkekkkkekdm..', '..mdkeekkeekdm..',
    '..mdkkkkkkkkdm..', '..mddkkkkkkddm..', '..lmddkkkkddml..', '.lmdddddddddddl.', '.mddddddddddddm.', '.mdmdddmddmdddm.', '.m..mdm..mdm.dm.', '.....m....m...m.'] },
  vip: { p: { d: '#8a5206', g: '#f2a81c', y: '#ffe25a', w: '#fffbe0', r: '#ff3348' }, m: [
    '................', '.......ww.......', '.......yy.......', '.w....gyyg....w.', '.y....gyyg....y.', '.yg..gyyyyg..gy.', '.yyggyyyyyyggyy.', '.yyyyyywwyyyyyy.',
    '.gyyyywwwwyyyyg.', '.gyyyyywwyyyyyg.', '.gyyyyyyyyyyyyg.', '.dggggggggggggd.', '.gyryyyrryyyryg.', '.gyyyyyrryyyyyg.', '.dddddddddddddd.', '................'] },
  admin: { p: { k: '#050607', d: '#1d2024', m: '#4b5158', l: '#a3acb5', w: '#e6ecf1' }, m: [
    '....kkkkkkkk....', '..kkmllllllmkk..', '.kmllllllllllmk.', '.kllwlllllllllk.', 'kmlwllllllllllmk', 'kllllllllllllllk', 'klkkkllllllkkklk', 'klkkkklllikkkklk',
    'klkkkkllllkkkklk', 'kmlkklldkllkklmk', '.kmllldkkdlllmk.', '..kkmllllllmkk..', '...kllmllmllk...', '...klkllllklk...', '...kmkmkkmkmk...', '....kkkkkkkk....'] },
  ice: { p: { b: '#2f6ea8', c: '#7cc8f6', l: '#d8f4ff', w: '#ffffff' }, m: [
    '.......cc.......', '....c..ww..c....', '.....c.ww.c.....', '..c...cwwc...c..', '..cc...ww...cc..', '...cwc.ww.cwc...', '..c.cwcwwcwc.c..', 'cwwwwwwbbwwwwwwc',
    'cwwwwwwbbwwwwwwc', '..c.cwcwwcwc.c..', '...cwc.ww.cwc...', '..cc...ww...cc..', '..c...cwwc...c..', '.....c.ww.c.....', '....c..ww..c....', '.......cc.......'] }
};
function fxIcon(id) { return pixIcon('fx-' + id, 16, 16, () => { const S = FX_SIGN[id] || FX_SIGN.fire; S.m.forEach((r, y) => { for (let x = 0; x < 16; x++) if (S.p[r[x]]) dot(x, y, S.p[r[x]]); }); }); }
