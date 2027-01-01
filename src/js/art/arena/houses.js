/* art/arena/houses.js: the timbered houses (part of ArenaArt) */

  /* ---------- houses with timber frames, in scale with the knights (a door is a little lower than a plume) ---------- */
  const PL = { wall: '#cdbd97', l: '#ddcfac', d: '#ae9d7a', dd: '#8f7f61' };
  const beam = (x, y, w, h) => { rect(x, y, w, h, WOOD[1]); if (w > h) { rect(x, y, w, 1, WOOD[3]); rect(x, y + h - 1, w, 1, WOOD[0]); } else { rect(x, y, 1, h, WOOD[3]); rect(x + w - 1, y, 1, h, WOOD[0]); } };
  const brace = (x0, y0, x1, y1) => { line(x0, y0, x1, y1, WOOD[1], 3); line(x0 - 1, y0, x1 - 1, y1, WOOD[2]); };
  function storey(x, y, w, h, r, posts) {         // plaster between dark beams; y = its foot, posts: where they stand (0..1)
    rect(x, y - h, w, h, PL.wall); for (let i = 0; i < (w * h) / 22; i++) { const k = r(); rect(x + r() * w, y - h + r() * h, k < 0.3 ? 3 : 1, 1, k < 0.6 ? PL.d : PL.l); }
    for (let k = 0; k < h; k++) for (let i = 0; i < 16; i++) if (bay(x + w - i, y - k) < (16 - i) / 20) dot(x + w - 1 - i, y - 1 - k, PL.d);
    for (let i = 0; i < 7; i++) for (let xx = 0; xx < w; xx++) if (bay(xx, i) < (7 - i) / 7) dot(x + xx, y - h + 4 + i, i < 3 ? PL.dd : PL.d);
    for (const p of posts) beam(Math.round(x + p * (w - 4)), y - h, 4, h);
    beam(x, y - h, w, 4); beam(x, y - 4, w, 4);
  }
  function footing(x, by, w, r) {                 // the stone foot of a house
    rect(x, by - 9, w, 9, STONE[1]); for (let row = 0; row < 2; row++) for (let k = row ? -5 : 0; k < w;) { const bw = 8 + ((r() * 6) | 0), a = Math.max(0, k), b = Math.min(w, k + bw - 1); if (b > a) { rect(x + a, by - 9 + row * 5, b - a, 4, STONE[2 + ((r() * 2.4) | 0)]); rect(x + a, by - 9 + row * 5, b - a, 1, STONE[4]); } k += bw; }
  }
  function pane(x, y, w, h, shut, box_, r) {      // a lit window with leaded panes, shutters and maybe a flower box
    if (shut) for (const sx of [x - 7, x + w + 2]) { rect(sx, y - 1, 5, h + 2, mix(shut, '#1c1210', 0.45)); rect(sx, y - 1, 4, h + 1, shut); rect(sx, y - 1, 1, h + 1, mix(shut, '#f0d8a0', 0.35)); for (let k = 2; k < h; k += 3) rect(sx + 1, y + k, 3, 1, mix(shut, '#1c1210', 0.35)); }
    rect(x - 2, y - 2, w + 4, h + 4, WOOD[1]); rect(x - 2, y - 2, w + 4, 1, WOOD[3]); rect(x, y, w, h, '#d99a44'); rect(x, y, w, Math.ceil(h * 0.55), '#eab866'); rect(x + 1, y + 1, Math.ceil(w / 2) - 2, 3, '#fbe0a0'); rect(x, y + h - 2, w, 2, '#b9762f');
    rect(x + (w >> 1), y, 1, h, WOOD[1]); for (let k = 5; k < h; k += 5) rect(x, y + k, w, 1, WOOD[1]); rect(x - 3, y + h + 2, w + 6, 2, WOOD[3]); rect(x - 3, y + h + 4, w + 6, 1, WOOD[0]);
    if (box_) { rect(x - 2, y + h + 3, w + 4, 5, WOOD[2]); rect(x - 2, y + h + 3, w + 4, 1, WOOD[3]); rect(x - 2, y + h + 1, w + 4, 2, '#4d5a30'); flowers(x - 2, y + h - 2, w + 4, 4, w * 1.1, r); }
  }
  function door(x, y, w, h) {                     // planks, iron bands, a step in front
    rect(x - 4, y - h - 2, w + 8, h + 2, WOOD[1]); rect(x - 4, y - h - 2, w + 8, 1, WOOD[3]); rect(x - 4, y - h - 2, 1, h, WOOD[3]); rect(x - 1, y - h + 1, w + 2, h - 1, WOOD[0]);
    rect(x, y - h + 2, w, h - 2, '#6d4a31'); rect(x + 1, y - h + 1, w - 2, 1, '#6d4a31'); for (let k = 0; k < w; k += 5) { rect(x + k, y - h + 2, 1, h - 2, '#4a3020'); rect(x + k + 1, y - h + 2, 1, h - 2, '#81593c'); }
    for (const k of [8, h - 11]) { rect(x, y - h + k, w - 3, 2, IRON[1]); dot(x + 2, y - h + k, '#8a8078'); dot(x + w - 5, y - h + k, '#8a8078'); } rect(x + w - 5, y - (h >> 1), 2, 3, '#c9a24e');
    rect(x - 6, y - 1, w + 12, 4, STONE[4]); rect(x - 6, y - 1, w + 12, 1, STONE[5]); rect(x - 6, y + 2, w + 12, 1, STONE[1]);
  }
  /* roof tiles in rows with rounded ends; f0 / f1 give the upper and lower edge per column. along: the rows run away from us (else across) */
  function tiles(xa, xb, f0, f1, cols, l0, along, ax) {
    const rh = 6, tw = 8;
    for (let x = xa; x < xb; x++) { const ya = Math.round(f0(x)), yb = Math.round(f1(x)); for (let y = ya; y < yb; y++) {
      const d = along ? Math.abs(x + 0.5 - ax) : y - ya, e = along ? y - Math.round(f1(x)) + 800 : x - xa + 80, row = Math.floor(d / rh), v = Math.floor(d - row * rh), q = e + (row % 2) * (tw / 2), i = Math.floor(q / tw), u = Math.floor(q - i * tw);
      let k = Math.round(l0 * 4 + (hash(row * 53 + i * 7 + xa) - 0.5) * 1.5); if (v === rh - 1 || (v === rh - 2 && (u === 0 || u === tw - 1))) k -= 2; else if (v === 0) k -= 1; else if (v === rh - 3 && u > 1 && u < tw - 2) k += 1;
      dot(x, y, cols[clamp(k, 0, 4)]);
    } }
  }
  function straw(xa, xb, f0, f1, l0, r) {         // thatch: long straws, two trimmed layers
    for (let x = xa; x < xb; x++) { const ya = Math.round(f0(x)), yb = Math.round(f1(x)), lay = ya + ((yb - ya) * 0.46 | 0) + (x % 7 < 3 ? 1 : 0); for (let y = ya; y < yb; y++) { const e = y < lay ? lay - y : yb - y; dot(x, y, tone(THATCH, l0 + (hash(x * 3 + Math.floor((y + hash(x) * 9) / 7) * 17) - 0.5) * 0.55 - (e < 3 ? 0.34 : e < 6 ? 0.12 : 0) + (y - ya < 3 ? 0.12 : 0), x, y)); } }
  }
  function houseFront(x, by, w, o, r) {           // the gable looks at us, the ridge runs away from us
    const g = 46, u = 32, ov = 5, gh = Math.round(w * 0.38), dp = 34, y1 = by - g, y2 = y1 - u, ax = x + w / 2, ay = y2 - gh, hw = w / 2 + ov + 5, up = (X) => ay - 4 + (Math.abs(X + 0.5 - ax) / hw) * (gh + 8), RO = o.thatch ? THATCH : TILE;
    const roof = (xa, xb, l) => (o.thatch ? straw(xa, xb, (X) => up(X) - dp, up, l, r) : tiles(xa, xb, (X) => up(X) - dp, up, TILE, l, true, ax));
    roof(Math.round(ax - hw), Math.round(ax), 0.74); roof(Math.round(ax), Math.round(ax + hw), 0.34); rect(ax - 2, ay - 4 - dp, 4, dp, RO[3]); rect(ax - 2, ay - 4 - dp, 1, dp, RO[4]); rect(ax + 2, ay - 4 - dp, 1, dp, RO[0]);
    storey(x, by, w, g, r, [0, 0.36, 1]); footing(x + 1, by, w - 2, r); brace(x + w - 6, by - 10, x + w - 18, by - g + 5);
    for (let k = 4; k < w; k += 14) { rect(x + k, y1, 5, 5, WOOD[2]); rect(x + k, y1 + 4, 5, 1, WOOD[0]); }
    storey(x - ov, y1, w + ov * 2, u, r, [0, 0.33, 0.67, 1]); brace(x - ov + 5, y1 - 5, x - ov + 14, y2 + 5); brace(x + w + ov - 5, y1 - 5, x + w + ov - 14, y2 + 5);
    for (let y = ay; y < y2; y++) { const h = ((y - ay) / gh) * (w / 2 + ov); for (let X = Math.round(ax - h); X < ax + h; X++) dot(X, y, tone([PL.dd, PL.d, PL.wall, PL.l], 0.66 - ((X - ax) / w) * 0.5 - (y - ay < 5 ? 0.3 : 0), X, y)); }
    beam(ax - 2, ay + 3, 4, gh - 3); brace(ax - w * 0.27, y2 - 1, ax - 3, ay + gh * 0.42); brace(ax + w * 0.27, y2 - 1, ax + 3, ay + gh * 0.42);
    line(x - ov - 5, y2 + 4, ax, ay - 1, WOOD[1], 4); line(x - ov - 5, y2 + 2, ax, ay - 3, WOOD[3]); line(x + w + ov + 4, y2 + 4, ax, ay - 1, WOOD[0], 4); line(x + w + ov + 4, y2 + 2, ax, ay - 3, WOOD[1]); rect(ax - 1, ay - 11, 3, 9, WOOD[2]); rect(ax - 1, ay - 11, 1, 9, WOOD[3]);
    pane(Math.round(ax - 6), Math.round(y2 - gh * 0.42), 11, 13); pane(x + 8, y1 - 24, 13, 15, o.shut); pane(x + w - 22, y1 - 24, 13, 15, o.shut); pane(Math.round(ax - 7), y1 - 24, 13, 15);
    door(x + (o.door || 12), by, 21, 36); pane(x + w - 44, by - 34, 20, 15, o.shut, true, r);
  }
  function houseSide(x, by, w, o, r) {            // the eaves look at us: a broad roof
    const wh = 46, rh = 56, y1 = by - wh, f1 = () => y1 + 7, f0 = () => y1 - rh, RO = o.thatch ? THATCH : TILE, lift = (X) => (o.thatch ? Math.round(Math.pow(Math.abs((X - x - w / 2) / (w / 2 + 8)), 6) * 5) : 0);
    storey(x, by, w, wh, r, o.posts); footing(x + 1, by, w - 2, r);
    if (o.thatch) straw(x - 8, x + w + 8, (X) => f0() + lift(X), (X) => f1() + lift(X) * 0.4, 0.62, r); else tiles(x - 8, x + w + 8, f0, f1, TILE, 0.62, false);
    rect(x - 8, y1 - rh - 3, w + 16, 4, RO[2]); rect(x - 8, y1 - rh - 3, w + 16, 1, RO[4]); for (let k = 0; k < w + 16; k += 9) rect(x - 8 + k, y1 - rh - 3, 1, 4, RO[1]);
    rect(x - 7, y1 + 7, w + 14, 3, 'rgba(34,20,30,0.55)'); rect(x - 5, y1 + 10, w + 10, 3, 'rgba(34,20,30,0.25)');
    const cx = x + o.chim, cy = y1 - rh - 20; courses(cx, cy, cx + 15, cy + 42, 5, 0.56, r); rect(cx, cy, 2, 42, STONE[4]); rect(cx + 12, cy, 3, 42, STONE[1]); rect(cx - 2, cy - 5, 19, 6, STONE[4]); rect(cx - 2, cy - 5, 19, 1, STONE[5]); rect(cx + 2, cy - 4, 11, 3, '#241b18');
    smokes.push({ x: cx + 7, y: cy - 5, base: by });
    if (o.dormer) {
      const dx = x + o.dormer, dy = y1 - 6, W = 26, m = dx + W / 2; rect(dx, dy - 22, W, 22, PL.wall); beam(dx, dy - 22, 3, 22); beam(dx + W - 3, dy - 22, 3, 22); beam(dx, dy - 3, W, 3); pane(dx + 7, dy - 18, 12, 13);
      for (let k = 0; k < 17; k++) { const y = dy - 21 - k; rect(dx - 5 + k, y - 13, 1, 14, RO[k % 5 === 4 ? 2 : 3]); rect(dx + W + 4 - k, y - 13, 1, 14, RO[k % 5 === 4 ? 0 : 1]); } rect(m - 1, dy - 51, 2, 14, RO[4]); line(dx - 5, dy - 20, m, dy - 38, WOOD[1], 2); line(dx + W + 4, dy - 20, m, dy - 38, WOOD[0], 2);
      poly([dx + 2, dy - 22, m, dy - 34, dx + W - 2, dy - 22], PL.d);
    }
    door(x + o.door, by, 21, 36); for (const p of o.panes) pane(x + p, by - 33, 15, 15, o.shut, p === o.panes[0], r);
  }
