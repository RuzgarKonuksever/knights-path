/* online/arena/step.js: one step of the arena: the camera, you and the others */

/* ---------- every step of the arena ---------- */
function updateArena(dt) {
  const me = AR.me; if (!me || state !== 'arena' || dt < 0.0005) return; AR.t += dt;
  arWalkMe(me, dt); for (const q of AR.men.values()) arWalkMan(q, dt); for (const b of AR.bots) arThink(b, dt);
  arKeepBots(dt); arBirds(dt); arSendMe(dt); rainStep(); arPrints();
  /* the nearest knight you could ask, or whose fight you could watch (eye: he only watches one himself) */
  let near = null, bd = AR_REACH; for (const q of [...AR.men.values(), ...AR.bots]) { if (q.out || q.eye || q.deal || q.a < 0.6) continue; const d = Math.hypot(q.x - me.x, (q.y - me.y) * 1.3) - (q === AR.near ? 9 : 0); if (d < bd) { bd = d; near = q; } }
  /* or a sign post, if no knight is nearer. A tap on the sign counts for a while too */
  let door = AR.knock && AR.t < AR.knock.till && arHouse(AR.knock.house) ? AR.knock.house : null, dd = door ? 0 : AR_DOOR; if (!door) for (const q of AR_HOUSES) { const d = arFar(q, me); if (d < dd && !(q.last && near) && arHouse(q)) { dd = d; door = q; } } if (door && near && bd + 8 < dd) door = null;   // (whoever stands in front of the post does not block it)
  AR.door = door; AR.near = door ? null : near;
  if (me.y > 200) AR.gate = false; else if (!AR.gate && !AR.ask && !AR.call && !AR.page) { AR.gate = true; arGate(); }   // he has walked into the castle gate: once, until he comes out again
  const C = AR.card; if (C && C.kind === 'gate') arGateNews(C); else if (C && C.kind === 'man' && (C.p.out || Math.hypot(C.p.x - me.x, C.p.y - me.y) > 330)) arShut();
  arCam(1 - Math.exp(-dt * 4.5));
  for (const t of ArenaArt.things) { const hide = t.fade && me.y < t.base - 1 && me.y > t.y + 16 && me.x > t.x + 2 && me.x < t.x + t.w - 2; t.a += ((hide ? 0.42 : 1) - t.a) * Math.min(1, dt * 9); }   // you are behind a house: it gives way a little
  if (AR.old && performance.now() > AR.old) arFade();
}
function arCam(k) {   // the camera follows softly and never shows the outside
  const A = ArenaArt, me = AR.me, z = AR.z = Math.max(1, VW / A.AW, H / A.AH), vw = VW / z, vh = H / z;
  const tx = clamp(me.x + (me.go ? me.dx * 34 : 0) - vw / 2, 0, A.AW - vw), ty = clamp(me.y - 20 + (me.go ? me.dy * 22 : 0) - vh / 2, 0, A.AH - vh);
  AR.cam.x = clamp(AR.cam.x + (tx - AR.cam.x) * k, 0, A.AW - vw); AR.cam.y = clamp(AR.cam.y + (ty - AR.cam.y) * k, 0, A.AH - vh);
}
function arWalkMe(me, dt) {
  const inp = Input.read(), still = AR.page || AR.duel || AR.chat || AR.kf || POP.on; let x = still ? 0 : inp.x, y = still ? 0 : inp.y; const m = Math.hypot(x, y);
  if (m < 0.18) x = y = 0; else { const k = Math.min(1, (m - 0.18) / 0.5) / m; x *= k; y *= k; }
  me.dx = x; me.dy = y; const ox = me.x, oy = me.y, a = Math.sin(me.ph); if (x || y) arStep(me, x, y, dt);
  arGait(me, (me.x - ox) / dt, (me.y - oy) / dt, dt); if (me.go && (a < 0) !== (Math.sin(me.ph) < 0)) sfx('step');
  if (inp.hit && !still) { if (AR.card) { if (AR.card.kind === 'man' && AR.card.go) AR.card.go(); } else if (AR.door) arDoor(); else if (AR.near) arOpen(AR.near); }
}
/* another player: q.net is where they should be (it walks on until the next news comes), what you see glides gently towards it */
function arWalkMan(q, dt) {
  if (q.out) { q.a -= dt * 2.4; if (q.a <= 0) AR.men.delete(q.uid); return; } q.a = Math.min(1, q.a + dt * 2.4);
  const N = q.net, ox = q.x, oy = q.y; q.age += dt; const on = (q.dx || q.dy) && q.age < 9;
  if (on) { arStep(N, q.dx, q.dy, dt); arStep(q, q.dx, q.dy, dt); }
  const ex = N.x - q.x, ey = N.y - q.y, e = Math.hypot(ex, ey);
  if (e > 170) { q.x = N.x; q.y = N.y; q.a = 0.1; q.sp = 0; return; }   // much too far off: shown again at the right place
  if (e > 0.4) { const k = Math.min(1, dt * 4.5, (dt * 190) / e); q.x += ex * k; q.y += ey * k; if (!arPush(q)) { q.x = ox; q.y = oy; } }
  if (e > 30 && Math.hypot(q.x - ox, q.y - oy) < 0.3) { if ((q.stuck = (q.stuck || 0) + dt) > 0.9) { q.x = N.x; q.y = N.y; q.a = 0.1; q.stuck = 0; } } else q.stuck = 0;
  arGait(q, (q.x - ox) / dt, (q.y - oy) / dt, dt); if (!q.go && !on && q.look) { q.view = q.look > 2 ? q.look : 0; q.f = q.lookF; }
}
