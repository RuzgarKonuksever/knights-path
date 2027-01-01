/* art/lands/north-ground.js: the ground of the later lands */
/* the ground strips of the new lands (the flagstones of the crypt and the castle share the keep's code) */
function groundExtras(name, L, q, r, P) {
  if (name === 'crypt') {
    for (let i = 0; i < 9; i++) { const x = 8 + r() * (P - 16), y = GROUND + 4 + r() * 30, a = r() * 3, cx = Math.cos(a) * 3, sy = Math.sin(a); line(x - cx, y - sy, x + cx, y + sy, q.bone); dot(x - cx, y - sy, q.boneD); dot(x + cx, y + sy, q.boneD); }
    for (let i = 0; i < 2; i++) { const x = 20 + r() * (P - 40), y = GROUND + 6 + r() * 20; oval(x, y, 3, 2.5, q.bone); dot(x - 1, y, '#1a1612'); dot(x + 1, y, '#1a1612'); rect(x - 1, y + 2, 3, 1, q.boneD); }
    L.props = [{ type: 'candle', x: 70, y: GROUND - 1 }, { type: 'candle', x: 76, y: GROUND }, { type: 'candle', x: 250, y: GROUND - 1 }];
  }
  for (let i = 0; i < 44; i++) dot(r() * P, GROUND + 1 + r() * 40, q.moss);
  for (let x = 0; x < P; x++) if (r() < 0.28) dot(x, GROUND, q.hi);
}
const NEW_GROUND = {
  frost(L, q, r, P, y1) {
    rect(0, GROUND, P, 48, q.snow);
    for (let y = GROUND + 10; y < y1; y++) for (let x = 0; x < P; x++) if (bay(x, y) < (y - GROUND - 10) / 46) dot(x, y, q.snowD);
    for (let i = 0; i < 30; i++) rect(r() * P, GROUND + 4 + r() * 40, 3 + r() * 6, 1, q.snowDD);
    for (let i = 0; i < 12; i++) { const x = 8 + r() * (P - 16), y = GROUND + 8 + r() * 30, rx = 2 + r() * 4, ry = 1 + r() * 2; oval(x, y + 1, rx, ry, q.rockD); oval(x, y, rx, ry, q.rock); dot(x - rx * 0.4, y - ry * 0.5, q.rockL); oval(x - 0.5, y - ry * 0.7, rx * 0.8, ry * 0.45, q.snowL); }
    for (let x = 0; x < P; x++) { const h = Math.max(1, Math.round(1.5 + Math.sin(x * 0.0982) * 1.2 + r() * 1.2)); rect(x, GROUND - h, 1, h + 1, q.snowL); if (r() < 0.2) dot(x, GROUND + 1, q.snowD); }
  },
  icecave(L, q, r, P, y1) {
    rect(0, GROUND, P, 48, q.ice);
    for (let y = GROUND + 6; y < y1; y++) for (let x = 0; x < P; x++) if (bay(x, y) < (y - GROUND - 6) / 40) dot(x, y, q.iceD);
    for (let i = 0; i < 9; i++) { let x = r() * P, y = GROUND + 3 + r() * 30; for (let k = 0; k < 18; k++) { dot(x, y, q.crack); x += 1; y += r() < 0.5 ? 0 : r() < 0.5 ? 1 : -1; } }
    for (let i = 0; i < 40; i++) dot(r() * P, GROUND + 2 + r() * 40, q.iceL);
    for (let i = 0; i < 8; i++) { const x = 6 + r() * (P - 12), y = GROUND + 10 + r() * 30, rx = 2 + r() * 3; oval(x, y, rx, 1 + r(), q.rockD); oval(x, y - 0.5, rx - 0.5, 1, q.rock); }
    for (let x = 0; x < P; x++) { rect(x, GROUND - 1, 1, 2, q.iceL); if (r() < 0.3) dot(x, GROUND - 2, q.iceL); if (r() < 0.2) dot(x, GROUND + 1, q.iceL); }
  },
  swamp(L, q, r, P, y1) {
    rect(0, GROUND, P, 48, q.mud);
    for (let y = GROUND + 12; y < y1; y++) for (let x = 0; x < P; x++) if (bay(x, y) < (y - GROUND - 12) / 36) dot(x, y, q.mudD);
    for (let i = 0; i < 5; i++) { const x = 30 + r() * (P - 60), y = GROUND + 12 + r() * 24, rx = 8 + r() * 14, ry = 2 + r() * 2; oval(x, y, rx + 1, ry + 1, q.mudD); oval(x, y, rx, ry, q.water); line(x - rx * 0.5, y - ry * 0.3, x + rx * 0.2, y - ry * 0.3, q.waterL); }
    for (let i = 0; i < 40; i++) oval(r() * P, GROUND + 4 + r() * 38, 1 + r() * 2, 0.8 + r() * 0.6, r() < 0.5 ? q.mudL : q.mudD);
    for (let x = 0; x < P; x++) {
      rect(x, GROUND - 1, 1, 4, q.grass); const n = r();
      if (n < 0.55) { const h = 1 + Math.floor(r() * 6); rect(x, GROUND - 1 - h, 1, h, n < 0.18 ? q.grassL : n < 0.36 ? q.grass : q.grassD); }
      if (r() < 0.3) dot(x, GROUND + 3, q.moss);
    }
  },
  burning(L, q, r, P, y1) { scorched(q, r, P, y1, false); },
  volcano(L, q, r, P, y1) { scorched(q, r, P, y1, true); }
};
function scorched(q, r, P, y1, vol) {   // burnt soil with embers, or dark basalt with glowing cracks (they only glow, they do not burn)
  rect(0, GROUND, P, 48, vol ? q.rock : q.soil);
  for (let y = GROUND + 12; y < y1; y++) for (let x = 0; x < P; x++) if (bay(x, y) < (y - GROUND - 12) / 36) dot(x, y, vol ? q.rockD : q.soilD);
  for (let i = 0; i < 40; i++) oval(r() * P, GROUND + 4 + r() * 38, 1 + r() * 2.5, 0.8 + r() * 0.8, vol ? (r() < 0.5 ? q.rockL : q.rockD) : r() < 0.5 ? q.ash : q.soilL);
  for (let i = 0; i < (vol ? 7 : 4); i++) { let x = r() * P, y = GROUND + 6 + r() * 30; for (let k = 0; k < 16; k++) { dot(x, y, vol ? q.crack : q.ember); if (k % 3 === 1) dot(x, y - 1, vol ? q.crackL : q.emberL); x += 1; if (r() < 0.4) y += r() < 0.5 ? 1 : -1; } }
  for (let x = 0; x < P; x++) {
    if (vol) { rect(x, GROUND - 1, 1, 2, q.rockL); if (r() < 0.2) dot(x, GROUND - 2, q.rockL); }
    else { rect(x, GROUND - 1, 1, 3, q.grass); const n = r(); if (n < 0.3) { const h = 1 + Math.floor(r() * 3); rect(x, GROUND - 1 - h, 1, h, n < 0.1 ? q.ash : q.grassD); } if (r() < 0.04) dot(x, GROUND - 2, q.ember); }
  }
}
const NEW_FORE = {
  frost(x, y1, r) { const w = 14 + r() * 22; oval(x, y1 - 2, w, 9 + r() * 4, '#a8b4c0'); oval(x - 1, y1 - 3, w - 2, 8 + r() * 3, '#e4eaef'); },
  icecave(x, y1, r) { for (let k = 0; k < 4; k++) { const cx = x + (k - 2) * 5 + r() * 3, ch = 14 + r() * 16, lean = (k - 2) * 1.5; poly([cx - 2.5, y1, cx + 2.5, y1, cx + lean + 1, y1 - ch + 2, cx + lean, y1 - ch, cx + lean - 1, y1 - ch + 2], '#3e6a82'); line(cx - 1, y1 - 1, cx + lean, y1 - ch + 1, '#8cc0d6'); } },
  crypt(x, y1, r) { const w = 10 + r() * 14; oval(x, y1 - 2, w, 9 + r() * 3, '#1e1c22'); for (let k = 0; k < 4; k++) oval(x - w * 0.6 + r() * w * 1.2, y1 - 8 - r() * 3, 2 + r() * 2, 1.5 + r(), '#3a3640'); },
  swamp(x, y1, r) { for (let k = 0; k < 9; k++) { const tx = x + (k - 4) * 2.6, ty = y1 - 20 - r() * 14; line(x + k * 1.8 - 8, y1, tx, ty, k % 2 ? '#3e4c2a' : '#2e3a22'); if (k % 3 === 0) rect(tx - 1, ty - 4, 2, 5, '#4a3420'); } },
  burning(x, y1, r) { for (let k = 0; k < 7; k++) { const tx = x + (k - 3) * 2, ty = y1 - 14 - r() * 10; line(x + k * 1.6 - 6, y1, tx, ty, k % 2 ? '#2a201a' : '#3a2c22'); if (r() < 0.3) dot(tx, ty, '#e0703a'); } },
  volcano(x, y1, r) { const w = 12 + r() * 18; poly([x - w, y1, x - w * 0.6, y1 - 14 - r() * 6, x + w * 0.2, y1 - 17 - r() * 6, x + w, y1], '#1e1818'); line(x - w * 0.5, y1 - 7, x + w * 0.3, y1 - 9, '#c8501e'); },
  shadow(x, y1, r) { const w = 10 + r() * 16; oval(x, y1 - 2, w, 8 + r() * 3, '#1e1a24'); for (let k = 0; k < 5; k++) { const sx = x - w * 0.5 + k * w * 0.25, h = 10 + r() * 12; line(sx, y1 - 4, sx + (r() - 0.5) * 6, y1 - 4 - h, '#2a2236'); } }
};
