/* art/arena/people.js: the walking knights, from the side, from the front and from behind (part of ArenaArt) */

  /* ---------- the people: small pictures, painted when they are first needed and kept ----------
     view 0 to the side, 1 / 2 sideways and down / up, 3 towards us, 4 away from us; f 0-7 walking, 8-9 standing */
  const CW = 66, CH = 72, CX = 31, CY = 65, sheets = new Map();
  function upright(K, W, ph, go, back, breath) {  // the same knight as in the fights, seen from the front or from behind
    const s = Math.sin(ph) * go, co = Math.cos(ph) * go, bob = go ? (Math.abs(s) > 0.75 ? -1 : 0) : breath, hip = -20 + bob, sh = hip - 14, S = K.steel, C = K.coat, P = K.cape, sw = Math.round(s * 1.4), L = K.leg;
    const leg = (x, d, up, dark) => { const y = Math.round(d * 2.6 - up * 2.6), a = hip + 4; rect(x, a, 3, y - 2 - a, L[1]); rect(x + (dark ? 2 : 0), a, 1, y - 2 - a, dark ? L[2] : L[0]); if (!back) dot(x + 1, Math.round((a + y) / 2) - 1, S[0]); rect(x - 1, y - 3, 5, 3, K.boot[dark ? 1 : 0]); rect(x - 1, y - 3, 5, 1, K.boot[0]); };
    const arm = (d, fwd) => { const x = 7.5 * d, hx = Math.round(9 * d), hy = hip - 1 + Math.round(fwd * 1.5); line(x, sh + 3, hx, hip - 6, S[d < 0 ? 1 : 2], 3); line(hx, hip - 6, hx, hy, S[d < 0 ? 2 : 3], 2); rect(hx - 1, hy - 1, 3, 3, K.glove); oval(x, sh + 2, 3.6, 2.8, S[d < 0 ? 1 : 2]); oval(x - 0.6, sh + 1.2, 2.4, 1.6, S[0]); };
    const side = back ? 1 : -1, blade = () => swordDraw(9 * side, hip - 1 - Math.round(s * 1.5) * side, -Math.PI / 2 + 0.3 * side, W, false);
    if (!back) { poly([-6, sh + 1, 7, sh + 1, 9 + sw, hip + 11, 5 + sw, hip + 13, -4 + sw, hip + 13, -8 + sw, hip + 11], P[1]); line(-6, sh + 3, -8 + sw, hip + 10, P[0], 2); line(7, sh + 3, 8 + sw, hip + 10, P[1]); }
    leg(-5, back ? -s : s, Math.max(0, back ? -co : co), false); leg(3, back ? s : -s, Math.max(0, back ? co : -co), true);
    if (back) {
      blade(); arm(1, -s);
      const Q = K.shield; poly([-14, hip - 13, -5, hip - 13, -5, hip - 2, -9, hip + 5, -14, hip - 3], Q.rim); poly([-13, hip - 12, -6, hip - 12, -6, hip - 2, -9, hip + 3, -13, hip - 4], '#4d3828'); rect(-13, hip - 7, 7, 2, '#33241a'); arm(-1, s);
      rect(-5, sh, 11, 15, S[2]); poly([-6, sh + 1, 7, sh + 1, 8 + sw, hip + 10, 5 + sw, hip + 12, 1 + sw, hip + 11, -3 + sw, hip + 13, -7 + sw, hip + 11], P[0]);
      poly([3, sh + 2, 7, sh + 1, 8 + sw, hip + 10, 5 + sw, hip + 12, 4 + sw, hip + 3], P[1]); line(-3, sh + 5, -3 + sw, hip + 11, P[1]); line(1, sh + 6, 1 + sw, hip + 10, P[1]); line(-6, sh + 2, -7 + sw, hip + 9, P[2]); line(-1, sh + 6, -1 + sw, hip + 8, P[2]); rect(-6, sh, 13, 2, P[2]); rect(-5, sh + 2, 11, 1, P[1]);
    } else {
      poly([-5, sh, 6, sh, 5, hip, -4, hip], S[1]); poly([-5, hip, 6, hip, 7, hip + 7, 4, hip + 8, 1, hip + 6, -3, hip + 8, -6, hip + 7], C[0]); poly([1, hip, 6, hip, 7, hip + 7, 4, hip + 8, 1, hip + 6], C[1]); line(-6, hip + 7, -3, hip + 7, K.trim); line(4, hip + 7, 6, hip + 7, K.trim); rect(0, hip + 2, 1, 5, C[1]);
      rect(-4, sh + 2, 9, 13, C[0]); rect(-4, sh + 2, 2, 13, C[2]); rect(3, sh + 2, 2, 13, C[1]); rect(-4, sh + 2, 9, 1, K.trim); rect(0, sh + 4, 1, 7, K.trim); rect(-2, sh + 6, 5, 1, K.trim); rect(-5, hip - 1, 11, 2, K.belt); rect(0, hip - 1, 1, 2, K.trim);
      blade(); arm(-1, -s); arm(1, s); shieldFront(K.shield, 9, hip - 4 + Math.round(s));
    }
    if (back && K.cloth) capeLife(K.cloth, [-6, sh + 2, -6.4 + sw * 0.5, hip - 2, -7 + sw, hip + 10], [6, sh + 2, 6.4 + sw * 0.5, hip - 2, 7 + sw, hip + 9]);
    /* the great helm: a cross of light steel around the eye slit in front, a plain back, the plume behind it */
    const h = sh, pl = K.plume;
    if (!back) { poly([-1, h - 12, 1, h - 16, 4 + sw, h - 17, 6 + sw, h - 14, 5, h - 10, 2, h - 11], pl[0]); line(2, h - 12, 5 + sw, h - 14, pl[1]); }
    rect(-3, h - 2, 7, 3, S[2]); rect(-4, h - 11, 9, 9, S[1]); rect(-3, h - 12, 7, 1, S[1]); rect(3, h - 11, 2, 9, S[2]); rect(-3, h - 12, 3, 1, S[0]); rect(-4, h - 10, 1, 7, S[0]); rect(-4, h - 3, 9, 1, S[2]);
    if (back) { rect(0, h - 11, 1, 8, S[2]); dot(-3, h - 4, S[3]); dot(3, h - 4, S[3]); poly([-1, h - 13, 2, h - 14, 4 + sw, h - 9, 4 + sw * 2, h - 3, 1 + sw * 2, h + 1, -1 + sw, h - 6], pl[0]); line(1, h - 12, 2 + sw * 2, h - 1, pl[1]); }
    else { rect(0, h - 12, 1, 9, S[0]); rect(-3, h - 8, 7, 1, '#141517'); dot(0, h - 8, S[1]); for (const d of [-2, 2]) { dot(d, h - 6, '#141517'); dot(d, h - 4, '#141517'); } }
    if (PLATE_FX[K.plate]) { [[0, h - 12], [-4, h - 7], [-7.5, sh + 1], [7.5, sh + 1], [-8.5, hip - 6], [-9, hip - 1], [9, hip - 1], [-4, hip], [-4, hip + 10], [-4, -1], [4, hip + 10], [4, -1]].forEach((p, i) => limb(i, p[0], p[1])); plateFront(K, h, sh, hip, back); }
  }
  function frame(look, view, f) {                 // look: the short text of packLook
    let sh = sheets.get(look); if (!sh) { if (sheets.size > 32) sheets.delete(sheets.keys().next().value); sheets.set(look, sh = { kit: lookKit(unpackLook(look)), pics: [] }); }
    const pic = still(sh, view, f), id = sh.kit.sword.fx, on = PLATE_FX[sh.kit.K.plate]; if (!id && !on) return pic;
    let q = pic.live; if (q && T >= q.t && T - q.t < 0.062) return q.cv; if (!q) { q = pic.live = { cv: mkCanvas(CW, CH), c: null, t: 0 }; q.c = q.cv.getContext('2d', MEM); } q.t = T; const c = q.c, b = pic.blade;   // fire, lightning, smoke and frost over a copy of the picture, 16 times a second
    c.clearRect(0, 0, CW, CH); c.drawImage(pic, 0, 0); if (on) on(c, pic.body, f < 8 ? 0.45 : 0, 1, 1); if (id && b) { fxBlade(c, id, b[0], b[1], b[2], b[3], 0); fxStill(c, id, b[0], b[1], b[2], b[3]); } return q.cv;
  }
  function still(sh, view, f) {
    const k = view * 10 + f; if (sh.pics[k]) return sh.pics[k];
    const cv = mkCanvas(CW, CH), c = cv.getContext('2d'), K = sh.kit.K, W = sh.kit.sword, go = f < 8 ? 1 : 0, ph = (f / 8) * R2, T0 = T; T = f * 0.29;   // capes and plumes read the clock: give every picture its own moment
    if (view > 2) { spr(c, CX, CY, 1); upright(K, W, ph, go, view === 4, f === 9 ? 1 : 0); }
    else {
      const A = 7.5, s = Math.sin(ph), co = Math.cos(ph), tilt = view === 1 ? 2.6 : view === 2 ? -2.6 : 0;
      drawHuman(c, CX, CY, 1, go ? { feet: [s * A, -Math.max(0, co) * 3 + s * tilt, -s * A, -Math.max(0, -co) * 3 - s * tilt], bob: Math.abs(s) > 0.8 ? -1 : 0, cape: 0.5 + Math.sin(ph * 2) * 0.12, arm: 0.85 + s * 0.08, reach: 0.75, wpn: -1.1, weapon: 'sword', off: 'down', lean: 1, still: true }
        : { still: true, feet: IDLE_FEET, bob: f === 9 ? 1 : 0, cape: 0.12, arm: 0.35, reach: 0.7, wpn: -1.45, weapon: 'sword', off: 'down' }, K, W);
    }
    T = T0; c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(240,168,96,0.10)'; c.fillRect(0, 0, CW, CH); const pic = sh.pics[k] = inked(cv, 'rgba(22,17,13,0.84)', W.fx || PLATE_FX[K.plate] ? MEM : undefined); pic.body = BODY.slice(); pic.blade = HELD.n ? HELD.p.slice(0, 4) : null; return pic;
  }
