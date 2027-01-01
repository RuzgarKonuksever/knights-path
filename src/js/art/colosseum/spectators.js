/* art/colosseum/spectators.js: the small knights on the seats: how they look, come, sit and leave (part of Stands) */

  /* ---------- a small knight on the seats, seen from the front (or from behind, when he goes): painted when he is first needed, then kept ----------
     o: hip how high his hip is (8 he sits, 13 he stands), arms 0 both hands on the sword before him / 1 the sword beside him, look -1 0 1, low 1 = breathed out, step -1 0 1 which foot is up, back */
  const CW = 32, CH = 42, CX = 15, CY = 38, pics = new Map();
  /* the special armors and capes have the same signs as in art/effects/armor.js, only small: lightning lines, ice crystals, golden rims, a glow in the dark; stars and embers on the cloth */
  function signs(K, sh, hip, sit, chest, back) {
    const p = K.plate, h = sh, d = (c, ...at) => { for (let i = 0; i < at.length; i += 2) dot(at[i], at[i + 1], c); };
    if (p === 'storm') { d('#d9c4ff', -2, h - 8, -3, h - 7, -2, h - 6, -7, sh + 3, -6, sh + 4, -7, sh + 5, 7, sh + 3, 6, sh + 4, -4, hip + 3, -3, hip + 4); d('#ffffff', -3, h - 7, -6, sh + 4, 3, hip + 3); if (chest) { rect(-1, sh + 2, 3, 5, K.coat[0]); d('#e9dcff', 1, sh + 2, 0, sh + 3, 1, sh + 4, 0, sh + 4); d('#b48cff', 0, sh + 5, -1, sh + 6); } }
    else if (p === 'ice') { rect(-3, h - 10, 1, 3, '#a8dcf8'); rect(-1, h - 12, 1, 4, '#ffffff'); rect(0, h - 10, 1, 2, '#d8f4ff'); rect(2, h - 10, 1, 2, '#d8f4ff'); for (const s of [-1, 1]) { rect(s * 7, sh - 2, 1, 2, '#ffffff'); rect(s * 6, sh - 1, 1, 1, '#d8f4ff'); } rect(-3, h - 1, 7, 1, '#e8f8ff'); d('#ffffff', -4, hip + 2, 4, hip + 2, -7, sh + 5); if (chest) { rect(-1, sh + 2, 3, 5, K.coat[0]); rect(0, sh + 2, 1, 5, '#d8f4ff'); rect(-2, sh + 4, 5, 1, '#d8f4ff'); } }
    else if (p === 'holy') { rect(-3, h - 1, 7, 1, '#e8c25a'); rect(-7, sh + 2, 4, 1, '#e8c25a'); rect(5, sh + 2, 3, 1, '#d2a848'); d('#fffbe6', -2, h - 7, -6, sh); }
    else if (p === 'dragon') { d('#ffb04a', -7, sh, -5, sh, 6, sh, -3, h - 7, -5, hip + 1, 5, hip + 1); d('#ffe08a', -6, sh); }
    else if (p === 'shade' && !back) d('#c48cff', -1, h - 5, 1, h - 5);
    if (K.cloth === 'night') d('#eaf0ff', ...(back ? [-4, sh + 3, 1, sh + 6, 5, sh + 9, -5, hip + 3, 0, hip + 4] : sit ? [-8, hip, -7, hip - 3, 8, hip + 1] : [-6, hip + 2, 6, hip + 1]));
    else if (K.cloth === 'flame') { if (back) { line(-6, hip + 5, 7, hip + 5, '#ffa83c'); d('#ffe08a', -5, hip + 6, 0, hip + 5, 4, hip + 6); } else d('#ffe08a', ...(sit ? [-9, hip + 2, -8, hip + 1, -7, hip + 2, 9, hip + 2, 8, hip + 2] : [-7, hip + 5, -6, hip + 4, 7, hip + 5])); }
  }
  function figure(K, W, o) {
    const S = K.steel, C = K.coat, D = K.cape, Q = K.leg, F = K.plume, hip = -o.hip, sh = hip - 8 + (o.low || 0), sit = o.hip < 9, lk = o.look || 0, st = o.step || 0, side = o.arms === 1 || !sit;
    const helm = () => {
      const h = sh, x = lk;
      if (o.back) { rect(-3, h - 7, 7, 7, S[1]); rect(-2, h - 8, 5, 1, S[1]); rect(2, h - 7, 2, 7, S[2]); rect(-3, h - 6, 1, 5, S[0]); rect(-3, h - 1, 7, 1, S[2]); poly([-1, h - 9, 2, h - 9, 4, h - 5, 3, h, 0, h + 1, 0, h - 5], F[0]); line(1, h - 8, 2, h - 1, F[1]); return; }
      if (x < 1) poly([0, h - 7, 1, h - 10, 4, h - 11, 6, h - 9, 6, h - 5, 4, h - 6, 3, h - 7], F[0]); else poly([1, h - 7, 0, h - 10, -3, h - 11, -5, h - 9, -5, h - 5, -3, h - 6, -2, h - 7], F[0]);
      line(x < 1 ? 2 : -1, h - 9, x < 1 ? 5 : -4, h - 6, F[1]);
      rect(-3, h - 7, 7, 7, S[1]); rect(-2, h - 8, 5, 1, S[1]); rect(x < 0 ? 1 : 2, h - 7, x < 0 ? 3 : 2, 7, S[2]); rect(-3, h - 6, x > 0 ? 2 : 1, 5, x > 0 ? S[2] : S[0]); rect(-2, h - 8, 2, 1, S[0]); rect(-3, h - 1, 7, 1, S[2]);
      rect(x * 2, h - 8, 1, 7, S[0]); rect(-2 + x, h - 5, 5, 1, '#121115'); dot(x * 2, h - 5, S[1]); dot(-2 + x * 2 + (x > 0 ? 1 : 0), h - 3, '#1c1a20'); dot(2 + x * 2 - (x < 0 ? 1 : 0), h - 3, '#1c1a20');
    };
    const legs = () => {
      const a = st < 0 ? 2 : 0, b = st > 0 ? 2 : 0, y = sit ? hip + 2 : hip + 3;
      rect(-4, y, 3, -1 - a - y, Q[1]); rect(-4, y, 1, -1 - a - y, Q[0]); rect(2, y, 3, -1 - b - y, Q[1]); rect(4, y, 1, -1 - b - y, Q[2]);
      rect(-5, -2 - a, 4, 2, K.boot[0]); rect(2, -2 - b, 4, 2, K.boot[1]);
    };
    if (o.back) {
      legs(); rect(-7, sh + 1, 3, 3, S[1]); rect(5, sh + 1, 3, 3, S[2]); poly([-5, sh, 6, sh, 8, hip + 5, 5, hip + 8, 0, hip + 7, -4, hip + 8, -7, hip + 5], D[0]); line(3, sh + 1, 6, hip + 6, D[1], 2); line(-1, sh + 3, -2, hip + 6, D[1]); line(-5, sh + 1, -7, hip + 4, D[2]); rect(-4, sh, 9, 1, D[2]); helm(); signs(K, sh, hip, sit, false, true); return;
    }
    /* the cape behind him, over the seat */
    if (sit) { poly([-5, sh + 1, 6, sh + 1, 9, hip - 1, 10, hip + 3, -9, hip + 3, -8, hip - 1], D[0]); rect(6, sh + 4, 3, 7, D[1]); line(-6, sh + 3, -9, hip + 2, D[2]); }
    else { poly([-5, sh + 1, 6, sh + 1, 8, hip + 6, -7, hip + 6], D[0]); rect(5, sh + 3, 2, 10, D[1]); line(-5, sh + 3, -7, hip + 5, D[2]); }
    legs();
    /* body: the coat with the gold cross, the lap, the belt */
    rect(-4, sh + 1, 9, hip - sh - 1, C[0]); rect(-4, sh + 1, 2, hip - sh - 1, C[2]); rect(3, sh + 1, 2, hip - sh - 1, C[1]); rect(-4, sh + 1, 9, 1, K.trim); rect(0, sh + 2, 1, 5, K.trim); rect(-1, sh + 3, 3, 1, K.trim);
    rect(-4, hip - 1, 9, 1, K.belt);
    if (sit) { rect(-5, hip, 11, 2, C[0]); rect(1, hip, 5, 2, C[1]); rect(-5, hip + 1, 3, 2, S[1]); dot(-4, hip + 1, S[0]); rect(3, hip + 1, 3, 2, S[2]); dot(4, hip + 1, S[1]); }
    else { rect(-4, hip, 9, 4, C[0]); rect(1, hip, 4, 4, C[1]); rect(-4, hip + 4, 9, 1, K.trim); }
    /* the sword and the arms */
    const blade = (x, y0, y1) => { rect(x, y0, 1, y1 - y0, W.light); rect(x + 1, y0, 1, y1 - y0 - 1, W.mid); rect(x - 2, y0 - 1, 6, 1, W.guard); rect(x, y0 - 4, 2, 3, W.grip); rect(x, y0 - 5, 2, 1, W.guard); };
    if (side) blade(8, sh + 5, 0); else blade(0, sh + 7, 0);
    rect(-7, sh + 3, 2, 4, S[2]); rect(6, sh + 3, 2, 3, S[3]);
    if (side) { line(-6, sh + 6, -4, hip, S[2], 2); rect(-5, hip - 1, 2, 2, K.glove); line(6, sh + 5, 7, sh + 3, S[3], 2); rect(7, sh + 1, 3, 2, K.glove); }
    else { line(-6, sh + 7, -2, sh + 5, S[1], 2); line(6, sh + 7, 3, sh + 5, S[2], 2); rect(-1, sh + 3, 4, 2, K.glove); }
    rect(-7, sh, 4, 3, S[1]); rect(-7, sh, 3, 1, S[0]); rect(5, sh, 3, 3, S[2]); rect(5, sh, 2, 1, S[1]);
    helm(); signs(K, sh, hip, sit, side, false);
  }
  function pic(look, key, o) {
    let m = pics.get(look); if (!m) { if (pics.size > 40) pics.delete(pics.keys().next().value); pics.set(look, m = { kit: lookKit(unpackLook(look)) }); } if (m[key]) return m[key];
    const cv = mkCanvas(CW, CH), c = cv.getContext('2d'), sil = mkCanvas(CW, CH), s = sil.getContext('2d'), out = mkCanvas(CW, CH), q = out.getContext('2d'); spr(c, CX, CY, o.mirror ? -1 : 1); figure(m.kit.K, m.kit.sword, o);
    s.drawImage(cv, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = 'rgba(30,18,26,0.86)'; s.fillRect(0, 0, CW, CH); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(104,62,80,0.15)'; c.fillRect(0, 0, CW, CH); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) q.drawImage(sil, x, y); q.drawImage(cv, 0, 0);   // a dark line around him, like the fighters have
    return (m[key] = out);
  }

  /* ---------- who watches: he comes down two rows and sits down, breathes, looks slowly left and right, and goes the same way ---------- */
  const glows = {}, glow = (col) => { let g = glows[col]; if (!g) { g = glows[col] = mkCanvas(22, 22); const c = g.getContext('2d'), q = c.createRadialGradient(11, 11, 0, 11, 11, 11); q.addColorStop(0, rgba(col, 0.55)); q.addColorStop(0.5, rgba(col, 0.2)); q.addColorStop(1, rgba(col, 0)); c.fillStyle = q; c.fillRect(0, 0, 22, 22); } return g; };
  const now = [], order = [], ease = (v) => v * v * (3 - 2 * v);
  const above = (u) => { if (u >= 0.7) return 0; const p = Math.max(0, u) / 0.35, n = Math.min(1, Math.floor(p)); return 16 - 8 * (n + ease(Math.min(1, p - n))); };   // how far above his seat he still is, u seconds after he came
  /* what lives on special gear, a few pixels each: a = armor or sword, x0..x1 / y0..y1 where it is, n how many */
  const BIT = { dragon: ['#ffd060', '#ff8a2c', '#d8481e'], fire: ['#ffd060', '#ff8a2c', '#d8481e'], storm: ['#ffffff', '#d9c4ff', '#8a68e0'], shade: ['#a070e0', '#6a42a8', '#3a2460'], ice: ['#ffffff', '#c4ecff', '#8fd2f6'], holy: ['#fffbe6', '#ffdf8a', '#e8b84a'] };
  function bits(c, a, x0, x1, y0, y1, n, t, k) {
    const C = BIT[a]; if (!C) return;
    if (a === 'storm') { const f = Math.floor(t * 12); if (h2(f >> 1, k, 41) > 0.3) return; let x = lerp(x0, x1, h2(f, k, 42)), y = lerp(y0, y1, h2(f, k, 43)); for (let i = 0; i < 5; i++) { c.fillStyle = C[i & 1]; c.fillRect(Math.round(x), Math.round(y), 1, 1); x += h2(f, k + i, 44) < 0.5 ? -1 : 1; y += 1; } return; }
    for (let i = 0; i < n; i++) {
      const s = t * (a === 'ice' ? 0.45 : a === 'holy' ? 0.6 : 0.9) + i / n + h2(k, i, 45), j = Math.floor(s), z = s - j, x = Math.round(lerp(x0, x1, h2(j, k + i * 9, 46)) + Math.sin(z * 5 + i) * 0.8), y = Math.round(lerp(y0, y1, h2(j, k + i * 9, 47)) + (a === 'ice' ? z * 9 : -z * 6)); if (z > 0.8) continue;
      c.fillStyle = C[z < 0.25 ? 0 : z < 0.55 ? 1 : 2]; c.fillRect(x, y, 1, 1); if (z < 0.3 && (a === 'dragon' || a === 'fire' || a === 'shade')) c.fillRect(x, y + 1, 1, 1); else if (a === 'holy' && z > 0.1 && z < 0.24 && i === 0) { c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); }
    }
  }
  function sitters(c, list, t) {
    const off = Math.floor((G ? G.camX : 0) * FA) - WB.M, Y = VIEW_Y0 - WB.M; now.length = 0; if (!order.length) order.push(...seats.map((_, i) => i).sort((a, b) => seats[a][1] - seats[b][1]));   // the back row first
    for (let i = 0; i < list.length; i++) { const q = list[i]; if (q) now[q.seat == null ? i : q.seat] = q; }
    let fx = 0, n = 0; if (G) { if (!G.noHero) { fx += G.hero.x; n++; } for (const e of G.enemies) if (e.type === 'rival' && !(e.unseen > 0)) { fx += e.x; n++; } } fx = n ? fx / n - G.camX + WB.M : WB.w / 2;   // where the fight is (their eyes do not give away where somebody invisible stands)
    for (const k of order) {
      const q = now[k]; if (!q) continue;
      const u = t - q.at, v = q.out ? t - q.out : -1; if (u < 0 || v > 0.95) continue;
      const sd = h2(k, String(q.n).length, 3), arms = h2(k, 5, 9) < 0.42 ? 1 : 0, x = Math.round(seats[k][0]) - off; if (x < -20 || x > WB.w + 20) continue; let y = seats[k][1] - Y, a = 1, key, o;
      if (v >= 0) {                                 // he gets up, turns round and goes up again (or turns round where he is, if he has not sat down yet)
        const from = above(q.out - q.at); if (v < 0.12 && !from) { key = 'm'; o = { hip: 10, arms: 1 }; } else if (v < 0.24 && !from) { key = 'w0'; o = { hip: 13 }; }
        else { const p = Math.max(0, v - 0.24) / 0.35, m = Math.min(1, Math.floor(p)), f = Math.min(1, p - m), st = f < 0.5 ? (m ? 1 : -1) : 0; y -= Math.round(Math.max(from, 8 * (m + ease(f))) + Math.sin(f * Math.PI) * 1.6); a = Math.min(1, (0.95 - v) / 0.3); key = 'b' + st; o = { hip: 13, back: true, step: st }; }
      } else if (u < 0.7) {                         // down two rows
        const f = (u / 0.35) % 1, st = f < 0.5 ? (u > 0.35 ? 1 : -1) : 0; y -= Math.round(above(u) + Math.sin(f * Math.PI) * 1.6); a = Math.min(1, u / 0.25); key = 'w' + st; o = { hip: 13, step: st };
      } else if (u < 0.86) { key = 'm'; o = { hip: 10, arms: 1 }; }
      else {                                        // mostly he looks where the fight is, now and then slowly to the other side
        const f = (t * (0.07 + sd * 0.05) + sd * 7) % 1, there = fx < x - 78 ? -1 : fx > x + 78 ? 1 : 0, look = f < 0.62 ? there : f < 0.74 ? -1 : f < 0.8 ? 0 : f < 0.92 ? 1 : 0, low = Math.sin(t * 1.9 + sd * 40) > 0.4 ? 1 : 0; key = 's' + arms + look + low; o = { hip: 8, arms, look, low };
      }
      const cv = pic(q.l, key, o), kit = pics.get(q.l).kit, g = kit.sword.glow; if (a < 1) c.globalAlpha = a;
      if (o.hip === 8) { c.fillStyle = 'rgba(38,20,34,0.34)'; c.fillRect(x - 8, y, 18, 1); }
      if (g && !o.back) c.drawImage(glow(g), x + (o.arms === 0 ? 0 : 8) - 11, y - 16);
      c.drawImage(cv, x - CX, y - CY); if (a < 1) c.globalAlpha = 1;
      if (o.hip === 8) { const bx = x + (arms ? 8 : 0); if (kit.sword.fx) bits(c, kit.sword.fx, bx - 1, bx + 2, y - 10, y - 3, 2, t, k + 50); if (kit.armor.sp) bits(c, kit.armor.id, x - 8, x + 8, y - 20, y - 11, 3, t, k); }
    }
  }
