/* art/people/portraits.js: small faces for the hearts, the messages and the bosses */

/* ---------- portraits (20x20 pixel faces, cached) ---------- */
const PORTRAITS = {
  knight() {   // wears the equipped armor and plume
    const K = LOOKS.hero, S = K.steel;
    rect(4, 16, 12, 4, K.coat[0]); rect(4, 16, 12, 1, K.trim); rect(3, 16, 3, 3, S[1]); rect(14, 16, 3, 3, S[1]);
    rect(5, 4, 10, 12, S[1]); rect(6, 3, 8, 1, S[1]);
    rect(5, 4, 2, 12, S[2]); rect(7, 3, 4, 1, S[0]); rect(8, 4, 2, 3, S[0]); rect(14, 5, 1, 10, S[2]);
    rect(8, 8, 7, 1, '#141517'); dot(12, 11, '#141517'); dot(12, 13, '#141517'); rect(5, 15, 10, 1, S[2]);
    poly([10, 3, 12, 2, 5, 3, 1, 8, 4, 4], K.plume[0]); line(9, 3, 2, 7, K.plume[1]);
    const p = K.plate, c = SP.c;   // the signs of the special armours
    if (p === 'storm') { zig([12, 3, 9, 6, 12, 9, 9, 13, 11, 16], '#7a58dc', '#efe4ff'); dot(4, 17, '#d9c4ff'); dot(5, 18, '#d9c4ff'); }
    else if (p === 'ice') { poly([9, 3, 11, 3, 10.4, 0], '#d8f4ff'); poly([11.4, 3, 13.4, 4, 14.6, 0.6], '#8fd2f6'); dot(10, 1, '#ffffff'); dot(14, 1, '#ffffff'); for (const [x, y] of [[5, 14], [7, 15], [9, 15], [13, 15], [9, 16], [13, 16], [3, 15], [16, 15]]) dot(x, y, '#ffffff'); }
    else if (p === 'dragon') { for (const [x, y, L, w] of [[4, 9, 7, 3], [6, 5, 5, 3], [16, 17, 6, 3], [3, 17, 6, 3]]) fxTongue(x, y, L, w, -1); fxFlames(c, 3); }
    else if (p === 'shade') { for (const [x, y, r] of [[3, 6, 2.4], [2, 11, 2], [17, 13, 2], [5, 2, 1.8]]) { fxWisp(c, x, y, r, '#3a2360', 0.75, x * 7); fxWisp(c, x - 0.5, y - 1, r * 0.6, '#6a3fae', 0.75, x * 5); } }
    else if (p === 'holy') { rect(5, 15, 10, 1, '#e8c25a'); fxGlint(c, 13, 5, 2, '#ffdf8a'); fxGlint(c, 4, 16, 1, '#ffdf8a'); }
  },
  cat() {      // Kitty, the orange tabby, with her equipped gear drawn at double size
    const Q = catFur(save.look.kitty);
    rect(5, 16, 10, 4, Q.o); rect(8, 15, 4, 5, Q.w);
    poly([3, 9, 4, 2, 9, 6], Q.o); poly([11, 6, 16, 2, 17, 9], Q.o); poly([5, 7, 5, 4, 7, 6], Q.inner); poly([13, 6, 15, 4, 15, 7], Q.inner);
    oval(10, 11, 7, 5.5, Q.o); rect(4, 13, 12, 2, Q.o);
    dot(9, 6, Q.d); dot(11, 6, Q.d); rect(10, 6, 1, 3, Q.d); dot(4, 10, Q.d); dot(16, 10, Q.d); dot(4, 12, Q.d); dot(16, 12, Q.d);
    rect(5, 10, 3, 2, Q.eye); rect(12, 10, 3, 2, Q.eye); rect(6, 10, 1, 2, Q.pupil); rect(13, 10, 1, 2, Q.pupil);
    rect(8, 12, 4, 3, Q.w); rect(9, 12, 2, 1, Q.nose); dot(9, 14, Q.d); dot(10, 14, Q.d);
    line(1, 12, 6, 13, Q.wD); line(1, 15, 6, 14, Q.wD); line(13, 13, 18, 12, Q.wD); line(13, 14, 18, 15, Q.wD);
    const g = save.look.kitty, W = CAT_WEAR;
    if (g === 'helmet') {   // her face in the open helmet
      poly([2, 10, 3, 1, 8, 4], '#8e979b'); poly([12, 4, 17, 1, 18, 10], '#a7aeb2'); poly([3, 9, 5, 5, 8, 3, 12, 3, 15, 5, 17, 9], '#a7aeb2'); rect(8, 4, 3, 2, '#eef1f2'); rect(3, 8, 15, 2, '#cfd5d7'); rect(3, 9, 15, 1, '#5d656a'); rect(2, 9, 2, 7, '#737b80'); rect(16, 9, 2, 7, '#8e979b'); rect(9, 6, 2, 4, '#cfd5d7');
      poly([9, 3, 11, 3, 12, 0, 6, -1, 2, 2, 7, 2], '#b8402c'); line(4, 1, 10, 1, '#dc6a4c');
    } else if (g === 'cape') { poly([2, 16, 7, 15, 10, 18, 13, 15, 18, 16, 20, 20, 0, 20], W.red); line(2, 16, 7, 16, W.redL); line(13, 16, 18, 16, W.redL); rect(9, 17, 3, 3, W.gold); dot(10, 17, '#fff0b0'); }
    else if (g === 'wings') for (const s of [-1, 1]) { const x = s < 0 ? 5 : 14; for (let i = 0; i < 4; i++) { const ex = s < 0 ? [2, 0, 0, 1][i] : [17, 19, 19, 18][i], ey = [6, 8, 12, 15][i]; line(x, 18, ex, ey, i & 1 ? '#d6e4f0' : '#ffffff', 2); if (i) line(x, 17, ex, ey - 1, '#94acc4'); } }
    else if (g !== 'none') { spr(SP.c, 0, 0, 1, { s: 2 }); catGear(g, 5, 8, 5, 2, {}); }
  },
  ogre() {
    rect(2, 15, 16, 5, '#5f4835'); rect(2, 15, 16, 1, '#8a7660');
    rect(4, 4, 12, 12, '#7b745b'); rect(4, 4, 3, 12, '#5f5946'); rect(4, 15, 12, 1, '#5f5946');
    rect(5, 7, 10, 2, '#5f5946'); dot(7, 9, '#e4a845'); dot(12, 9, '#e4a845'); rect(9, 10, 2, 2, '#5f5946');
    rect(6, 13, 8, 1, '#3a2a24'); rect(6, 11, 1, 3, '#ddd3b3'); rect(13, 11, 1, 3, '#ddd3b3');
    line(5, 4, 3, 1, '#d0c5a7'); line(14, 4, 16, 1, '#d0c5a7'); dot(3, 8, '#7b745b'); dot(16, 8, '#7b745b');
  },
  darkknight() {
    rect(3, 16, 14, 4, '#4a1818'); rect(3, 16, 14, 1, '#7b2b24');
    rect(5, 4, 10, 12, '#46444b'); rect(6, 3, 8, 1, '#46444b'); rect(5, 4, 2, 12, '#2f2e33'); rect(8, 3, 3, 1, '#6e6b72');
    rect(7, 9, 8, 1, '#0e0e10'); dot(10, 9, '#e0503a'); dot(13, 9, '#e0503a'); rect(14, 5, 1, 10, '#2f2e33');
    line(6, 4, 3, 1, '#958a70'); line(3, 1, 3, 0, '#958a70'); line(13, 4, 16, 1, '#cfc4a8'); line(16, 1, 16, 0, '#cfc4a8');
  },
  dragon() {
    rect(2, 8, 10, 8, '#6e3a2d'); rect(11, 10, 7, 5, '#6e3a2d'); rect(10, 15, 7, 2, '#522a21'); rect(3, 15, 6, 5, '#977649');
    rect(3, 8, 8, 1, '#8f4f3d'); rect(11, 10, 6, 1, '#8f4f3d'); rect(8, 10, 2, 1, '#f2c14e'); dot(16, 11, '#2a1410');
    line(4, 8, 1, 3, '#d6caa9'); line(7, 8, 6, 3, '#a99c7e'); dot(12, 15, '#ece4cf'); dot(15, 15, '#ece4cf');
  },
  /* the Northern Journey bosses */
  golem() {      // a riveted iron head, the visor and the furnace mouth glowing
    rect(1, 15, 18, 5, '#494d55'); rect(1, 15, 18, 1, '#878c93'); rect(2, 18, 16, 1, '#f0a046'); dot(3, 17, '#cfd3d6'); dot(16, 17, '#cfd3d6');
    rect(4, 3, 12, 13, '#666b73'); rect(4, 3, 3, 13, '#494d55'); rect(15, 4, 1, 11, '#494d55'); rect(5, 2, 10, 1, '#878c93'); rect(7, 3, 7, 1, '#acb0b4');
    rect(5, 7, 11, 3, '#1d1e22'); rect(6, 8, 9, 1, '#ffd680'); dot(9, 8, '#fff4d2'); dot(13, 8, '#fff4d2');
    rect(7, 12, 7, 2, '#1d1e22'); rect(8, 12, 5, 1, '#d4732c'); line(10, 3, 10, 6, '#494d55');
    dot(5, 4, '#cfd3d6'); dot(14, 4, '#cfd3d6'); dot(5, 14, '#cfd3d6'); dot(14, 14, '#cfd3d6'); dot(12, 14, '#8e6c50');
  },
  icetroll() {   // white-blue face, a white tuft, icy eyes under a heavy brow, tusks, icicles in the beard
    rect(1, 16, 18, 4, '#dfe7ec'); rect(1, 16, 18, 1, '#fbfdfe'); line(3, 17, 2, 19, '#b9c6d0'); line(16, 17, 17, 19, '#b9c6d0');
    rect(4, 5, 12, 11, '#c6d3dc'); rect(4, 5, 3, 11, '#9badbc'); rect(15, 6, 1, 9, '#9badbc');
    poly([4, 7, 0, 3, 4, 10], '#9badbc'); poly([16, 6, 20, 3, 16, 10], '#c6d3dc');
    poly([4, 5, 7, 1, 11, 0, 15, 2, 16, 5], '#fbfdfe'); line(6, 3, 13, 1, '#dfe7ec');
    rect(5, 7, 10, 2, '#718597'); dot(7, 8, '#92f2ff'); dot(12, 8, '#92f2ff');
    rect(9, 9, 3, 3, '#9badbc'); dot(9, 11, '#4f6172'); dot(11, 11, '#4f6172');
    rect(6, 13, 8, 2, '#33202e'); rect(6, 12, 1, 3, '#f4eedb'); rect(13, 12, 1, 3, '#f4eedb');
    poly([7, 15, 8, 18, 9, 15], '#b8e6f6'); poly([10, 15, 11, 19, 12, 15], '#b8e6f6');
  },
  icespider() {  // eight glowing eyes, ice fangs, front legs raised
    line(1, 9, 3, 4, '#80a8be'); line(3, 4, 0, 0, '#80a8be'); line(18, 9, 16, 4, '#80a8be'); line(16, 4, 19, 0, '#80a8be');
    line(2, 14, 0, 19, '#58798f'); line(17, 14, 19, 19, '#58798f');
    oval(10, 11, 8, 7, '#5d869e'); oval(10, 10, 7, 5, '#8ab3c9'); line(5, 6, 13, 5, '#bad9e7');
    rect(7, 7, 2, 2, '#dcfcff'); rect(11, 7, 2, 2, '#dcfcff');
    for (const [x, y] of [[5, 9], [14, 9], [8, 10], [11, 10], [6, 6], [13, 6]]) dot(x, y, '#62dcf8');
    line(7, 14, 6, 18, '#f2fbff'); line(12, 14, 13, 18, '#f2fbff'); dot(6, 18, '#3a586e'); dot(13, 18, '#3a586e');
    poly([8, 4, 10, 0, 12, 4], '#e8f5fb');
  },
  necromancer() {   // a skull in a dark hood, green eyes, green rune trim
    rect(2, 16, 16, 4, '#3a3148'); rect(2, 16, 16, 1, '#6ca85c'); dot(5, 18, '#6ca85c'); dot(14, 18, '#6ca85c');
    poly([10, 0, 18, 8, 18, 17, 2, 17, 2, 8], '#3a3148'); poly([10, 0, 2, 8, 2, 17, 6, 17, 6, 8], '#282233'); line(10, 1, 17, 8, '#4e4560');
    poly([6, 6, 14, 6, 15, 16, 5, 16], '#1a1520');
    rect(7, 7, 7, 9, '#bbb29b'); rect(7, 7, 2, 9, '#878070'); rect(8, 6, 5, 1, '#e8e1cd');
    rect(8, 9, 2, 2, '#1a1520'); rect(11, 9, 2, 2, '#1a1520'); dot(8, 9, '#d0ffa0'); dot(12, 9, '#d0ffa0');
    dot(10, 12, '#1a1520'); rect(8, 14, 5, 1, '#1a1520'); dot(9, 15, '#e8e1cd'); dot(11, 15, '#e8e1cd');
  },
  witch() {      // a crooked hat, grey hair, green skin, a hooked nose with a wart, yellow eyes
    rect(3, 16, 14, 4, '#4a583e'); rect(3, 16, 14, 1, '#5e4c60');
    rect(2, 9, 3, 9, '#7e7e84'); rect(15, 9, 3, 8, '#a4a4a8');
    rect(5, 8, 10, 8, '#b8c892'); rect(5, 8, 2, 8, '#94a674');
    poly([10, 10, 15, 14, 11, 14], '#94a674'); dot(13, 12, '#6e8054');
    dot(7, 10, '#f6e66c'); dot(12, 10, '#f6e66c'); dot(7, 9, '#342c42'); dot(12, 9, '#342c42');
    rect(7, 14, 4, 1, '#2a1a1a'); dot(8, 14, '#e8e0c8');
    rect(1, 7, 18, 2, '#342c42'); rect(1, 7, 18, 1, '#5e5570');
    poly([5, 7, 14, 7, 11, 1, 6, -1, 2, 0, 6, 3], '#473e58'); rect(5, 5, 9, 2, '#7c4e3a'); rect(9, 5, 2, 2, '#dcbc62');
  },
  minotaur() {   // a bull's head, great horns, fierce eyes, a gold nose ring
    rect(2, 16, 16, 4, '#7c5038'); rect(2, 16, 16, 1, '#9c6c4e');
    line(4, 6, 1, 3, '#cabb9b'); line(1, 3, 1, 0, '#f0e7ce'); line(15, 6, 18, 3, '#cabb9b'); line(18, 3, 18, 0, '#f0e7ce');
    rect(4, 4, 12, 12, '#7c5038'); rect(4, 4, 3, 12, '#5e3c2a'); rect(6, 3, 8, 1, '#9c6c4e');
    poly([4, 7, 0, 8, 4, 10], '#5e3c2a'); poly([16, 7, 20, 8, 16, 10], '#7c5038');
    rect(6, 7, 3, 1, '#ff7646'); rect(11, 7, 3, 1, '#ff7646'); line(5, 6, 9, 6, '#432a1d'); line(10, 6, 14, 6, '#432a1d');
    rect(6, 10, 8, 6, '#7e6252'); dot(8, 12, '#2a1a12'); dot(11, 12, '#2a1a12');
    rect(8, 15, 4, 1, '#dcb85e'); dot(7, 14, '#dcb85e'); dot(12, 14, '#dcb85e');
  },
  shadowking() { // a crowned great helm with violet eyes in the slit, the dark cape's collar
    rect(1, 15, 18, 5, '#2a1838'); rect(1, 15, 18, 1, '#a07ad0'); poly([1, 15, 5, 13, 5, 20, 1, 20], '#402a56'); poly([19, 15, 15, 13, 15, 20, 19, 20], '#402a56');
    rect(5, 5, 10, 11, '#3a3644'); rect(5, 5, 2, 11, '#26232c'); rect(14, 6, 1, 10, '#26232c'); rect(7, 5, 5, 1, '#55505e');
    rect(6, 9, 9, 2, '#0c0a10'); dot(8, 9, '#f4e2ff'); dot(12, 9, '#f4e2ff'); dot(8, 10, '#c890ff'); dot(12, 10, '#c890ff');
    dot(11, 13, '#0c0a10'); dot(11, 14, '#16141a'); line(6, 15, 14, 15, '#26232c');
    rect(4, 3, 12, 2, '#dcb85e'); rect(4, 4, 12, 1, '#9a7a34'); for (const x of [4, 7, 10, 12, 15]) rect(x, 1, 1, 2, '#dcb85e'); dot(10, 0, '#dcb85e'); dot(9, 3, '#b060f0'); dot(6, 3, '#e070ff'); dot(13, 3, '#e070ff');
  }
};
function drawPortrait(c, who, x, y, size) {
  const L = save.look, cv = pixIcon('pt-' + who + (who === 'knight' ? L.armor + L.cape : who === 'cat' ? L.kitty : ''), 20, 20, PORTRAITS[who] || PORTRAITS.knight);
  c.imageSmoothingEnabled = false; c.drawImage(cv, x, y, size, size);
}
