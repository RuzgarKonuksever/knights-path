/* art/arena/square.js: market stalls, the well, trees, lanterns, barrels, benches (part of ArenaArt) */

  /* ---------- market stalls, the well, trees, lanterns, barrels ... ---------- */
  function stall(cx, by, w, o, r) {
    const x0 = Math.round(cx - w / 2), x1 = x0 + w;
    return thing(x0 - 6, by - 92, x1 + 8, by + 4, by, () => {
      rect(x0 + 5, by - 60, 3, 46, WOOD[1]); rect(x1 - 8, by - 60, 3, 46, WOOD[1]); rect(x0 + 6, by - 48, w - 12, 20, 'rgba(26,16,22,0.62)');
      rect(x0 + 2, by - 31, w - 4, 14, WOOD[3]); rect(x0 + 2, by - 31, w - 4, 1, WOOD[4]); for (let k = 5; k < 14; k += 5) rect(x0 + 2, by - 31 + k, w - 4, 1, WOOD[2]);   // the table from above
      rect(x0 + 2, by - 17, w - 4, 16, WOOD[2]); rect(x0 + 2, by - 17, w - 4, 2, WOOD[4]); for (let k = 6; k < w - 6; k += 9) rect(x0 + 2 + k, by - 15, 1, 14, WOOD[1]); rect(x0 + 2, by - 3, w - 4, 2, WOOD[1]);
      o.goods(x0 + 5, by - 18, r);
      rect(x0, by - 46, 3, 47, WOOD[2]); rect(x0, by - 46, 1, 47, WOOD[4]); rect(x1 - 3, by - 46, 3, 47, WOOD[2]); rect(x1 - 3, by - 46, 1, 47, WOOD[3]);
      const n = o.n, top = by - 87, bot = by - 44;
      for (let y = top; y < bot; y++) { const t = (y - top) / (bot - top), l = lerp(x0 + 3, x0 - 4, t), rr2 = lerp(x1 - 3, x1 + 4, t); for (let x = Math.round(l); x < rr2; x++) { const u = ((x + 0.5 - l) / (rr2 - l)) * n, i = Math.floor(u); dot(x, y, tone(i % 2 ? o.cols : CREAM, 0.88 - t * 0.36 + Math.sin((u - i) * Math.PI) * 0.2 - (x > rr2 - 9 ? 0.12 : 0) - (y < top + 2 ? -0.2 : 0), x, y)); } }
    }, { val: { x: x0 - 6, y: by - 45, w: w + 8, n: o.n, cols: o.cols }, fade: true });
  }
  const CREAM = ['#a59470', '#c4b48e', '#d9caa4', '#ebdfbf'], AWN = { red: ['#5e2721', '#7d352b', '#994537', '#b35c48'], green: ['#39482c', '#4d5e39', '#64764a', '#7f8f5e'], gold: ['#80602c', '#a17c39', '#bf984a', '#d8b566'] };
  const GOODS = {
    fruit(x, y, r) { const C = [['#a8443b', '#d07a5a'], ['#c08a34', '#e8bf62'], ['#6c7a3a', '#98a456'], ['#8a3b52', '#b8687a']]; for (let k = 0; k < 4; k++) { const bx = x + k * 21; rect(bx, y - 10, 18, 10, WOOD[1]); rect(bx + 1, y - 9, 16, 6, '#2a1e16'); for (let i = 0; i < 13; i++) { const fx = bx + 2 + r() * 13, fy = y - 9 + r() * 4; rect(fx, fy, 3, 2, C[k][0]); dot(fx, fy, C[k][1]); } rect(bx, y - 3, 18, 3, WOOD[3]); } },
    bread(x, y, r) { for (let i = 0; i < 6; i++) { const bx = x + 4 + i * 8, by = y - 7 + (i % 2) * 4; oval(bx, by, 5, 3, '#8a5a2c'); oval(bx - 0.5, by - 0.8, 4, 2, '#c48f4c'); dot(bx - 2, by - 1, '#e6bc78'); dot(bx + 1, by - 2, '#e6bc78'); } for (const cx of [x + 58, x + 70]) { oval(cx, y - 4, 6, 4, '#a8782e'); oval(cx, y - 6, 6, 3.4, '#e2be62'); poly([cx, y - 6, cx + 6, y - 7, cx + 5, y - 4], '#a8782e'); } rect(x + 74, y - 13, 5, 10, '#6a4a3a'); rect(x + 75, y - 15, 3, 2, '#8a6450'); },
    cloth(x, y, r) { const C = ['#7a4a8a', '#a8443b', '#4a6a8a', '#c9a24e', '#5d6a44']; for (let i = 0; i < 5; i++) { const bx = x + i * 12; rect(bx, y - 11, 10, 9, C[i]); rect(bx, y - 11, 10, 2, mix(C[i], '#fff0d0', 0.4)); rect(bx + 9, y - 11, 1, 9, mix(C[i], '#20140e', 0.4)); } for (const px of [66, 75]) { oval(x + px, y - 5, 4, 4.4, '#8a5a3c'); oval(x + px - 1, y - 6, 2, 2, '#b07c56'); rect(x + px - 2, y - 11, 4, 2, '#6a4430'); } }
  };
  function barrel(x, by) {
    for (let k = 0; k < 18; k++) { const hw = 6 + Math.sin((k / 18) * Math.PI) * 1.6; for (let dx = -Math.round(hw); dx < hw; dx++) dot(x + dx, by - k, tone(WOOD, 0.86 - ((dx + hw) / (hw * 2)) * 0.75 - ((dx + 20) % 4 === 0 ? 0.16 : 0), x + dx, by - k)); }
    for (const k of [4, 13]) rect(x - 7, by - k, 14, 2, IRON[2]);
    oval(x, by - 18, 6.4, 3.4, WOOD[1]); oval(x, by - 18, 5.2, 2.5, WOOD[3]); rect(x - 4, by - 19, 8, 1, WOOD[4]); rect(x - 1, by - 20, 1, 4, WOOD[2]);
  }
  function crate(x, by, w, h) { rect(x, by - h - 6, w, 7, WOOD[4]); for (let k = 2; k < 6; k += 3) rect(x, by - h - 6 + k, w, 1, WOOD[2]); rect(x, by - h, w, h, WOOD[2]); rect(x, by - h, w, 1, WOOD[3]); rect(x, by - h, 2, h, WOOD[3]); rect(x + w - 2, by - h, 2, h, WOOD[1]); rect(x, by - 2, w, 2, WOOD[1]); line(x + 2, by - 3, x + w - 3, by - h + 1, WOOD[1]); }
  function sack(x, by, r) { oval(x, by - 5, 6, 6, '#8a7550'); oval(x - 1, by - 6, 4.6, 4.8, '#b39a6c'); rect(x - 2, by - 13, 4, 3, '#b39a6c'); rect(x - 2, by - 11, 4, 1, '#6a5636'); }
  function tree(x, by, R, q, seed) {
    const cy = by - R * 1.28, r = rng(seed);
    MEADOW.push([x, by - 2, R * 1.05]); round(x, by - 3, 8, 5); shadow(x + 2, by - 3, x + R * 0.7, by - R * 0.44, x + R * 1.7, by - R * 0.34, x + R * 2.3, by + 1, x + R * 1.9, by + R * 0.33, x + R * 0.9, by + R * 0.3, x + 1, by + 3);
    return thing(x - Math.ceil(R * 1.25), Math.floor(cy - R * 1.12), x + Math.ceil(R * 1.25), by + 5, by, () => {
      poly([x - 7, by + 3, x - 4, by - R * 0.7, x + 4, by - R * 0.7, x + 5, by - 4, x + 9, by + 3, x + 3, by + 1, x, by + 4, x - 3, by + 1], q.bark); line(x - 4, by - 2, x - 3, by - R * 0.7, q.barkL, 2); for (let i = 0; i < 7; i++) rect(x - 3 + r() * 7, by - 4 - r() * R * 0.6, 1, 4, q.barkD);
      const B = [[0, -0.42, 0.62], [-0.55, -0.12, 0.5], [0.52, -0.16, 0.5], [-0.3, 0.3, 0.5], [0.34, 0.3, 0.48], [0, 0.08, 0.6], [-0.72, 0.22, 0.32], [0.76, 0.2, 0.3], [0.32, -0.6, 0.36], [-0.36, -0.58, 0.36]];
      for (const b of B) disc(x + b[0] * R, cy + b[1] * R, b[2] * R, q.dd);
      for (let i = 0; i < R * R * 1.35; i++) {
        const b = B[(r() * B.length) | 0], a = r() * R2, d = Math.sqrt(r()) * b[2] * R * 1.05, dx = b[0] * R + Math.cos(a) * d, dy = b[1] * R + Math.sin(a) * d;
        const l = ((-dx * 0.62 - dy * 0.78) / R) * 0.66 + (-Math.cos(a) * 0.55 - Math.sin(a) * 0.75) * (d / (b[2] * R)) * 0.38 + (r() - 0.5) * 0.36;
        rect(x + dx, cy + dy, r() < 0.55 ? 2 : 1, r() < 0.2 ? 2 : 1, l > 0.52 ? q.x : l > 0.24 ? q.l : l > -0.1 ? q.m : l > -0.4 ? q.d : q.dd);
      }
    }, { fade: true });
  }
  const LEAF = [{ bark: '#4a3a2b', barkL: '#6a543f', barkD: '#32261c', dd: '#343c20', d: '#47522a', m: '#5d6936', l: '#7b8044', x: '#a59f56' }, { bark: '#46362a', barkL: '#65503d', barkD: '#30241b', dd: '#4c2f1b', d: '#6d4424', m: '#8f5f30', l: '#b07f40', x: '#cfa556' }];
  function lamp(x, by) {
    round(x, by - 1, 5, 3.5); shadow(x, by - 2, x + 44, by + 5, x + 45, by + 8, x, by + 1);
    thing(x - 12, by - 56, x + 13, by + 3, by, () => {
      rect(x - 4, by - 4, 8, 5, STONE[3]); rect(x - 4, by - 4, 8, 1, STONE[5]); rect(x + 2, by - 3, 2, 4, STONE[2]); rect(x - 1, by - 44, 3, 41, WOOD[1]); rect(x - 1, by - 44, 1, 41, WOOD[3]);
      rect(x - 6, by - 53, 13, 2, IRON[1]); rect(x - 4, by - 55, 9, 2, IRON[2]); rect(x - 5, by - 51, 11, 9, '#3a2a1a'); rect(x - 4, by - 51, 9, 8, '#e8a648'); rect(x - 2, by - 50, 5, 7, '#ffe2a0'); rect(x - 5, by - 51, 1, 9, IRON[1]); rect(x + 5, by - 51, 1, 9, IRON[1]); rect(x, by - 51, 1, 9, IRON[2]); rect(x - 5, by - 43, 11, 2, IRON[1]);
    }, { lamp: [x + 0.5, by - 47, by] });
  }
  function well(x, by) {
    round(x, by - 7, 27, 16); shadow(x - 8, by - 1, x + 20, by - 14, x + 66, by - 9, x + 72, by + 3, x + 20, by + 7);
    thing(x - 32, by - 74, x + 33, by + 10, by, () => {
      const ty = by - 24, RX = 25, RY = 14;
      for (let dx = -RX; dx < RX; dx++) { const n = (dx + 0.5) / RX, a = Math.asin(n), d = Math.cos(a) * RY, lit = 0.24 + 0.66 * Math.max(0, Math.cos(a + 0.75)); for (let y = Math.round(ty + d); y < by - 7 + d; y++) { const v = y - d + 400, row = Math.floor(v / 6), q = a * RX + 90 + (row % 2) * 5, i = Math.floor(q / 10), gap = v - row * 6 < 1 || q - i * 10 < 1; dot(x + dx, y, tone(STONE, gap ? lit * 0.6 : lit + (hash(row * 17 + i) - 0.5) * 0.22, x + dx, y)); } }
      oval(x, ty, RX, RY, STONE[4]); oval(x - 0.5, ty - 0.7, RX - 1, RY - 1, STONE[5]); for (let k = 0; k < 16; k++) { const a = (k / 16) * R2; line(x + Math.cos(a) * (RX - 6), ty + Math.sin(a) * (RY - 4), x + Math.cos(a) * (RX - 1), ty + Math.sin(a) * (RY - 1), STONE[2]); }
      oval(x, ty, RX - 6, RY - 4, STONE[1]); oval(x, ty + 1.4, RX - 7, RY - 5, '#1c1a1e'); oval(x + 1, ty + 3.2, RX - 10, RY - 8, '#34505a'); rect(x - 6, ty + 2, 8, 1, '#7fa0a2');
      rect(x - 23, by - 62, 4, 40, WOOD[2]); rect(x - 23, by - 62, 1, 40, WOOD[4]); rect(x + 19, by - 62, 4, 40, WOOD[1]); rect(x + 19, by - 62, 1, 40, WOOD[3]); rect(x - 20, by - 45, 40, 3, WOOD[2]); rect(x - 5, by - 46, 10, 5, '#b39a6c'); rect(x, by - 42, 1, 8, '#b39a6c');
      rect(x - 4, by - 34, 8, 7, WOOD[2]); rect(x - 4, by - 34, 8, 1, WOOD[4]); rect(x - 4, by - 31, 8, 1, IRON[2]);
      tiles(x - 31, x + 31, () => by - 72, () => by - 50, TILE, 0.66, false); rect(x - 31, by - 73, 62, 2, TILE[4]); rect(x - 31, by - 50, 62, 2, 'rgba(34,20,30,0.6)');
    }, { fade: true });
  }
  function cart(x, by, r) {                       // a hay cart, its shafts resting on the ground
    box(x - 32, by - 18, x + 30, by - 1); shadow(x + 24, by - 20, x + 74, by - 12, x + 82, by + 4, x - 20, by + 3);
    thing(x - 40, by - 46, x + 60, by + 5, by, () => {
      rect(x - 30, by - 24, 58, 10, WOOD[1]); oval(x, by - 26, 31, 13, THATCH[1]); for (let i = 0; i < 520; i++) { const a = r() * R2, d = Math.sqrt(r()), dx = Math.cos(a) * d * 30, dy = Math.sin(a) * d * 12.5; line(x + dx, by - 27 + dy, x + dx + (r() - 0.5) * 5, by - 27 + dy + r() * 2, tone(THATCH, 0.62 - dx / 90 - dy / 40 + (r() - 0.5) * 0.5, 0, 0)); }
      rect(x - 32, by - 19, 62, 9, WOOD[2]); rect(x - 32, by - 19, 62, 1, WOOD[4]); rect(x - 32, by - 15, 62, 1, WOOD[1]); for (const k of [-32, -12, 8, 28]) rect(x + k, by - 21, 2, 12, WOOD[3]);
      line(x + 30, by - 12, x + 56, by - 1, WOOD[2], 2); line(x + 30, by - 13, x + 56, by - 2, WOOD[3]);
      for (const wx of [x - 16, x + 14]) { disc(wx, by - 7, 9, WOOD[0]); disc(wx, by - 7, 7.4, WOOD[3]); disc(wx, by - 7, 5.8, '#5a4a38'); for (let k = 0; k < 4; k++) { const a = k * 0.785; line(wx - Math.cos(a) * 6, by - 7 - Math.sin(a) * 6, wx + Math.cos(a) * 6, by - 7 + Math.sin(a) * 6, WOOD[2]); } disc(wx, by - 7, 2, WOOD[0]); }
    });
  }
  function bench(x, by) { box(x - 17, by - 8, x + 17, by); shadow(x + 16, by - 8, x + 34, by - 2, x + 34, by + 3, x - 14, by + 2); thing(x - 19, by - 16, x + 20, by + 3, by, () => { rect(x - 15, by - 7, 3, 8, WOOD[0]); rect(x + 12, by - 7, 3, 8, WOOD[0]); rect(x - 18, by - 13, 36, 7, WOOD[3]); rect(x - 18, by - 13, 36, 1, WOOD[4]); rect(x - 18, by - 10, 36, 1, WOOD[2]); rect(x - 18, by - 7, 36, 2, WOOD[1]); }); }
  function parapet(x0, x1, r) {                   // the low wall along the bottom, with bushes and flowers on it
    thing(x0, AH - 40, x1, AH, AH + 20, () => {
      for (let x = x0 + 4; x < x1; x += 13 + r() * 14) { const R = 7 + r() * 6, y = AH - 15 - r() * 4; disc(x, y, R, '#38421f'); for (let i = 0; i < R * R * 1.5; i++) { const a = r() * R2, d = Math.sqrt(r()) * R, l = -Math.cos(a) * 0.5 - Math.sin(a) * 0.8 + (r() - 0.5) * 0.8; rect(x + Math.cos(a) * d, y + Math.sin(a) * d, 2, 1, l > 0.5 ? '#8b8a4a' : l > 0 ? '#66713c' : '#4b5829'); } if (r() < 0.45) flowers(x - R * 0.7, y - R * 0.7, R * 1.4, R, 9, r); }
      rect(x0, AH - 14, x1 - x0, 7, STONE[4]); for (let x = x0; x < x1;) { const w = 14 + ((r() * 10) | 0); rect(x, AH - 14, w - 1, 6, STONE[4 + (r() < 0.5 ? 1 : 0)]); rect(x + w - 1, AH - 14, 1, 7, STONE[2]); x += w; }
      rect(x0, AH - 8, x1 - x0, 1, STONE[2]); courses(x0, AH - 7, x1, AH, 7, 0.42, r);
    });
  }
