/* game/cat.js: Kitty beside the knight, petting her, and healing potions */

/* ---------- the orange cat ---------- */
function updateCat(dt) {
  const k = G.cat; if (!k || k.state === 'gone') return;
  k.anim += dt; k.t += dt;
  if (k.state === 'alert') { k.y = k.t < 0.3 ? GROUND - Math.sin((k.t / 0.3) * Math.PI) * 14 : GROUND; if (k.t > 0.6) { k.state = 'run'; k.t = 0; k.face = k.runDir; } }
  else if (k.state === 'run') { k.x += k.runDir * 270 * dt; if (k.x < -60 || k.x > WORLD_W + 60) k.state = 'gone'; }
  else if (k.state === 'return') {
    const d = k.tx - k.x;
    if (Math.abs(d) > 1) { k.face = Math.sign(d); k.x += Math.sign(d) * Math.min(Math.abs(d), 240 * dt); }
    if (!k.hop && Math.abs(k.y - k.ty) > 2 && Math.abs(d) < 60) k.hop = { y0: k.y, y1: k.ty, s: 0 };
    if (k.hop) { k.hop.s = Math.min(1, k.hop.s + dt / 0.4); k.y = lerp(k.hop.y0, k.hop.y1, k.hop.s) - Math.sin(k.hop.s * Math.PI) * 30; if (k.hop.s >= 1) { k.y = k.hop.y1; k.hop = null; } }
    if (Math.abs(d) <= 1 && !k.hop) { k.state = 'sit'; k.t = 0; k.face = Math.sign(G.hero.x - k.x) || -1; }
  }
  k.groundY = k.hop ? lerp(k.hop.y0, k.hop.y1, k.hop.s) : k.state === 'alert' ? GROUND : k.y;
}
function scareCat() {
  const k = G.cat; if (!k || (k.state !== 'sit' && k.state !== 'pet')) return;
  k.state = 'alert'; k.t = 0; k.runDir = k.x < WORLD_W / 2 ? -1 : 1; k.face = -k.runDir; sfx('meow', true);
}
function startPet() {
  const h = G.hero, k = G.cat; if (!k) return;
  G.pet = { t: 0, n: 0 }; h.petting = true; h.vx = 0; h.block = false; h.atk = null; h.bow = null; h.hitBuf = 0;
  h.face = Math.sign(k.x - h.x) || 1; k.state = 'pet'; k.t = 0; k.face = -h.face; sfx('purr');
}
function updatePet(dt) {
  const p = G.pet; if (!p) return; p.t += dt; const k = G.cat, h = G.hero;
  if (p.n < 3 && p.t > 0.35 + p.n * 0.4) { p.n++; loveHeart(k.x + k.face * 2 + rand(-3, 3), k.y - 24); sfx('love', p.n); }
  if (p.t > 2.0) { G.pet = null; h.petting = false; if (k.state === 'pet') k.state = 'sit'; sfx('meow', false); say(G.catScene ? 'catBye' : 'catHello'); }
}
/* healing potions from the shop: +2 hearts each, carried in the save */
function canDrink(h) { return !!G && !G.noPotions && !h.dead && (save.potions || 0) > 0 && h.hp < h.maxHp; }
function drinkPotion(h) {
  if (!canDrink(h)) { sfx('ui'); return; }
  save.potions--; persist(); G.potUsed = true;
  h.hp = Math.min(h.maxHp, h.hp + SHOP.potion.heal); potionFx(h); if (h.hp > h.maxHp * 0.6) G.said.struggle = false; if (G.onDrink) G.onDrink();
}
function potionFx(h) {   // what it looks and sounds like, for any knight
  sfx('heart'); floatText(h.x, h.y - 56, '+2 hearts', '#b8e08a');
  for (let i = 0; i < 16; i++) part({ kind: 'star', x: h.x + rand(-13, 13), y: h.y - rand(4, 46), vx: rand(-22, 22), vy: rand(-80, -25), life: rand(0.5, 1.1), size: pick([2, 3]), color: pick(['#b8e08a', '#e8d27a', '#d8f0b0', '#f2dc96']) });
}
function loveHeart(x, y) {
  part({ kind: 'love', x, y, vx: rand(-10, 10), vy: -30, life: 1.6, ph: rand(0, 6) });
  for (let i = 0; i < 5; i++) part({ kind: 'star', x: x + rand(-14, 14), y: y + rand(-12, 6), vx: rand(-20, 20), vy: rand(-40, -10), life: rand(0.5, 0.9), size: 2, color: pick(['#f4ead2', '#e8c0b4', '#e8d49a']) });
}
