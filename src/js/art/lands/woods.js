/* art/lands/woods.js: the woods up close: big trunks, the autumn oak, bushes */

/* ---------- the woods up close: big trunks, the autumn oak, bushes ---------- */
function oak(x, by, s, q, r) {
  poly([x - 9 * s, by, x - 4 * s, by - 14 * s, x - 3 * s, by - 52 * s, x + 3 * s, by - 52 * s, x + 4 * s, by - 14 * s, x + 10 * s, by], q.bark);
  rect(x - 4 * s, by - 50 * s, 2, 38 * s, q.barkL); rect(x + 2 * s, by - 48 * s, 2, 44 * s, q.barkD);
  for (let i = 0; i < 12; i++) rect(x - 3 * s + r() * 6 * s, by - 48 * s + r() * 40 * s, 1, 3 + r() * 6, q.barkD);
  line(x - 1, by - 42 * s, x - 28 * s, by - 64 * s, q.bark, 3); line(x + 1, by - 46 * s, x + 26 * s, by - 70 * s, q.bark, 3); line(x, by - 48 * s, x - 4 * s, by - 88 * s, q.bark, 3);
  line(x - 18 * s, by - 56 * s, x - 34 * s, by - 58 * s, q.bark, 2); line(x + 16 * s, by - 60 * s, x + 36 * s, by - 58 * s, q.bark, 2);
  const B = [[-28, -72, 15], [-10, -88, 17], [12, -84, 17], [31, -70, 14], [-16, -62, 12], [12, -64, 13], [0, -100, 11], [-33, -58, 9], [37, -56, 9], [23, -96, 10], [-24, -94, 9]];
  const cx = x, cy = by - 78 * s, R = 46 * s, inside = (px, py) => B.some((b) => Math.hypot(px - x - b[0] * s, py - by - b[1] * s) < b[2] * s);
  for (const b of B) disc(x + b[0] * s, by + b[1] * s, b[2] * s, q.leafDD);
  for (let i = 0; i < 2600; i++) {
    const b = B[(r() * B.length) | 0], a = r() * 6.283, d = Math.sqrt(r()) * b[2] * s * 1.08, px = x + b[0] * s + Math.cos(a) * d, py = by + b[1] * s + Math.sin(a) * d;
    const gl = (-(px - cx) * 0.55 - (py - cy) * 0.85) / R, lo = (-Math.cos(a) * 0.5 - Math.sin(a) * 0.8) * (d / (b[2] * s)), l = gl * 0.68 + lo * 0.32 + (r() - 0.5) * 0.4;
    const col = l > 0.5 ? q.leafL : l > 0.12 ? q.leaf : l > -0.3 ? q.leafD : q.leafDD;
    rect(px, py, r() < 0.6 ? 2 : 1, 1, col);
  }
  for (let i = 0; i < 70; i++) { const px = cx - R * 0.8 + r() * R, py = cy - R * 0.6 + r() * R * 0.7; if (inside(px, py)) dot(px, py, q.leafX); }
  for (let i = 0; i < 40; i++) { const px = cx + (r() - 0.5) * R * 2.2, py = cy + (r() - 0.3) * R * 1.4; if (!inside(px, py) && inside(px + 2, py + 2)) dot(px, py, q.leafD); }
}
function undergrowth(P, q, r) {
  for (let x = 4; x < P - 4; x += 9 + r() * 20) {
    const k = r(), sz = 6 + r() * 7, seed = (r() * 1e6) | 0;
    for (const off of [-P, 0, P]) {
      const xx = x + off, rr = rng(seed);
      if (k < 0.42) fern(xx, 300, sz, q.fern);
      else if (k < 0.8) for (let i = 0; i < 7; i++) line(xx + i - 3, 300, xx + (i - 3) * 1.7, 300 - 3 - rr() * sz * 0.8, i % 2 ? q.grass[0] : q.grass[1]);
      else {
        const pal = rr() < 0.4 ? q.shrubA : q.shrub, R = sz * 0.6;
        disc(xx, 300 - R * 0.7, R, pal[0]);
        for (let i = 0; i < R * 10; i++) { const a = Math.PI + rr() * Math.PI, d = Math.sqrt(rr()) * R; dot(xx + Math.cos(a) * d, 300 - R * 0.7 + Math.sin(a) * d * 0.9, pal[a > Math.PI * 1.5 || rr() < 0.3 ? 1 : 2]); }
      }
    }
  }
}
function layForestNear(o) {
  const P = o.P, L = layer(P, SKY_Y0, 302), r = rng(o.seed), dk = !!o.dark;
  const q = dk ? { bark: '#221d19', barkL: '#2e2721', barkD: '#181512', needle: ['#121718', '#181e20', '#1f2628'],
    leafDD: '#24170f', leafD: '#2f1f15', leaf: '#3f2a1c', leafL: '#523825', leafX: '#5e4a2c',
    fern: ['#161c18', '#1c241f'], grass: ['#1a211c', '#222a24'], shrub: ['#161c19', '#1c231f', '#232b26'], shrubA: ['#24170f', '#2f1f15', '#3f2a1c'] }
    : { bark: '#3a332b', barkL: '#4e463a', barkD: '#29241e', needle: ['#2a342f', '#34403a', '#425046'],
    leafDD: '#4e2c1c', leafD: '#6b3d24', leaf: '#8c5430', leafL: '#ab7340', leafX: '#b79650',
    fern: ['#2f3a2c', '#3b4835'], grass: ['#46523a', '#56624a'], shrub: ['#34402f', '#45523c', '#56634a'], shrubA: ['#5e3620', '#7a4628', '#94603a'] };
  q.needle.trunk = q.bark;
  for (const [x, h] of [[110, 198], [790, 176]]) for (const off of [-P, 0, P]) pine(x + off, 300, h, q.needle, rng(o.seed + x), true);
  oak(470, 300, 1.2, q, r);
  undergrowth(P, q, r);
  return done(L, o);
}
