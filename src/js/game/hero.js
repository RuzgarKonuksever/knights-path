/* game/hero.js: the knight: walking, jumping, blocking, rolling, changing the weapon */

/* ---------- the knight ---------- */
function updateHero(dt) {
  const h = G.hero;
  h.inv = Math.max(0, h.inv - dt); h.flash = Math.max(0, h.flash - dt); h.hurtT = Math.max(0, h.hurtT - dt); h.landT = Math.max(0, h.landT - dt);
  if (h.dead) { h.deadT += dt; h.vx = approach(h.vx, 0, (h.downT ? 900 : 400) * dt); physics(h, dt, true); h.x = clamp(h.x, 12, WORLD_W - 12); if (h.onGround || h.downT) updateDeath(h, dt); return; }
  breathStep(h, dt); const stiff = pwHero(h, dt); if (h.dead) return; let inp = Input.read(); if (inp.aim) h.aimBuf = inp.aim;   // a quick tap may have to wait for the bow: the thumb is gone by then, its direction is not
  if (G.cut || h.petting || G.catScene) { inp = NOINP; h.bow = null; h.hitBuf = 0; }
  h.hitBuf = inp.hit ? 0.3 : h.roll ? h.hitBuf : Math.max(0, h.hitBuf - dt); h.jumpBuf = inp.jump ? 0.12 : Math.max(0, h.jumpBuf - dt);   // a press waits a moment until he can do it
  if (h.weapon === 'bow' && inp.kHeld) { inp = Object.assign({}, inp, { x: 0, y: 0 }); h.jumpBuf = 0; }   // the attack key is held: the moving keys aim the bow
  if (inp.swap && !stiff) swapWeapon(h);
  if (stiff) { h.atk = h.bow = h.roll = null; h.block = false; h.hitBuf = h.jumpBuf = h.lungeT = 0; h.vx = approach(h.vx, 0, 900 * dt); physics(h, dt, true); h.x = clamp(h.x, 12, WORLD_W - 12); return; }   // frozen
  if (inp.potion) drinkPotion(h);
  if (inp.power) pwUse(h); if (!save.fxTip && !G.noFx && !G.cut && pwHand(h)) pwTip(h);
  if (h.pw && h.pw.id === 'storm') inp = pwShaken(h, inp);
  h.rollCd = Math.max(0, (h.rollCd || 0) - dt);
  if (inp.roll && G.duel && G.duel.R && G.duel.R.pw && !G.duel.R.dead && Math.abs(G.duel.R.x - h.x) < 120 && (inp.roll === 'face' ? h.face : inp.roll) === Math.sign(G.duel.R.x - h.x)) inp = Object.assign({}, inp, { roll: 0 });      // (he stands helpless in front of you: nobody wants to roll past him now)
  if (inp.roll && !h.roll && h.rollCd <= 0 && h.onGround && !h.block && !(inp.y > 0.55) && h.hurtT <= 0) startRoll(h, inp.roll === 'face' ? h.face : inp.roll);
  if (h.roll) { updateRoll(h, dt); return; }
  const up = inp.y < -0.5, down = inp.y > 0.55, ax = Math.abs(inp.x);
  let mx = ax > 0.18 ? Math.sign(inp.x) * Math.min(1, (ax - 0.18) / 0.5) : 0;
  const wasBlock = h.block;
  h.block = down && h.onGround && !h.atk && !h.bow && h.hurtT <= 0 && !G.noShield;
  if (h.block && !wasBlock) { h.blockT = 0; dust(h.x, h.y, 2); }
  if (h.block) { h.blockT += dt; if (ax > 0.35) h.face = Math.sign(inp.x); mx = 0; }
  else if (mx !== 0 && !h.atk && !h.bow) h.face = Math.sign(mx);
  let target = mx * SPEED;
  if (h.atk && h.onGround) target *= 0.25;
  if (h.atk && h.atk.st === PUNCH) target = 0;
  if (h.bow) target *= 0.35;
  if (h.lungeT > 0) h.lungeT -= dt;
  else if (h.hurtT <= 0) h.vx = approach(h.vx, target, (h.onGround ? (G.L.ice ? iceAcc(h.vx, target) : 1700) : 1100) * dt);
  if (h.onGround) h.coyote = 0.1; else h.coyote -= dt;
  if (!up) h.jumpLock = false;
  if (((up && !h.jumpLock) || h.jumpBuf > 0) && h.coyote > 0 && !h.block && h.hurtT <= 0 && !(h.atk && h.atk.st === PUNCH)) { h.vy = -JUMP; h.coyote = 0; h.jumpBuf = 0; h.onGround = false; h.jumpLock = true; sfx('jump'); dust(h.x, h.y, 5); }
  const wasG = h.onGround, vyb = h.vy, hx0 = h.x;
  physics(h, dt, true); if (G.duel) dlNoPass(h, hx0); h.x = clamp(h.x, 12, WORLD_W - 12);
  if (!wasG && h.onGround) { if (vyb > 260) { sfx('land'); dust(h.x, h.y, 8, true); h.landT = 0.12; h.spun = false; if (G.L.ice && vyb > 380 && Math.random() < 0.5) sfx('iceCrack', 'big'); } h.relock = 0.12; }
  if (h.onGround) h.spun = false;
  h.runT = h.onGround && Math.abs(h.vx) > SPEED * 0.8 && !h.atk ? h.runT + dt : h.atk ? h.runT : 0;   // how long he has been running, for the running stab
  h.slipT = Math.max(0, (h.slipT || 0) - dt);
  if (G.L.ice && h.onGround && Math.abs(h.vx) > 120 && target && Math.sign(target) !== Math.sign(h.vx) && h.slipT <= 0) { h.slipT = 1.2; sfx('iceCrack', 'slip'); }   // skidding round on the ice
  if (G.L.ice && h.onGround && Math.abs(h.vx) > 70 && Math.abs(target) < Math.abs(h.vx) * 0.6 && Math.random() < 0.4)   // sliding on the ice: a little spray of frost
    part({ kind: 'px', x: h.x + rand(-3, 3), y: h.y - 1, vx: Math.sign(h.vx) * rand(20, 70), vy: rand(-50, -15), life: rand(0.2, 0.4), size: 1, color: pick(['#eef6fa', '#cfe4ee']), grav: 300 });
  if (h.relock > 0) { h.relock -= dt; if (h.relock <= 0) h.jumpLock = false; }
  h.atkCd = Math.max(0, h.atkCd - dt); h.comboT = Math.max(0, h.comboT - dt); h.bowCd = Math.max(0, h.bowCd - dt); h.bowRel = Math.max(0, h.bowRel - dt);
  if (h.weapon === 'sword') { swordInput(h, inp); if (h.atk) updateSwing(h, dt, inp.hitHeld); }
  else bowInput(h, inp, dt);
  if (h.onGround && Math.abs(h.vx) > 25) {
    const a = Math.sin(h.runPhase); h.runPhase += Math.abs(h.vx) * dt * 0.075;
    if ((a < 0) !== (Math.sin(h.runPhase) < 0)) { sfx('step'); if (Math.random() < 0.3) dust(h.x - h.face * 4, h.y, 1); }
  }
}
/* slippery ice (G.L.ice): the knight speeds up a bit slower and slides a little when he stops or turns */
const iceAcc = (v, t) => (!v || (t && Math.sign(t) === Math.sign(v) && Math.abs(t) > Math.abs(v)) ? 760 : 430);
/* dodge roll: about 90 units in 0.35 s, invulnerable for the first 0.3 s, then a 0.6 s cooldown */
const ROLL_T = 0.35, ROLL_V = 90 / ROLL_T;
function startRoll(h, dir) {
  h.roll = { t: 0, dir }; h.face = dir; h.inv = Math.max(h.inv, 0.3); h.rollCd = ROLL_T + 0.6;
  h.atk = null; h.bow = null; h.hitBuf = 0; h.lungeT = 0; h.block = false;
  sfx('dash'); dust(h.x, h.y, 6, true); G.rolls = (G.rolls || 0) + 1;
}
function updateRoll(h, dt) {
  const r = h.roll; r.t += dt; h.vx = r.dir * ROLL_V;
  physics(h, dt, true); h.x = clamp(h.x, 12, WORLD_W - 12);
  if (r.t >= ROLL_T) { h.roll = null; h.vx = r.dir * 60; dust(h.x, h.y, 3); }
}
function swapWeapon(h) {
  if (G.only) { sfx('ui'); return; }   // a daily challenge with one weapon
  h.weapon = h.weapon === 'sword' ? 'bow' : 'sword'; h.atk = null; h.hitBuf = 0; h.bow = null;
  sfx('swap'); floatText(h.x, h.y - 56, h.weapon === 'sword' ? 'Sword' : 'Bow', '#efe3c4');
  if (h.weapon === 'bow' && !save.bowTip) { save.bowTip = true; persist(); say(touchMode ? 'bowTip' : 'bowTipKeys', { hit: keyFor('hit') }); }
}
