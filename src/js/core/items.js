/* core/items.js: everything coins can buy (SHOP): prices, armor, capes, things for Kitty, the luck of the chest */

/* ---------- the coin shop: potions, plus gear and looks that are bought once and equipped any time ----------
   armor str: strength, the part of every hit it takes away (0.1 = 10% less damage)                       */
const SHOP = {
  potion: { price: 30, heal: 40, max: 3 },
  /* the chest: one of 1000 equal lots. The better a thing is, the fewer it has: lots = for each rare thing under 80 coins, from 80, epic, legendary (sp).
     free: chests a day in the gift house. The rest are coins: [how many coins, how many lots]. The player is not told these numbers. sell: what you get back for a thing (part of its price) */
  chest: { price: 125, sell: 0.5, free: 3, freeVip: 5, lots: [40, 24, 12, 3], coins: [[50, 248], [75, 122], [150, 43], [250, 19]] },
  armor: [
    { id: 'steel', name: 'Steel', price: 0, str: 0, steel: ['#d0d3cf', '#a3aaa9', '#737b7c', '#4b5254'], leg: ['#8e9596', '#6b7273', '#525859'] },
    { id: 'black', name: 'Blackened', price: 125, str: 0.15, steel: ['#86848a', '#5a585e', '#3e3c42', '#28272c'], leg: ['#55535a', '#424046', '#302f34'] },
    { id: 'amethyst', name: 'Amethyst', price: 150, str: 0.2, steel: ['#e4d6ef', '#b69ed2', '#8669a8', '#5c467b'], leg: ['#a68ec1', '#826b9e', '#64507c'] },
    { id: 'gilded', name: 'Gilded', price: 180, str: 0.3, steel: ['#f3e2a8', '#d2b264', '#a3823c', '#6c5428'], leg: ['#c2a15c', '#9a7d42', '#755f30'] },
    /* the special ones: all four equally strong, a bit stronger than Gilded; no extras, but each has an effect to look at */
    { id: 'dragon', name: 'Dragon', price: 450, sp: true, str: 0.35, steel: ['#f08a5c', '#b8402c', '#741f1c', '#3a1212'], leg: ['#8a2f24', '#5e1e1a', '#3e1412'] },
    { id: 'storm', name: 'Storm', price: 450, sp: true, str: 0.35, steel: ['#8f7ee0', '#3f3784', '#28225a', '#13102e'], leg: ['#373073', '#262152', '#191538'] },
    { id: 'shade', name: 'Shadow', price: 450, sp: true, str: 0.35, steel: ['#a070e0', '#3e2c60', '#211836', '#0f0a1a'], leg: ['#35284e', '#241b38', '#171126'] },
    { id: 'ice', name: 'Frozen', price: 450, sp: true, str: 0.35, steel: ['#f4fbff', '#a8d8f0', '#5f9cc8', '#2f5e88'], leg: ['#8cc0e0', '#5a90b8', '#3c6a90'] },
    /* only for members (club): nobody can buy these, see online/net/club.js. more: what else of the knight changes with this armor */
    { id: 'vip', name: 'VIP', price: 0, club: 'vip', str: 0.35, steel: ['#fff6b8', '#ffcf2e', '#d6900f', '#8a5206'], leg: ['#f7bd2a', '#cc8712', '#8f5a0a'],
      more: { coat: ['#7c1f2a', '#5a141d', '#a03442'], trim: '#ffd84a', belt: '#8a5206', glove: '#b87008', boot: ['#b87008', '#7e4a06'], plume: ['#fff2b8', '#e8a818'], shield: { rim: '#d6900f', rimL: '#fff0a0', field: '#7c1f2a', fieldD: '#5a141d', mark: '#ffd84a' } } },
    { id: 'admin', name: 'ADMIN', price: 0, club: 'admin', str: 0.35, steel: ['#4b5158', '#24272c', '#141619', '#070809'], leg: ['#808a94', '#565e66', '#2c3137'],      // (the legs are lighter than the rest: his steps have to be seen)
      more: { coat: ['#15171a', '#0a0b0d', '#22252a'], trim: '#6a747d', belt: '#3b4046', glove: '#3b4046', boot: ['#3b4046', '#1a1d21'], plume: ['#1a1c20', '#08090a'], eye: '#c9d1d8', eyeD: '#4b5158', shield: { rim: '#24272c', rimL: '#4b5158', field: '#101214', fieldD: '#08090a', mark: '#33383e' } } }
  ],
  cape: [
    { id: 'crimson', name: 'Crimson', price: 0, c: ['#7c342e', '#5b2522', '#96463c'], plume: ['#7e352f', '#5c2622'], field: ['#713b33', '#58302a'] },
    { id: 'earth', name: 'Earth Brown', price: 50, c: ['#6e5337', '#523d28', '#8a6b49'] },
    { id: 'royal', name: 'Royal Purple', price: 65, c: ['#5f3c7a', '#462b5c', '#7b5698'] },
    { id: 'lilac', name: 'Rose Lilac', price: 65, c: ['#b48bac', '#91698a', '#d0adc7'] },
    { id: 'forest', name: 'Forest Green', price: 65, c: ['#40593a', '#2f4229', '#58744d'] },
    { id: 'midnight', name: 'Midnight Black', price: 80, c: ['#2b2832', '#1c1a21', '#3f3b49'] },
    { id: 'snow', name: 'Snow White', price: 80, c: ['#e3dfd5', '#bcb6a9', '#f5f2eb'] },
    { id: 'flame', name: 'Flame', price: 250, sp: true, c: ['#f0702c', '#b83418', '#ffd060'] },
    { id: 'night', name: 'Night Sky', price: 250, sp: true, c: ['#26346e', '#121a40', '#8fb0ff'] },
    { id: 'gold', name: 'Golden', price: 250, sp: true, c: ['#e6b84e', '#a07828', '#fff0b0'] },
    { id: 'vip', name: 'VIP', price: 0, club: 'vip', c: ['#f5b41e', '#b87008', '#ffeb8a'], field: ['#c47c0c', '#96590a'] },
    { id: 'admin', name: 'ADMIN', price: 0, club: 'admin', c: ['#121316', '#070809', '#434a51'], field: ['#121316', '#08090a'] }
  ],
  kitty: [
    { id: 'none', name: 'Just Kitty', price: 0 },
    { id: 'collar', name: 'Bell Collar', price: 40 },
    { id: 'ribbon', name: 'Ribbon Bow', price: 50 },
    { id: 'scarf', name: 'Knitted Scarf', price: 60 },
    { id: 'crown', name: 'Tiny Crown', price: 100 },
    { id: 'helmet', name: 'Knight Helmet', price: 200, sp: true },
    { id: 'cape', name: 'Tiny Cape', price: 200, sp: true },
    { id: 'wings', name: 'Little Wings', price: 300, sp: true },
    { id: 'vip', name: 'VIP', price: 0, club: 'vip' },
    { id: 'admin', name: 'ADMIN', price: 0, club: 'admin' }
  ],
  /* the cloth with your name in the menu (art/people/banner.js paints them) */
  banner: [
    { id: 'plain', name: 'Plain', price: 0 },
    { id: 'dragon', name: 'Dragon', price: 120 },
    { id: 'royal', name: 'Royal', price: 120 },
    { id: 'sea', name: 'Night Sea', price: 120 },
    { id: 'fire', name: 'Flame', price: 250, sp: true, glow: '#ff9a3c' },
    { id: 'ice', name: 'Frozen', price: 250, sp: true, glow: '#7cc8ff' },
    { id: 'storm', name: 'Lightning', price: 250, sp: true, glow: '#b08cff' },
    { id: 'shade', name: 'Invisible', price: 250, sp: true, glow: '#8a4cd8' },
    { id: 'vip', name: 'VIP', price: 0, club: 'vip' },
    { id: 'admin', name: 'ADMIN', price: 0, club: 'admin' }
  ]
};
