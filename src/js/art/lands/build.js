/* art/lands/build.js: puts the layers of each land together (BUILD) and keeps the last ones */

/* ---------- building a land (cached) ---------- */
const BUILD = {
  forest: () => [
    layMountains({ P: 720, base: 258, amp: 80, seed: 3, f: 0.05, pal: { body: '#8a9695', light: '#a1aaa5', rim: '#b8bdb3', haze: '#b2b7ac' } }),
    layFog({ P: 512, y0: 222, y1: 262, col: '#c4c7bb', a: 0.6, f: 0.09, drift: 2, seed: 5 }),
    layPines({ P: 640, base: 266, hMin: 16, hMax: 40, gap: 6, seed: 7, f: 0.15, pal: ['#6a7973', '#73827a', '#82907e'] }),
    layFog({ P: 512, y0: 244, y1: 280, col: '#bfc2b5', a: 0.55, f: 0.22, drift: 3, seed: 9 }),
    layPines({ P: 720, base: 286, hMin: 42, hMax: 90, gap: 18, seed: 11, f: 0.36, detail: true, pal: ['#3c4842', '#49564e', '#5c685a'], trunk: '#372d27', autumn: ['#6b432b', '#845533', '#9d6b3c'] }),
    layFog({ P: 512, y0: 266, y1: 300, col: '#c9cabd', a: 0.5, f: 0.5, drift: 6, seed: 13 }),
    layForestNear({ P: 900, seed: 17, f: 0.72 })
  ],
  village: () => [
    layHills({ P: 900, base: 258, amp: 38, bottom: 272, seed: 19, f: 0.035, trees: 0,
      pal: { body: '#8f8584', light: '#9a8f8a', rim: '#a99a8f', haze: '#c9a27e', tree: '#8f8584', treeL: '#8f8584' } }),
    layHills({ P: 800, base: 266, amp: 24, bottom: 274, seed: 21, f: 0.07, trees: 70, spire: { x: 520 },
      pal: { body: '#857767', light: '#958573', rim: '#a8937b', haze: '#bf9a78', tree: '#6f6457', treeL: '#7d7262' } }),
    layFog({ P: 512, y0: 244, y1: 274, col: '#d1a780', a: 0.45, f: 0.1, drift: 2, seed: 23 }),
    layVillageMid({ P: 960, seed: 25, f: 0.3 }),
    layVillageNear({ P: 900, seed: 27, f: 0.64 })
  ],
  keep: () => [
    layMountains({ P: 760, base: 258, amp: 96, seed: 31, f: 0.04, pal: { body: '#262e3c', light: '#313b4b', rim: '#465166', haze: '#2c3545', snow: '#7d8695', snowD: '#596271' } }),
    layFog({ P: 512, y0: 222, y1: 262, col: '#2e3848', a: 0.55, f: 0.08, drift: 2, seed: 33 }),
    layCastleFar({ P: 800, seed: 35, f: 0.16, pal: { body: '#1e2532', light: '#2a3243', win: '#c98f4a', roof: '#1b212c' } }),
    layFog({ P: 512, y0: 250, y1: 284, col: '#2b3444', a: 0.5, f: 0.26, drift: 3, seed: 37 }),
    layKeepMid({ P: 880, seed: 39, f: 0.38 }),
    layKeepWall({ P: 640, seed: 41, f: 0.74 })
  ],
  frost: () => [
    layMountains({ P: 760, base: 256, amp: 120, seed: 71, f: 0.04, pal: { body: '#7f8b9b', light: '#97a3b2', rim: '#b4bfcb', haze: '#a9b5c2', snow: '#e8edf2', snowD: '#c6cfd9' } }),
    layFog({ P: 512, y0: 222, y1: 262, col: '#c4ccd4', a: 0.55, f: 0.07, drift: 4, seed: 73 }),
    layMountains({ P: 640, base: 272, amp: 62, seed: 75, f: 0.12, pal: { body: '#5e6a78', light: '#74808e', rim: '#97a2ae', haze: '#a2adb9', snow: '#dfe6ec', snowD: '#b5c0cb' } }),
    layPines({ P: 640, base: 276, hMin: 14, hMax: 34, gap: 8, seed: 77, f: 0.2, pal: ['#3e4c56', '#4f5e68', '#dfe7ec'] }),
    layFog({ P: 512, y0: 252, y1: 288, col: '#ccd4db', a: 0.5, f: 0.26, drift: 7, seed: 79 }),
    layPines({ P: 720, base: 290, hMin: 40, hMax: 84, gap: 24, seed: 81, f: 0.4, detail: true, pal: ['#26343a', '#344349', '#dfe8ee'], trunk: '#3a302a' }),
    layFog({ P: 512, y0: 270, y1: 302, col: '#d8dfe5', a: 0.45, f: 0.55, drift: 10, seed: 83 }),
    layRocks({ P: 820, seed: 85, f: 0.72, base: 300, n: 6, pal: { body: '#5a606b', light: '#7c838e', dark: '#3e434c', cap: '#eef3f6', capD: '#c2ccd6' } })
  ],
  icecave: () => [
    layCave({ P: 800, seed: 91, f: 0.06, top: 40, bot: 268, roof: 96, spikes: 26, crystals: 9, wall: true,
      pal: { body: '#16222e', light: '#1e2e3c', dark: '#0f1820', ice: '#3e6a82', iceL: '#6aa0b8', glow: '#bff0ff', halo: '#24465a' } }),
    layFog({ P: 512, y0: 214, y1: 262, col: '#30566c', a: 0.45, f: 0.1, drift: 2, seed: 93 }),
    layIcePillars({ P: 760, seed: 95, f: 0.26, n: 4, pal: { body: '#2a4a5e', light: '#5a8aa2', dark: '#1e3646', ice: '#3e6a82', iceL: '#8cc0d6' } }),
    layFog({ P: 512, y0: 250, y1: 290, col: '#3c6a80', a: 0.4, f: 0.3, drift: 3, seed: 97 }),
    layCave({ P: 900, seed: 99, f: 0.62, top: 56, bot: 304, roof: 78, spikes: 16, long: 46, wide: 7, floor: 7, crystals: 5,
      pal: { body: '#0e161e', light: '#1c2a36', dark: '#0a1016', ice: '#5a8ea6', iceL: '#a8d8ea', glow: '#d8f6ff', halo: '#2a5066' } })
  ],
  crypt: () => [
    layCrypt({ P: 720, seed: 101, f: 0.12, kind: 'far', pal: { body: '#1e1b24', light: '#26222c', dark: '#16141a', deep: '#0e0c12' } }),
    layFog({ P: 512, y0: 236, y1: 284, col: '#2a2632', a: 0.5, f: 0.2, drift: 2, seed: 103 }),
    layCrypt({ P: 800, seed: 105, f: 0.36, kind: 'mid', pal: { body: '#2c2832', light: '#38343e', dark: '#221f27', deep: '#141218', bone: '#b8b09c', boneD: '#857e6e', web: '#6a6670' } }),
    layCrypt({ P: 640, seed: 107, f: 0.72, kind: 'near', pal: { stone: ['#3e3a44', '#46424c', '#38343e'], hi: '#524e58', mortar: '#26232a', dark: '#1a181e', iron: '#1e1c20' } })
  ],
  swamp: () => [
    layHills({ P: 900, base: 262, amp: 30, bottom: 274, seed: 111, f: 0.04, trees: 90,
      pal: { body: '#5c6658', light: '#66705f', rim: '#727b68', haze: '#7e8670', tree: '#4e584a', treeL: '#58624f' } }),
    layFog({ P: 512, y0: 236, y1: 274, col: '#8a927a', a: 0.6, f: 0.08, drift: 3, seed: 113 }),
    layDeadTrees({ P: 720, seed: 115, f: 0.2, base: 280, n: 9, hMin: 40, hMax: 80, pal: { bark: '#465040', barkL: '#56604c', moss: '#6e7e52' } }),
    layFog({ P: 512, y0: 256, y1: 292, col: '#7e8a72', a: 0.55, f: 0.3, drift: 5, seed: 117 }),
    layDeadTrees({ P: 860, seed: 119, f: 0.48, base: 300, n: 6, hMin: 90, hMax: 160, big: true, pal: { bark: '#2a2e24', barkL: '#3a4030', moss: '#5a6a3a' } }),
    laySwampNear({ P: 900, seed: 121, f: 0.7 })
  ],
  burning: () => [
    layMountains({ P: 760, base: 262, amp: 70, seed: 131, f: 0.04, pal: { body: '#5a3430', light: '#6a3e36', rim: '#82503e', haze: '#9a5a3e' } }),
    layFog({ P: 512, y0: 214, y1: 262, col: '#7a4232', a: 0.55, f: 0.08, drift: 3, seed: 133 }),
    layPines({ P: 640, base: 272, hMin: 16, hMax: 40, gap: 7, seed: 135, f: 0.16, pal: ['#2a1e1c', '#33241f', '#4a2e24'], fire: 0.2, fireMax: 4 }),
    layFog({ P: 512, y0: 246, y1: 286, col: '#6a3a2e', a: 0.5, f: 0.24, drift: 5, seed: 137 }),
    layPines({ P: 720, base: 290, hMin: 44, hMax: 90, gap: 22, seed: 139, f: 0.4, detail: true, pal: ['#1c1514', '#261c1a', '#3e2822'], trunk: '#1a1210', fire: 0.35, fireMax: 4 }),
    layFog({ P: 512, y0: 266, y1: 300, col: '#5a3428', a: 0.45, f: 0.55, drift: 8, seed: 141 }),
    layBurntNear({ P: 900, seed: 143, f: 0.72 })
  ],
  volcano: () => [
    layVolcano({ P: 900, seed: 151, f: 0.04 }),
    layFog({ P: 512, y0: 222, y1: 266, col: '#5a2a20', a: 0.5, f: 0.08, drift: 3, seed: 153 }),
    layMountains({ P: 700, base: 276, amp: 50, seed: 155, f: 0.14, pal: { body: '#2a2020', light: '#3a2a26', rim: '#5a3a2e', haze: '#6a3424' } }),
    layFog({ P: 512, y0: 252, y1: 288, col: '#4a2420', a: 0.45, f: 0.24, drift: 4, seed: 157 }),
    layForge({ P: 880, seed: 159, f: 0.4 }),
    layRocks({ P: 820, seed: 161, f: 0.72, base: 300, n: 8, pal: { body: '#2a2424', light: '#3e3634', dark: '#1a1616', vein: '#d0541e', veinL: '#f0a040' } })
  ],
  shadow: () => [
    layMountains({ P: 760, base: 262, amp: 96, seed: 171, f: 0.04, pal: { body: '#211a2c', light: '#2a2236', rim: '#3e3450', haze: '#2a2238' } }),
    layFog({ P: 512, y0: 222, y1: 262, col: '#2e2440', a: 0.55, f: 0.08, drift: 2, seed: 173 }),
    layCastleFar({ P: 800, seed: 175, f: 0.16, k: 1.5, pal: { body: '#1a1424', light: '#261e32', win: '#9a68c8', roof: '#16101e' } }),
    layFog({ P: 512, y0: 250, y1: 284, col: '#2a2236', a: 0.5, f: 0.26, drift: 3, seed: 177 }),
    layKeepMid({ P: 880, seed: 179, f: 0.38, q: { body: '#221c2c', light: '#2c2438', dark: '#1a1522', win: '#a070d0', roof: '#1a1422', roofL: '#342a42', banner: '#3a2450', trim: '#8a6ab0' } }),
    layKeepWall({ P: 640, seed: 181, f: 0.74, torch: 'vtorch', q: { stone: ['#3c3844', '#44404c', '#36323e'], hi: '#504c58', mortar: '#26232c', slit: '#0e0c12', iron: '#1e1c22', banner: '#3a2450', bannerD: '#2a1a3a', trim: '#8a6ab0' } })
  ],
  title: () => [
    layMountains({ P: 760, base: 264, amp: 74, seed: 51, f: 0.04, pal: { body: '#2f3547', light: '#3a4054', rim: '#4b5166', haze: '#4a4858' },
      castle: { x: 430, y: 238, k: 0.62, pal: { body: '#262b3b', light: '#353b4e', win: '#d39a52', roof: '#222737' } } }),
    layFog({ P: 512, y0: 232, y1: 270, col: '#57525f', a: 0.5, f: 0.08, drift: 2, seed: 53 }),
    layPines({ P: 640, base: 272, hMin: 18, hMax: 44, gap: 6, seed: 55, f: 0.15, pal: ['#2a3137', '#30383d', '#394245'] }),
    layFog({ P: 512, y0: 252, y1: 286, col: '#4a4652', a: 0.42, f: 0.24, drift: 3, seed: 57 }),
    layPines({ P: 720, base: 290, hMin: 48, hMax: 98, gap: 18, seed: 59, f: 0.36, detail: true, pal: ['#1c2326', '#232b2e', '#2d3638'], trunk: '#1d1916' }),
    layForestNear({ P: 900, seed: 61, f: 0.7, dark: true })
  ]
};
const BUILT = [];
function buildTheme(name) {
  const th = THEMES[name];
  if (th.L) return th;
  th.name = name; th.skyCv = genSky(th); th.starCv = th.stars ? genStars(th) : null; th.cloudL = th.clouds ? genClouds(th) : null;
  th.L = BUILD[name](); th.groundL = genGround(name, th); th.foreL = genFore(name, th);
  if (name !== 'title') {   // keep only a few painted lands in memory (each is a stack of big canvases)
    BUILT.push(name);
    for (let i = 0; BUILT.length > 3 && i < BUILT.length; i++) { const old = THEMES[BUILT[i]]; if (old === th || (G && G.th === old)) continue; old.L = old.groundL = old.foreL = old.cloudL = null; BUILT.splice(i, 1); i--; }
  }
  return th;
}
