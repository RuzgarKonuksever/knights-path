/* art/arena/posts.js: the sign posts on the square, where people trade and get their gifts (part of ArenaArt) */

  /* ---------- two sign posts near the gate, where everybody comes past: on the left people trade, on the right waits the gift of the day ----------
     doors: the spot right in front of each post where a knight stands; gate: inside the castle gate, under its arch; statue: before the golden plate, so far off that your own name does not hide it */
  const doors = { trade: [320, 260], gift: [680, 260], gate: [SX, FOOT - 2], statue: [SX, 412] };
  function sign(x, by, field, dark, paint, o) {   // a stout post with a big board; x: its middle, by: its foot. Only the foot is in the way
    const W = 45, H = 37, bx = x - 22, y = by - 90, m = y + H;
    round(x, by - 1, 5, 3.5); shadow(x, by - 3, x + 46, by + 4, x + 47, by + 8, x, by + 1); shadow(x + 20, by + 5, x + 65, by + 5, x + 94, by + 10, x + 49, by + 10);
    thing(bx - 3, y - 8, bx + W + 3, by + 3, by, () => {
      rect(x - 6, by - 4, 12, 6, STONE[3]); rect(x - 6, by - 4, 12, 1, STONE[5]); rect(x + 3, by - 3, 3, 5, STONE[2]); rect(x - 1, by - 3, 1, 5, STONE[2]);
      for (const s of [-1, 1]) { line(x + s * 3, m + 11, x + s * 13, m, WOOD[0], 4); line(x + s * 3 - 1, m + 10, x + s * 13 - 1, m, WOOD[2], 2); }
      rect(x - 3, y - 5, 6, by - y + 2, WOOD[2]); rect(x - 3, y - 5, 1, by - y + 2, WOOD[4]); rect(x + 1, y - 5, 2, by - y + 2, WOOD[1]); for (let k = 0; k < 5; k++) rect(x - 1 + (k & 1), m + 6 + k * 11, 1, 5, WOOD[1]); rect(x - 4, y - 7, 8, 3, WOOD[3]); rect(x - 4, y - 7, 8, 1, WOOD[4]);
      rect(bx - 1, y - 1, W + 2, H + 2, WOOD[0]); rect(bx, y, W, H, WOOD[3]); rect(bx, y, W, 1, '#c9a878'); rect(bx, y, 1, H, WOOD[4]); rect(bx, y + H - 1, W, 1, WOOD[1]); rect(bx + W - 1, y + 1, 1, H - 1, WOOD[1]); for (const k of [12, 27]) { rect(bx + k, y + 1, 5, 1, WOOD[4]); rect(bx + k + 3, y + H - 2, 6, 1, WOOD[2]); }
      rect(bx + 3, y + 3, W - 6, H - 6, WOOD[0]); rect(bx + 4, y + 4, W - 8, H - 8, field); rect(bx + 4, y + 4, W - 8, 1, dark); rect(bx + 4, y + 4, 1, H - 8, dark);
      for (const [i, j] of [[1, 1], [W - 3, 1], [1, H - 3], [W - 3, H - 3]]) { rect(bx + i, y + j, 2, 2, '#b98a3a'); dot(bx + i, y + j, '#ffe3a0'); }
      paint(bx + 7, y + 6, dark);
    }, Object.assign({ fade: true }, o));
  }
  const ARROW = ['.............AAAAA', '..........AAAAAAAAAAA', '........AAAAAAAAAAAAAAA', '.......AAAAAAAAAAAAAAAAA', '......AAAAAAAAAAAAAAAAAAA', '.....AAAAAAAA.....AAAAAAAA', '.....AAAAAA.........AAAAAA', '....AAAAAA...........AAAAAA', '....AAAAA.........AAAAAAAAAAAAA', '...................AAAAAAAAAAA', '....................AAAAAAAAA', '.....................AAAAAAA', '......................AAAAA', '.......................AAA', '........................A'];
  function swap(x, y, dark) {                     // two arrows that go round: one thing goes, the other one comes
    const at = (i, j) => (ARROW[j] || '')[i] === 'A', both = (f) => { for (let j = 0; j < 15; j++) for (let i = 0; i < 31; i++) if (at(i, j)) { f(i, j, 0, at(i, j - 1), at(i, j + 1)); f(30 - i, 24 - j, 1, at(i, j + 1), at(i, j - 1)); } };
    both((i, j) => rect(x + i + 1, y + j + 1, 1, 2, dark)); both((i, j, k, up, low) => dot(x + i, y + j, k ? (up ? low ? '#dfe9e2' : '#a9bdb9' : '#ffffff') : up ? low ? '#f0b942' : '#c4862a' : '#ffe9a2'));
  }
  function chest(x, y, dark) {                    // a treasure chest with a line of light under its lid
    const O = '#23120b', G = ['#8a5a1c', '#c98b2c', '#f4c04a', '#ffe9a2'], B = ['#5e3218', '#86491f', '#ad6a30', '#d08f4c'], lid = [5, 3, 2, 1, 1]; y++;
    rect(x + 2, y + 2, 31, 23, dark);
    for (let j = 0; j < 10; j++) { const e = lid[j] || 0; rect(x + e, y + j, 31 - e * 2, 1, O); if (j) { rect(x + e + 1, y + j, 29 - e * 2, 1, B[j < 2 ? 3 : j < 5 ? 2 : j < 8 ? 1 : 0]); for (const k of [e + 1, 26 - e]) { rect(x + k, y + j, 4, 1, G[j < 3 ? 3 : 2]); dot(x + k + 3, y + j, G[1]); } } }
    rect(x, y + 9, 31, 15, O); rect(x + 1, y + 8, 29, 2, G[2]); rect(x + 1, y + 8, 29, 1, G[3]); rect(x + 1, y + 10, 29, 2, '#fff8d2');
    rect(x + 1, y + 12, 29, 11, B[1]); rect(x + 1, y + 12, 29, 1, G[1]); rect(x + 1, y + 13, 29, 2, B[2]); rect(x + 1, y + 17, 29, 1, B[0]); rect(x + 1, y + 18, 29, 2, B[2]); rect(x + 1, y + 22, 29, 1, B[0]);
    for (const k of [1, 26]) { rect(x + k, y + 12, 4, 11, G[2]); rect(x + k, y + 12, 1, 11, G[3]); rect(x + k + 3, y + 12, 1, 11, G[1]); }
    rect(x + 11, y + 7, 9, 10, O); rect(x + 12, y + 7, 7, 9, G[2]); rect(x + 12, y + 7, 7, 1, G[3]); rect(x + 12, y + 7, 1, 9, G[3]); rect(x + 18, y + 8, 1, 8, G[1]); rect(x + 14, y + 10, 3, 2, O); rect(x + 15, y + 12, 1, 2, O);
  }
