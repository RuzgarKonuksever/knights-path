/* game/hero-hurt.js: the knight gets hurt, blocks with the shield, falls */
function hurtHero(dmg, srcX, o) {
  o = o || {}; const h = G.hero; if (h.decoy) return false;   // they strike where he is not
  if (h.mate) return !(h.inv > 0);      // (Endless for two: what hits the friend's knight is decided on his own screen)
  if (h.dead || h.inv > 0 || G.phase === 'victory' || G.phase === 'bossDying' || h.petting) return false;
  const front = Math.sign(srcX - h.x) === h.face || Math.abs(srcX - h.x) < 2;
  if (h.block && front && !o.unblockable) {
    clang(h.x + h.face * 9, h.y - 22, '#f1e3b8'); kick(-h.face, o.heavy ? 3 : 1.5); h.vx = -h.face * (o.heavy ? 260 : 150); dust(h.x, h.y, 3);
    tally('blocks');
    if (!o.heavy) { h.inv = 0.15; return 'blocked'; }
    dmg *= 0.25;
  }
  dmg *= 1 - (lookItem('armor', save.look.armor).str || 0);   // the armor takes a part of every hit
  breakCombo();
  h.hp = Math.max(0, h.hp - dmg); G.lowHp = Math.min(G.lowHp == null ? h.maxHp : G.lowHp, h.hp); h.inv = 1.0; h.flash = 0.18; h.hurtT = 0.22;
  h.vx = (Math.sign(h.x - srcX) || -h.face) * 230; h.vy = -230; h.onGround = false; h.atk = null; h.bow = null;
  sfx('hurt'); buzz(45); kick(Math.sign(h.x - srcX) || -h.face, 4); G.heartHit = 0.35;
  floatText(h.x, h.y - 54, '-' + Math.max(1, Math.round(dmg)), '#e0705e', 13); sparks(h.x, h.y - 26, 6, '#e8d8c0');
  if (h.hp <= 0) heroDie();
  else if (h.hp <= h.maxHp * 0.3 && !G.said.struggle) { G.said.struggle = true; say('struggle'); }
  return true;
}
function heroDie() {
  const h = G.hero; h.dead = true; h.unseen = 0; h.lit.sword = h.lit.bow = false; if (h.pw) pwEnd(h); h.deadT = 0; h.block = false; h.bow = null; h.atk = null; h.roll = null;
  if (G.two) { sfx('die'); twoFell(); return; }      // his friend goes on, and can lift him up
  G.phase = 'dying'; G.phaseT = 0; G.slow = 0.5; G.slowT = 1.0; Msg.clear(); sfx('die');
}
/* the knight's fall, once he is back on the ground: down on both knees (0.5 s), then forward flat on the ground
   (0.4 s, a thud), the weapon slipping from his hand and clattering down beside him. The pose is in heroPose. */
function updateDeath(h, dt) {
  const t0 = h.downT || 0, t = h.downT = t0 + dt;
  if (!t0) { dust(h.x, h.y, 5); if (h.x + h.face * 64 > WORLD_W || h.x + h.face * 64 < 0) h.face = -h.face; }   // knees down; never fall out of the world
  if (t0 < 0.5 && t >= 0.5) {
    const sw = h.weapon === 'sword';
    h.dropW = { sw, x: h.x + h.face * (sw ? 6 : -3), y: h.y - 13, vx: h.face * (sw ? 150 : -60), vy: -70, a: sw ? 0.6 : -1.2, va: sw ? -2.2 : 4.6, rest: false };
  }
  if (t0 < 0.9 && t >= 0.9) { sfx('stomp', 0.45); dust(h.x + h.face * 20, h.y, 12, true); kick(h.face, 2); }
  const d = h.dropW;
  if (d && !d.rest) {
    d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.va * dt;
    if (d.y >= h.y - 2) { d.y = h.y - 2; d.a = 0; d.va = 0; if (d.vy > 120) { d.vy = -d.vy * 0.25; d.vx *= 0.5; sfx('land'); dust(d.x, h.y, 3); } else d.rest = true; }
  }
}
