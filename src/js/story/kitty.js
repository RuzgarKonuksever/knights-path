/* story/kitty.js: Kitty in the films, and the two of them from behind (part of Film) */


  /* ---------- Kitty: soft ovals between rump and chest, a head that can tilt, four paws and a tail, so she can trot, sit, stretch, rub and curl up ---------- */
  const C0 = { rx: -6, ry: -8, cx: 4, cy: -9, hx: 9, hy: -14, hr: 0, lk: 0, nx: 5, ny: 0, fx: 3, fy: 0, bx: -6, by: 0, dx: -8, dy: 0, ta: -2.1, tc: 0.22, tl: 13, tw: 0.12, tf: 0, eye: 0, arch: 0, rr: 4.2, cr: 3.7, ear: 0 };
  const SIT = { rx: -3, ry: -4.4, cx: 1.5, cy: -8, hx: 3, hy: -14, nx: 3, fx: 1.6, bx: 1, dx: -1, ta: 3.05, tc: 0.12, tl: 13, rr: 4.4, cr: 3.7 };
  const CURL = { rx: -3.4, ry: -4, cx: 2.6, cy: -3.6, hx: 5.4, hy: -4.6, hr: 0.12, nx: 6, fx: 5, bx: 0, dx: -1, ta: 2.5, tc: -0.5, tl: 17, tf: 1, tw: 0.02, rr: 4.4, cr: 4, eye: 2 };
  const LOAF = { rx: -4, ry: -4.6, cx: 3, cy: -4.8, hx: 6.4, hy: -9, nx: 6.5, fx: 5.4, bx: -1, dx: -2, ta: 2.9, tc: -0.12, tl: 14, rr: 4.4, cr: 4 };   // lying, head up
  const STRETCH = { rx: -6.5, ry: -9.5, cx: 5, cy: -3.6, hx: 10, hy: -5, nx: 13, fx: 11, bx: -6, dx: -8, ta: -1.6, tc: 0.3, eye: 1 };
  const kact = (keys, t, base) => { const p = Object.assign({}, C0, base); for (const k of keys) if (t > k[0]) { const u = smooth(t, k[0], k[0] + k[1]); for (const i in k[2]) p[i] += (k[2][i] - p[i]) * u; } return p; };
  const CST = 4.2, CCY = 2 * CST / 0.6;
  function paw(d, off, lift) { let p = d / CCY + off; p -= Math.floor(p); if (p < 0.6) return [CST - 2 * CST * p / 0.6, 0]; const u = (p - 0.6) / 0.4; return [-CST + 2 * CST * u * u * (3 - 2 * u), -Math.sin(Math.PI * u) * lift]; }
  /* trotting: d = distance, k: 0 standing .. 1 trotting */
  function trot(d, k, base) {
    const p = Object.assign({}, C0, base), a = paw(d, 0, 3), b = paw(d, 0.5, 3), e = paw(d, 0.06, 2.6), f = paw(d, 0.56, 2.6), bob = Math.abs(Math.sin(d / CCY * Math.PI * 2)) * 1.1 * k;
    p.nx += a[0] * k; p.ny += a[1] * k; p.fx += b[0] * k; p.fy += b[1] * k; p.bx += f[0] * k; p.by += f[1] * k; p.dx += e[0] * k; p.dy += e[1] * k; p.ry -= bob; p.cy -= bob * 0.8; p.hy -= bob * 0.7; return p;
  }
  function kitty(c, x, y, face, p, gear, t, o) { // o: { hold(x, y): in her mouth }
    o = o || {}; const Q = CAT, rx = p.rx, ry = p.ry, cx = p.cx, cy = p.cy; spr(c, x, y, face);
    const tail = () => { let px = rx - 2.6, py = ry - 1.2, a = p.ta + Math.sin(t * 2.1) * p.tw; const n = 6, L = p.tl / n; for (let i = 0; i < n; i++) { const nx = px + Math.cos(a) * L; let ny = py + Math.sin(a) * L; if (ny > -1) ny = -1; line(px, py, nx, ny, i > 4 ? Q.d : i % 2 && p.tf ? Q.d : Q.o, 2); px = nx; py = ny; a += p.tc + Math.sin(t * 2.6 - i * 0.7) * p.tw; } };
    if (p.tf < 0.5) tail();
    const leg = (jx, jy, fx, fy, col, sock) => { const mx = (jx + fx) / 2, my = (jy + fy) / 2; line(jx, jy, mx, my, col, 2); line(mx, my, fx, fy - 1, col, 2); rect(Math.round(fx) - 0.5, Math.round(fy) - 1, 2.4, 1, sock); };
    leg(rx, ry + 2, p.dx, p.dy, Q.d, Q.wD); leg(cx, cy + 2, p.fx, p.fy, Q.d, Q.wD);
    for (let k = 0; k <= 5; k++) { const u = k / 5; oval(lerp(rx, cx, u), lerp(ry, cy, u) - p.arch * Math.sin(u * Math.PI), lerp(p.rr, p.cr, u), lerp(p.rr, p.cr, u) * 0.95, Q.o); }
    for (let k = 0; k <= 4; k++) { const u = k / 4; oval(lerp(rx, cx, u) - 0.6, lerp(ry, cy, u) - p.arch * Math.sin(u * Math.PI) - p.cr * 0.55, 1.6, 0.9, Q.l); }   // light along her back
    if (Math.abs(cy - ry) < 3 && p.tf < 0.5) line(rx + 2, ry + p.rr * 0.7, cx + 1, cy + p.cr * 0.75, Q.w); else if (p.tf < 0.5) poly([cx + 0.6, cy - 2, cx + 3.4, cy - 1, cx + 3, cy + 5, cx + 1.4, cy + 5], Q.w);
    const dx = cx - rx, dy = cy - ry, dl = Math.max(1, Math.hypot(dx, dy)), ux = -dy / dl, uy = dx / dl; for (const u of [0.02, 0.34, 0.66]) { const mx = lerp(rx, cx, u), my = lerp(ry, cy, u) - p.arch * Math.sin(u * Math.PI), rr = lerp(p.rr, p.cr, u); line(mx - ux * rr * 0.86, my - uy * rr * 0.86, mx - ux * rr * 0.2 + 0.6, my - uy * rr * 0.2, Q.d); }   // tabby stripes
    if (p.tf < 0.5) { oval(rx + 0.8, ry + 1.4, 3, 3.1, Q.o); line(rx - 0.4, ry + 2.6, rx + 1.6, ry + 3.4, Q.d); }
    leg(rx + 1.4, ry + 2.4, p.bx, p.by, Q.o, Q.w); leg(cx + 1.2, cy + 2, p.nx, p.ny, Q.o, Q.w);
    if (p.tf >= 0.5) tail();
    const worn = gear === 'cape' || gear === 'wings', lies = ry > -6.4 && cy > ry - 3, up = !lies && cy > ry - 3; if (worn) catGear(gear, cx + (up ? 2.4 : 0.6), cy - (up ? 0.6 : 1.6), 0, 0, up ? { run: 1, still: true, back: [rx - 4, ry - 1.4 - p.arch * 0.5] } : lies ? { back: [rx - 0.5, ry + 1.6], low: true } : { back: [rx - 3, ry + 1.4] });
    const hx = Math.round(p.hx), hy = Math.round(p.hy), lk = Math.round(p.lk), ea = p.ear;
    spr(c, x + (face < 0 ? -hx : hx), y + hy, face, Math.abs(p.hr) > 0.05 ? { rot: p.hr } : null);
    if (gear !== 'none' && gear !== 'crown' && gear !== 'helmet' && !worn) catGear(gear, -1, 4, 0, -4);
    if (o.hold && o.behind) o.hold(4, 2);
    poly([-4, -1, -3 - ea, -7 + ea, 0, -3], Q.o); poly([1, -3, 4 + ea, -7 + ea, 4, -1], Q.o); disc(0, 0, 4, Q.o); dot(-2, -4, Q.inner); dot(3, -4, Q.inner); dot(-1, -4, Q.d); dot(1, -4, Q.d); dot(0, -3, Q.d); line(-3, -1, -3, 1, Q.d);
    rect(0 + lk, 1, 4, 2, Q.w); dot(2 + lk, 1, Q.nose);
    if (p.eye > 1.5) { rect(-2 + lk, 0, 2, 1, Q.pupil); rect(2 + lk, 0, 2, 1, Q.pupil); } else if (p.eye > 0.5) { dot(-2 + lk, 0, Q.pupil); dot(-1 + lk, -1, Q.pupil); dot(0 + lk, 0, Q.pupil); dot(2 + lk, 0, Q.pupil); dot(3 + lk, -1, Q.pupil); dot(4 + lk, 0, Q.pupil); }
    else { rect(-1 + lk, -1, 1, 2, Q.eye); dot(-1 + lk, 0, Q.pupil); rect(3 + lk, -1, 1, 2, Q.eye); dot(3 + lk, 0, Q.pupil); }
    if (gear === 'crown') catGear(gear, -1, 4, 0, -4); else if (gear === 'helmet') catGear(gear, -1, 4, 0, -4, { eyes: [-1, 3], shut: p.eye > 0.5 });
    if (o.hold && !o.behind) o.hold(4, 2);
  }
  /* Kitty from behind, on the way home: s = size, d = distance walked, look: 0 .. 1 she turns her head up to him (to the left) */
  function kittyBack(c, x, y, s, d, gear, t, look) {
    const Q = CAT, a = Math.sin(d / 3.4), sw = Math.sin(t * 2.2), bob = Math.abs(a) * 0.6, up = [Math.max(0, a) * 1.8, Math.max(0, -a) * 1.8], hx = -0.6 - look * 1.4; spr(c, x, y, 1, { s });
    rect(-2, -4, 4, 4, '#6e3f20'); for (const i of [0, 1]) { const px = i ? 1.6 : -4.4; rect(px, -6 - up[i], 2.8, 5, i ? Q.d : Q.o); rect(px, -1.6 - up[i], 2.8, 1.6, i ? Q.wD : Q.w); }   // hind legs in white socks, the front ones in the shade between them
    poly([hx - 4.2, -17.4 - bob, hx - 4.6, -22.8 - bob, hx - 0.8, -19.6 - bob], Q.o); poly([hx + 0.8, -19.6 - bob, hx + 4.6, -22.8 - bob, hx + 4.2, -17.4 - bob], Q.o); line(hx + 3.8, -21.4 - bob, hx + 3.6, -18.6 - bob, Q.d); line(hx - 3.8, -21.4 - bob, hx - 3.2, -19 - bob, Q.d);
    oval(hx, -16.4 - bob, 4.5, 3.7, Q.o); oval(hx - 1.4, -17.6 - bob, 1.8, 1.2, Q.l); line(hx, -19.4 - bob, hx, -17.4 - bob, Q.d);
    if (look > 0.5) { rect(hx - 6, -16.4 - bob, 2.6, 2.2, Q.w); dot(hx - 6, -16.4 - bob, Q.nose); rect(hx - 3.6, -18 - bob, 1, 1.4, Q.pupil); }
    const worn = gear === 'cape' || gear === 'wings' ? CAT_WEAR : null; if (gear === 'helmet') { oval(hx, -17 - bob, 5, 4.2, '#8e979b'); oval(hx - 1.4, -18.4 - bob, 2, 1.6, '#cfd5d7'); poly([hx - 4.6, -18 - bob, hx - 5, -23.6 - bob, hx - 1, -20 - bob], '#a7aeb2'); poly([hx + 1, -20 - bob, hx + 5, -23.6 - bob, hx + 4.6, -18 - bob], '#737b80'); poly([hx - 1.4, -21.4 - bob, hx + 1.4, -21.8 - bob, hx + 2 + sw * 0.5, -15 - bob, hx + sw, -11.4 - bob, hx - 1.4, -15 - bob], '#b8402c'); } else if (gear !== 'none' && !worn) catGear(gear, hx, -12 - bob, hx, -20 - bob);
    oval(-0.2, -12 - bob, 4, 1.4 + (1 - s) * 1.6, Q.d); oval(0, -7.8 - bob, 5.2, 4.7, Q.o); oval(-1.9, -9.4 - bob, 2.1, 2, Q.l); for (const k of [-1, 1]) { line(k * 4.6, -9 - bob, k * 2.6, -9.8 - bob, Q.d); line(k * 4.8, -6.4 - bob, k * 2.8, -7 - bob, Q.d); }
    if (gear === 'cape') { poly([-3.6, -13.4 - bob, 3.4, -13.4 - bob, 5.6 + sw * 0.3, -5, 2 + sw * 0.4, -3, -2 + sw * 0.4, -3.6, -5.8 + sw * 0.3, -4.6], worn.red); line(-3.4, -13 - bob, -5.4 + sw * 0.3, -5, worn.redL); line(1, -11 - bob, 1.6 + sw * 0.4, -4, worn.redD); rect(-3, -14 - bob, 6.4, 1.2, worn.gold); }
    else if (gear === 'wings') for (const m of [-1, 1]) for (let i = 4; i >= 0; i--) { const b = 0.95 - i * 0.3 + Math.sin(T * 2 + m) * 0.05, l = [10, 10.4, 9, 7, 5][i]; line(m * 1.6, -9.4 - bob, m * (1.6 + Math.cos(b) * l), -9.4 - bob - Math.sin(b) * l, worn.near[i & 1], 2); }
    line(1, -10.4 - bob, 6.4 + sw * 0.4, -12.6 - bob, Q.o, 2.4); line(6.4 + sw * 0.4, -12.6 - bob, 8.4 + sw, -17 - bob, Q.o, 2.2); line(8.4 + sw, -17 - bob, 7.8 + sw * 2, -20.6 - bob, Q.d, 2.2); line(7.8 + sw * 2, -20.6 - bob, 9.6 + sw * 2.4, -23 - bob, Q.d, 2);   // tail up, beside her head
  }
  /* the knight from behind: helm, his shield on his back over the cape, boots */
  function manBack(c, x, y, s, d, kit, t) {
    const K = kit.K, S = K.steel, C = K.cape, a = Math.sin(d / CYC * Math.PI * 2), bob = Math.abs(a) * 1, w = Math.sin(t * 2.4) * 1.4, W_ = K.shield; spr(c, x, y - bob * s, 1, { s });
    rect(-5, -5 - Math.max(0, a) * 3 + bob, 4, 5, K.boot[0]); rect(1.4, -5 - Math.max(0, -a) * 3 + bob, 4, 5, K.boot[1]); rect(-4.6, -14 - Math.max(0, a) * 2, 3.4, 10, K.leg[1]); rect(1.6, -14 - Math.max(0, -a) * 2, 3.4, 10, K.leg[2]);
    line(6, -20, 10, -5 + a, kit.sword ? kit.sword.dark || S[2] : S[2], 2); line(5.4, -22, 6.4, -24, kit.sword ? kit.sword.guard : K.trim, 2);
    poly([-6.5, -33, 6.5, -33, 8.4 + w * 0.6, -18, 9.6 + w, -6, 4 + w, -7.4, 0.5 + w, -5.4, -4 + w, -7.2, -9 + w, -5.8, -8 + w * 0.6, -18], C[0]);
    for (const k of [-4, 0.5, 4.6]) line(k * 0.8, -30, k * 1.5 + w, -8, C[1]); line(-6.5, -32, -8.6 + w, -7, C[2]);
    if (K.cloth) capeLife(K.cloth, [-6.5, -32, -8 + w * 0.6, -18, -9 + w, -7], [6.5, -32, 8.4 + w * 0.6, -18, 9.6 + w, -8]);
    line(-6.4, -30, -7.6 - a, -19, S[1], 3); line(6.4, -30, 7.6 - a, -19, S[2], 3); oval(-6, -32, 3.2, 2.6, S[0]); oval(6, -32, 3.2, 2.6, S[1]);
    if (W_) { poly([-5.6, -31, 5.6, -31, 5.2, -21, 0, -14.4, -5.2, -21], W_.rim); poly([-4.4, -30, 4.4, -30, 4, -21.4, 0, -16.2, -4, -21.4], W_.field); poly([0, -30, 4.4, -30, 4, -21.4, 0, -16.2], W_.fieldD); rect(-0.6, -29, 1.4, 10, W_.mark); rect(-3, -26.4, 6.2, 1.4, W_.mark); line(-5.4, -31, 5.4, -31, W_.rimL); }
    rect(-3, -36, 6, 3, S[2]); rect(-4.4, -46, 9, 10.6, S[1]); rect(-3.4, -47, 7, 1, S[0]); rect(-4.4, -46, 2, 10.6, S[0]); rect(2.6, -46, 2, 10.6, S[2]); rect(-4.4, -37.4, 9, 1, S[2]); rect(-0.4, -46, 1, 9, S[2]);
    if (K.plume) { poly([-1, -48, 1.4, -48, 3 + w * 0.6, -40, 1.4 + w, -34, -1.6 + w, -35.4, -1.2, -41], K.plume[0]); line(1, -47, 1.6 + w * 0.8, -36, K.plume[1]); }
    if (PLATE_FX[K.plate]) { plateFront(K, -35, -33, -20, true); [[0, -47], [-4, -42], [-7, -32], [7, -32], [-8, -25], [-8, -19], [8, -19], [-4, -20], [-3, -11], [-3, -2], [3, -11], [3, -2]].forEach((q, i) => limb(i, q[0], q[1])); plateLife(c, K, 0.2, 1, s); }
  }
