/* art/arena/basics.js: ArenaArt begins here: colours of the castle square, helpers for painting */

/* =====================================================================
   ARENA ART — the castle square where the players meet, seen from higher
   up than the fights: the ground is an area, and things further up are
   further away. Everything that stands still is painted once: the ground
   with the castle wall, and one picture for each thing that people can
   walk behind. Flags, flames, smoke, awnings and birds move every frame.
   The walking knights are small picture sheets, one per look: from the
   side (the rig of art/people/figure.js), from the front and from behind.
   ===================================================================== */
const ArenaArt = (() => {
  const AW = 1000, AH = 560, FOOT = 190;         // size of the place; FOOT: where the castle wall meets the ground
  const R2 = Math.PI * 2, SX = 500, SY = 352, FLAT = 0.58;   // the statue, and how flat a circle on the ground looks from this camera
  const WOOD = ['#33261b', '#4f3c2c', '#664f3a', '#806649', '#9c8160'];
  const STONE = ['#3d3b45', '#56535c', '#706c71', '#8a8583', '#a49d95', '#c2b8a6'];
  const SLATE = ['#29313d', '#384352', '#4b5868', '#61707f', '#808d97'];
  const TILE = ['#47221b', '#673226', '#82422f', '#9a563b', '#b36f4b'];
  const THATCH = ['#54422a', '#725c39', '#8d7447', '#a58a57', '#c0a56f'];
  const IRON = ['#1d1a1a', '#332e2d', '#4d4745'];
  const SHADE = 'rgba(38,22,48,0.36)';           // the long evening shadows
  const things = [], solids = [], torches = [], flags = [], smokes = [], banners = [], perches = [];
  let ground = null, statue = null, built = false;

  /* ---------- small painting helpers ---------- */
  /* a tone from a ramp (dark .. light), dithered between two neighbours like the skies */
  const tone = (cols, l, x, y) => cols[clamp(Math.floor(l * (cols.length - 1) + bay(x & 3, y & 3)), 0, cols.length - 1)];
  function noise2(seed, cell) {
    const g = [], r = rng(seed); for (let i = 0; i < 4096; i++) g.push(r());
    const at = (i, j) => g[((j & 63) << 6) | (i & 63)];
    return (x, y) => { x /= cell; y /= cell; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v); };
  }
  function segDist(px, py, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(px - x0 - dx * t, py - y0 - dy * t); }
  /* the low sun: warm light from the upper left, a cooler shade towards the lower right */
  function grade(c, x0, y0, w, h) {
    const g = c.createLinearGradient(-x0, -y0, AW * 0.9 - x0, AH * 1.25 - y0);
    g.addColorStop(0, 'rgba(255,192,112,0.17)'); g.addColorStop(0.5, 'rgba(240,164,92,0.10)'); g.addColorStop(1, 'rgba(58,38,88,0.20)');
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  }
  /* a thing people can walk behind and in front of: painted in world coordinates into its own small canvas, sorted by its foot */
  function thing(x0, y0, x1, y1, base, paint, o) {
    const cv = mkCanvas(x1 - x0, y1 - y0), c = cv.getContext('2d'); spr(c, -x0, -y0, 1); paint(c); grade(c, x0, y0, cv.width, cv.height);
    const t = Object.assign({ cv, x: x0, y: y0, base, a: 1 }, o); things.push(t); return t;
  }
  const box = (x0, y0, x1, y1) => solids.push({ x0, y0, x1, y1 }), round = (x, y, rx, ry) => solids.push({ x, y, rx, ry });
  const cast = [];                                // shadows on the ground: [flat list of points]
  const shadow = (...p) => cast.push(p);
