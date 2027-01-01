/* art/lands/themes.js: the colours, the sky and the life of every land (THEMES) */

/* =====================================================================
   SCENES — Misty Woods (dawn pines + an autumn oak), Harvest Village
   (golden-dusk fields, thatched cottages, windmill), Stone Keep
   (moonlit walls, torches, light snow), the Northern Journey lands (Frozen
   Pass, Ice Caves, Haunted Crypt, Misty Swamp, Burning Forest, Volcano
   Forge, Shadow Castle) and the twilight title forest.
   Static parallax layers are painted once per land into tileable
   canvases; sails, torches, smoke and ambient life move every frame.
   ===================================================================== */
const SKY_Y0 = 30;   // top of every pre-rendered sky (world y)

const THEMES = {
  forest: {
    sky: ['#687b86', '#7d8f97', '#97a3a3', '#b2b8ad', '#c9c6b1', '#d9d0b5'], skyTop: 46, skyBot: 258,
    cel: { x: 0.3, y: 178, r: 11, col: '#f3ead1', rim: '#e2d6b6', halo: '#f1e2bb', ha: 0.5, hr: 92 },
    clouds: { y0: 62, y1: 150, col: '#c3c5ba', shade: '#adb1a8', edge: '#d0d0c3', n: 7, long: true },
    mote: '#ebe6d6', leaf: ['#9e5f2e', '#bb7f41', '#83492a', '#ad8a45'],
    gnd: { grass: '#66704a', grassL: '#7f8858', grassD: '#4c5536', soil: '#4e4032', soilL: '#63523f', soilD: '#3a2f25', stone: '#7a776d', stoneL: '#99958a', stoneD: '#57544d' },
    fern: ['#33402f', '#41503a'], amb: [['leaf', 8], ['mote', 18]], dust: '#a39885', tint: 'rgba(206,214,206,0.10)', vig: 0.22
  },
  village: {
    sky: ['#545f75', '#6c6d80', '#8a7c84', '#a9887d', '#c69b79', '#d9b17f', '#e6c58e'], skyTop: 46, skyBot: 266,
    cel: { x: 0.32, y: 240, r: 18, col: '#f5ddab', rim: '#ecc489', halo: '#f0c07e', ha: 0.6, hr: 132 },
    clouds: { y0: 62, y1: 170, col: '#cfa684', shade: '#9e7f78', edge: '#e2bd92', n: 9, long: true },
    mote: '#f0d49a', leaf: ['#a8873f', '#8f7a3a', '#b5763a'],
    gnd: { road: '#86715a', roadL: '#9c8668', roadD: '#6b5946', rut: '#6a5642', grass: '#77773f', grassL: '#8f8c50', grassD: '#5a5a33', stone: '#a1998a', stoneD: '#7a7266', straw: '#c2a560' },
    amb: [['mote', 14], ['firefly', 6], ['leaf', 3]], dust: '#a48d6c', tint: 'rgba(240,168,96,0.10)', vig: 0.26
  },
  keep: {
    sky: ['#121824', '#161d2a', '#1c2432', '#222b3a', '#2a3444', '#333d4d'], skyTop: 46, skyBot: 256,
    cel: { x: 0.8, y: 108, r: 14, col: '#e3dfcc', rim: '#c4bfac', halo: '#a9b8d4', ha: 0.32, hr: 78, moon: true },
    stars: 90, clouds: { y0: 70, y1: 140, col: '#2f3848', shade: '#262d3a', edge: '#4f5a70', n: 5 },
    mote: '#cfd6e2', leaf: ['#5a4a3a'],
    gnd: { stone: ['#56595f', '#4c4f55', '#5f6268'], mortar: '#33353a', hi: '#6e7278', snow: '#c3c9d1', snowD: '#9aa1ab' },
    amb: [['snow', 46]], dust: '#b6bac2', tint: 'rgba(22,32,62,0.3)', outline: 'rgba(6,8,16,0.85)', vig: 0.42
  },
  /* ----- the Northern Journey ----- */
  frost: {     // Frozen Pass: an overcast mountain pass, snowy pines and boulders
    sky: ['#6f7e90', '#808f9f', '#93a1af', '#a7b3be', '#bac4cc', '#cbd3d9'], skyTop: 46, skyBot: 262,
    cel: { x: 0.68, y: 132, r: 10, col: '#eef0ec', rim: '#dde2e2', halo: '#e6ecee', ha: 0.4, hr: 80 },
    clouds: { y0: 60, y1: 150, col: '#b4bec8', shade: '#9ea9b5', edge: '#c8d0d8', n: 8, long: true },
    mote: '#eef3f6', leaf: ['#8a9aa8'],
    gnd: { snow: '#e2e9ee', snowL: '#f4f7f9', snowD: '#bac6d0', snowDD: '#97a5b3', rock: '#6a707c', rockL: '#8a909c', rockD: '#4a505a' },
    amb: [['snow', 34]], dust: '#dfe6ec', tint: 'rgba(196,214,236,0.10)', vig: 0.28
  },
  icecave: {   // Ice Caves: dark rock, glowing blue ice, stalactites
    sky: ['#0b141c', '#0f1a24', '#13202c', '#172634', '#1b2c3c', '#1f3244'], skyTop: 46, skyBot: 262, cel: null,
    mote: '#bfe6f4', leaf: ['#6a8a9a'],
    gnd: { ice: '#8fb8c8', iceL: '#c4e0ea', iceD: '#6690a4', crack: '#46697c', rock: '#34424e', rockL: '#4a5a68', rockD: '#26303a' },
    amb: [['mote', 22]], dust: '#a9c7d6', tint: 'rgba(70,130,180,0.12)', outline: 'rgba(4,10,18,0.85)', vig: 0.46
  },
  crypt: {     // Haunted Crypt: arches, niches with skulls, wall torches (dark: lantern light)
    sky: ['#0c0a10', '#100d15', '#14111a', '#18141f', '#1c1824', '#201b28'], skyTop: 46, skyBot: 262, cel: null,
    mote: '#9a9284', leaf: ['#4a4238'],
    gnd: { stone: ['#4a4650', '#423e48', '#524e58'], mortar: '#2a272e', hi: '#5c5862', moss: '#3e4a36', bone: '#cfc6b2', boneD: '#9a917e' },
    amb: [['mote', 18]], dust: '#7a7468', tint: 'rgba(46,34,70,0.2)', outline: 'rgba(6,5,10,0.88)', vig: 0.5
  },
  swamp: {     // Misty Swamp: dead trees, reeds, still water, fog and fireflies
    sky: ['#3a443e', '#48524a', '#586454', '#6a745e', '#7c8466', '#8b8f70'], skyTop: 46, skyBot: 266,
    cel: { x: 0.6, y: 200, r: 13, col: '#dcd6ae', rim: '#c8c29a', halo: '#c4c49a', ha: 0.35, hr: 90 },
    clouds: { y0: 62, y1: 160, col: '#6e786a', shade: '#5e6858', edge: '#848c78', n: 8, long: true },
    mote: '#c8d4a0', leaf: ['#5a6a3a', '#6a6a3a', '#4a5a32'],
    gnd: { mud: '#4a4632', mudL: '#5e5840', mudD: '#36321f', grass: '#5a6a3c', grassL: '#728248', grassD: '#425030', water: '#36423e', waterL: '#6a7a70', moss: '#6a7a40' },
    fern: ['#2e3a26', '#3a4830'], amb: [['firefly', 14], ['mote', 8]], dust: '#6f6a52', tint: 'rgba(90,120,80,0.14)', vig: 0.36
  },
  burning: {   // Burning Forest: a smoky red dusk, charred pines, fires
    sky: ['#2e1e20', '#462624', '#643228', '#84422c', '#a25632', '#b86c3c'], skyTop: 46, skyBot: 266,
    cel: { x: 0.36, y: 176, r: 15, col: '#f2b070', rim: '#e09058', halo: '#f0905a', ha: 0.45, hr: 110 },
    clouds: { y0: 60, y1: 170, col: '#4a3434', shade: '#3a2828', edge: '#6a4a40', n: 9, long: true },
    mote: '#f0a060', leaf: ['#3a2a22', '#5a3a2a'],
    gnd: { soil: '#3e322c', soilL: '#52443a', soilD: '#2a221e', ash: '#6a625c', ashL: '#8a827a', ember: '#d0602e', emberL: '#f6c06a', grass: '#4a3a2a', grassD: '#2e241c' },
    amb: [['mote', 10]], dust: '#6a5a50', tint: 'rgba(240,120,60,0.12)', vig: 0.34
  },
  volcano: {   // Volcano Forge: a smoking volcano, forge halls with glowing furnaces, basalt
    sky: ['#160f12', '#221416', '#321a18', '#4a201a', '#66281c', '#7e3420'], skyTop: 46, skyBot: 262,
    cel: { x: 0.82, y: 104, r: 9, col: '#d8a088', rim: '#b8806a', halo: '#c06048', ha: 0.3, hr: 60, moon: true },
    stars: 30, clouds: { y0: 60, y1: 150, col: '#3a2424', shade: '#2a1a1a', edge: '#5a3028', n: 7, long: true },
    mote: '#f08050', leaf: ['#3a2a24'],
    gnd: { rock: '#2e2828', rockL: '#423a38', rockD: '#1e1a1a', crack: '#b8461e', crackL: '#f0a040', ash: '#4a4240' },
    amb: [['mote', 12]], dust: '#5a4a46', tint: 'rgba(220,90,50,0.14)', outline: 'rgba(10,5,4,0.85)', vig: 0.42
  },
  shadow: {    // Shadow Castle: a stormy violet night, the dark castle, violet torches
    sky: ['#100c18', '#160f20', '#1c1328', '#231830', '#2a1c38', '#30203e'], skyTop: 46, skyBot: 262,
    cel: { x: 0.24, y: 104, r: 11, col: '#cfc8dc', rim: '#a8a0bc', halo: '#8a7aa8', ha: 0.3, hr: 70, moon: true },
    stars: 40, clouds: { y0: 56, y1: 160, col: '#2a2236', shade: '#1e1828', edge: '#443a56', n: 9, long: true },
    mote: '#9a88b0', leaf: ['#3a3040'],
    gnd: { stone: ['#3a3640', '#34303a', '#403c46'], mortar: '#221f26', hi: '#4c4854', moss: '#2e2a38' },
    amb: [['mote', 10]], dust: '#5a5466', tint: 'rgba(60,30,90,0.22)', outline: 'rgba(6,4,10,0.88)', vig: 0.48
  },
  title: {
    sky: ['#1a2131', '#232a3b', '#30364a', '#47485a', '#635a64', '#83696a', '#9c7d6c'], skyTop: 46, skyBot: 268,
    cel: { x: 0.18, y: 98, r: 9, col: '#e7e0c9', rim: '#c9c1a8', halo: '#b9b6c6', ha: 0.26, hr: 56, moon: true, cut: '#232a3b' },
    stars: 70, mote: '#e6e0c8', leaf: ['#7b4a2c', '#94643a', '#5f3b25'],
    gnd: { grass: '#47513a', grassL: '#58634a', grassD: '#353d2c', soil: '#3c3129', soilL: '#4c3f33', soilD: '#2b231d', stone: '#5c5a58', stoneL: '#73716c', stoneD: '#43413f' },
    fern: ['#1f2620', '#2a332a'], amb: [['firefly', 12], ['leaf', 4]], dust: '#6e6458', tint: 'rgba(38,46,82,0.24)', outline: 'rgba(8,9,16,0.85)', vig: 0.42
  }
};
