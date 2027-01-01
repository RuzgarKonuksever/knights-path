/* art/lands/ground.js: the ground under the fight, and what stands in front of it */

/* ---------- ground strips (scroll 1:1 with the fight) & foreground ---------- */
function genGround(name, th) {
  const P = 320, y1 = GROUND + 48, L = layer(P, GROUND - 12, y1), q = th.gnd, r = rng(name.length * 131 + 3);
  if (name === 'keep' || name === 'crypt' || name === 'shadow') {   // flagstones (snow at the keep, bones in the crypt)
    rect(0, GROUND, P, 48, q.mortar);
    let y = GROUND + 1;
    for (const hh of [5, 7, 9, 11, 13, 15]) {
      const shift = (r() * P) | 0; let x = 0;
      while (x < P) {
        let w = 14 + ((r() * 14) | 0) + hh; if (x + w > P - 8) w = P - x;
        const col = q.stone[(r() * 3) | 0], crack = r() < 0.25, cx = (r() * w) | 0;
        for (const off of [0, -P]) {
          const sx = x + shift + off; rect(sx + 1, y, w - 1, hh - 1, col); rect(sx + 1, y, w - 1, 1, q.hi);
          if (crack) line(sx + cx, y + 1, sx + cx + 3, y + hh - 2, q.mortar);
        }
        x += w;
      }
      y += hh;
    }
    if (name !== 'keep') groundExtras(name, L, q, r, P);
    else for (let x = 0; x < P; x++) { rect(x, GROUND - 1, 1, 2, q.snow); if (r() < 0.35) dot(x, GROUND - 2, q.snow); if (r() < 0.25) dot(x, GROUND + 1, q.snowD); }
    if (name === 'keep') for (let i = 0; i < 70; i++) dot(r() * P, GROUND + 2 + r() * 40, r() < 0.5 ? q.snowD : q.snow);
  } else if (NEW_GROUND[name]) { NEW_GROUND[name](L, q, r, P, y1);
  } else if (name === 'village') {
    rect(0, GROUND, P, 48, q.road);
    for (let y = GROUND + 18; y < y1; y++) for (let x = 0; x < P; x++) if (bay(x, y) < (y - GROUND - 18) / 40) dot(x, y, q.roadD);
    for (const ry of [GROUND + 10, GROUND + 24]) for (let x = 0; x < P; x++) { const w = Math.round(Math.sin((x / P) * Math.PI * 4) * 1.2); rect(x, ry + w, 1, 2, q.rut); dot(x, ry + w - 1, q.roadL); }
    for (let i = 0; i < 40; i++) { const x = 4 + r() * (P - 8), y = GROUND + 4 + r() * 38; oval(x, y, 1 + r() * 1.5, 0.8 + r() * 0.8, r() < 0.5 ? q.stone : q.stoneD); }
    for (let i = 0; i < 60; i++) dot(r() * P, GROUND + 2 + r() * 40, r() < 0.5 ? q.roadL : q.straw);
    for (let x = 0; x < P; x++) {
      rect(x, GROUND - 1, 1, 3, q.grass); const n = r();
      if (n < 0.45) { const h = 1 + ((r() * 4) | 0); rect(x, GROUND - 1 - h, 1, h, n < 0.15 ? q.grassL : n < 0.3 ? q.grass : q.grassD); }
      if (r() < 0.04) { rect(x, GROUND - 9, 1, 8, q.straw); dot(x, GROUND - 10, q.grassL); }
      dot(x, GROUND + 2, q.grassD);
    }
  } else {
    rect(0, GROUND, P, 48, q.soil);
    for (let y = GROUND + 14; y < y1; y++) for (let x = 0; x < P; x++) if (bay(x, y) < (y - GROUND - 14) / 34) dot(x, y, q.soilD);
    for (let i = 0; i < 46; i++) { const x = r() * P, y = GROUND + 6 + r() * 36; oval(x, y, 1.5 + r() * 2.5, 1 + r(), r() < 0.6 ? q.soilL : q.soilD); }
    for (let i = 0; i < 6; i++) { let x = r() * P, y = GROUND + 4 + r() * 12; for (let k = 0; k < 14; k++) { dot(x, y, q.soilD); x += 1; if (r() < 0.4) y += 1; } }
    for (let i = 0; i < 16; i++) { const x = 6 + r() * (P - 12), y = GROUND + 8 + r() * 32, rx = 1.5 + r() * 3, ry = 1 + r() * 1.6; oval(x, y + 1, rx, ry, q.stoneD); oval(x, y, rx, ry, q.stone); dot(x - rx * 0.4, y - ry * 0.5, q.stoneL); }
    for (let x = 0; x < P; x++) {
      rect(x, GROUND - 1, 1, 4, q.grass); const n = r();
      if (n < 0.45) { const h = 1 + Math.floor(r() * 4); rect(x, GROUND - 1 - h, 1, h, n < 0.15 ? q.grassL : n < 0.3 ? q.grass : q.grassD); }
      if (r() < 0.5) dot(x, GROUND - 1, q.grassL);
      dot(x, GROUND + 3, q.grassD); if (r() < 0.3) dot(x, GROUND + 4, q.grassD);
    }
    for (let i = 0; i < 36; i++) { const x = r() * P, y = GROUND + 1 + r() * 8, col = th.leaf[(r() * th.leaf.length) | 0]; dot(x, y, col); if (r() < 0.5) dot(x + 1, y, col); }
    for (let i = 0; i < 3; i++) { const x = 10 + r() * (P - 20); rect(x, GROUND - 3, 1, 2, '#cbbfa6'); rect(x - 1, GROUND - 4, 3, 1, '#87503a'); dot(x, GROUND - 5, '#87503a'); }
  }
  return done(L, { f: 1 });
}
function fern(x, by, s, cols) {
  for (let k = -2; k <= 2; k++) {
    let px = x, py = by; const ang = -Math.PI / 2 + k * 0.45, len = s * (1 - Math.abs(k) * 0.16), dir = k < 0 ? -1 : 1;
    for (let i = 0; i < len; i++) {
      const a = ang + (i / len) * 0.9 * dir; px += Math.cos(a); py += Math.sin(a);
      dot(px, py, cols[0]); if (i % 2 === 0 && i > 1 && i < len - 1) { dot(px - 1, py + 1, cols[1]); dot(px + 1, py + 1, cols[1]); }
    }
  }
}
function genFore(name, th) {
  const P = 420, y1 = GROUND + 48, L = layer(P, GROUND + 4, y1), r = rng(name.length * 53 + 11);
  for (let i = 0; i < 6; i++) {
    const x = 20 + i * 70 + r() * 30;
    if (name === 'keep') {
      const w = 14 + r() * 22; oval(x, y1 - 2, w, 7 + r() * 4, '#8d95a1'); oval(x - 1, y1 - 3, w - 2, 6 + r() * 3, '#c6ccd4');
      for (let k = 0; k < 3; k++) { const sx = x - w * 0.6 + r() * w; oval(sx, y1 - 6 - r() * 3, 2 + r() * 2, 1.5 + r(), '#3e434b'); }
    } else if (name === 'village') {
      for (let k = 0; k < 9; k++) { const sx = x + k * 1.6 - 7, tx = x + (k - 4) * 2.2, ty = y1 - 14 - r() * 9; line(sx, y1, tx, ty, k % 2 ? '#8d7442' : '#6e5c36'); rect(tx - 1, ty - 3, 2, 3, '#b49655'); }
    } else if (NEW_FORE[name]) NEW_FORE[name](x, y1, r);
    else fern(x, y1 - 1, 10 + r() * 7, th.fern);
  }
  return done(L, { f: 1.16 });
}
