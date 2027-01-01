/* art/arena/build.js: ArenaArt ends here: puts the square together */

  /* ---------- building the place (once) ---------- */
  function build() {
    if (built) return; built = true;
    const r = rng(31), wall = (x0, y0, x1, y1) => { box(x0, y0, x1, y1); };
    const long = (x, by, d, n) => shadow(x - 2, by - d, x + n * 0.86, by - d * 0.8, x + n, by - d * 0.3, x + n * 0.86, by + 5, x - 2, by + 3);   // the shadow of a big thing falls to the right
    /* left: a tiled house with its gable to the square, the fruit stall, a thatched house, the baker's stall, a tree, a hay cart */
    wall(-20, 200, 124, 276); long(124, 276, 46, 66);
    thing(-10, 100, 138, 282, 276, () => houseFront(4, 276, 118, { shut: '#5d6a44', door: 12 }, rng(3)), { fade: true });
    stall(226, 268, 92, { cols: AWN.red, goods: GOODS.fruit, n: 10 }, rng(5)); wall(178, 234, 274, 268); long(272, 268, 34, 58);
    wall(-20, 398, 112, 452); long(112, 452, 48, 66);
    thing(-20, 312, 126, 458, 452, () => houseSide(-32, 452, 142, { thatch: true, shut: '#7a3a30', door: 106, panes: [76], posts: [0, 0.44, 0.7, 1], chim: 52, dormer: 88 }, rng(7)), { fade: true });
    stall(200, 448, 92, { cols: AWN.green, goods: GOODS.bread, n: 10 }, rng(11)); wall(152, 414, 248, 448); long(246, 448, 34, 58);
    tree(40, 540, 38, LEAF[0], 21); cart(312, 518, rng(13));
    /* right: the house with the smoking chimney, the cloth stall, a thatched gable, the well, two trees, a bench */
    wall(880, 200, 1020, 268);
    thing(866, 134, 1000, 274, 268, () => houseSide(882, 268, 142, { shut: '#5d6a44', door: 16, panes: [56, 88], posts: [0, 0.32, 0.56, 0.8, 1], chim: 20, dormer: 66 }, rng(17)), { fade: true });
    stall(780, 270, 92, { cols: AWN.gold, goods: GOODS.cloth, n: 10 }, rng(19)); wall(732, 236, 828, 270); long(826, 270, 34, 54);
    wall(886, 382, 1020, 450);
    thing(872, 274, 1000, 456, 450, () => houseFront(888, 450, 118, { thatch: true, shut: '#7a3a30', door: 12 }, rng(23)), { fade: true });
    well(772, 440); tree(832, 542, 40, LEAF[1], 25); tree(664, 212, 24, LEAF[0], 27); bench(690, 530);
    lamp(352, 262); lamp(648, 262); lamp(330, 446); lamp(670, 446);
    sign(320, 246, '#27525e', '#15303a', swap); sign(680, 246, '#ecdcb0', '#b59a66', chest, { shine: [680, 174] });
    /* barrels, crates and sacks in the corners */
    for (const [x, y] of [[144, 262], [158, 271], [134, 446], [288, 268], [716, 268], [874, 452]]) { round(x, y - 3, 9, 5); shadow(x + 5, y - 4, x + 28, y, x + 28, y + 3, x - 3, y + 3); thing(x - 9, y - 24, x + 10, y + 3, y, () => barrel(x, y)); }
    wall(840, 248, 868, 266); shadow(866, 252, 886, 258, 886, 268, 844, 268); thing(838, 228, 872, 270, 266, () => { crate(840, 266, 16, 13); crate(853, 264, 14, 11); });
    round(256, 452, 8, 4); thing(248, 434, 266, 456, 452, () => sack(256, 452)); round(172, 278, 8, 4); thing(162, 260, 182, 282, 278, () => sack(172, 278));
    /* the bottom edge: a low wall with bushes and an open way out of the square between two stone posts with lanterns */
    parapet(0, 434, rng(29)); parapet(566, AW, rng(33));
    for (const x of [441, 559]) { round(x, AH - 12, 9, 6); thing(x - 10, AH - 58, x + 11, AH, AH + 21, () => { rect(x - 8, AH - 28, 16, 28, STONE[3]); rect(x - 8, AH - 28, 3, 28, STONE[4]); rect(x + 5, AH - 28, 3, 28, STONE[1]); rect(x - 9, AH - 33, 18, 6, STONE[5]); rect(x - 9, AH - 28, 18, 1, STONE[1]); rect(x - 5, AH - 44, 11, 11, '#3a2a1a'); rect(x - 4, AH - 43, 9, 9, '#e8a648'); rect(x - 2, AH - 42, 5, 7, '#ffe2a0'); rect(x - 5, AH - 46, 11, 2, IRON[1]); rect(x - 2, AH - 48, 5, 2, IRON[2]); }, { lamp: [x + 0.5, AH - 38, AH - 4] }); }
    round(SX, SY, 51, 51 * FLAT); round(434, 184, 40, 20); round(566, 184, 40, 20);
    shadow(SX + 20, SY - 27, SX + 54, SY - 15, SX + 128, SY - 12, SX + 156, SY + 2, SX + 128, SY + 9, SX + 60, SY + 15, SX + 34, SY + 23);
    /* now the ground, because it wants to know where the trees stand; then the shadows on it and the castle above */
    ground = mkCanvas(AW, AH); const g = ground.getContext('2d'); spr(g, 0, 0, 1);
    paintGround(g, r); for (const p of cast) poly(p, SHADE);
    paintCastle(g, r); grade(g, 0, 0, AW, AH);
    statue = thing(SX - 58, SY - 150, SX + 59, SY + 32, SY + 26, () => {}); paintStatue(null);
    for (const t of things) { t.w = t.cv.width; t.h = t.cv.height; } things.sort((a, b) => a.base - b.base); buildLive();
  }

  return { AW, AH, FOOT, SX, SY, FLAT, CX, CY, CW, CH, build, frame, Lv, things, solids, doors, drawWall, drawLight, drawSmokes, setBest: paintStatue, setPlate, get ground() { return ground; } };
})();
