/* art/bosses/projectiles.js: what the bosses throw, and what they leave on the ground */

/* ---------- the bosses' projectiles and ground hazards (kind 'bk'; p.glow ones are drawn without the outline) ---------- */
function drawBossProj(c, p) {
  switch (p.bk) {
    case 'boulder': {
      const k = clamp(1 - (GROUND - p.y) / 220, 0.2, 1);
      c.globalAlpha = 0.2 + 0.25 * k; spr(c, p.tx, GROUND, 1); oval(0, 0, 6 + k * 9, 2 + k, '#0c0907'); c.globalAlpha = 1;   // where it will land
      spr(c, p.x, p.y, 1, { rot: p.spin });
      disc(0, 0, p.r + 1, '#3e6a86'); disc(0, 0, p.r, '#8cc4dc'); disc(-2, -2, p.r * 0.6, '#c8ecf8'); dot(-3, -4, '#ffffff');
      line(-p.r + 3, 2, p.r - 2, 0, '#5a90ac'); line(1, -p.r + 2, 3, p.r - 3, '#5a90ac');
      break;
    }
    case 'shard': spr(c, p.x, p.y, 1); line(-2, -1, 2, 1, '#c8ecf8'); dot(0, 0, '#ffffff'); break;
    case 'icicle': {
      const k = p.wait > 0 ? 1 - p.wait / (p.w0 || 1) : 1;
      c.globalAlpha = 0.18 + 0.32 * k; spr(c, p.x, GROUND, 1); oval(0, 0, 3 + k * 5, 1.5, '#0c0907'); c.globalAlpha = 1;   // its shadow grows on the ground
      spr(c, p.x, p.y, 1); const L = p.len;
      poly([-3, -L, 3, -L, 0, 0], '#9fd4ea'); line(-1, -L, 0, -2, '#e8f8ff'); rect(-3, -L - 2, 6, 2, '#dff4fc');
      if (p.wait > 0 && Math.sin(T * 30 + p.x) > 0) { dot(1, -L + 3, '#ffffff'); lightW(p.x, p.y - L / 2, 10, '#bfefff', 0.4); }
      break;
    }
    case 'web': spr(c, p.x, p.y, 1); disc(0, 0, 3.5, '#dcecf2'); line(-4, -4, 4, 4, '#f4fbff'); line(-4, 4, 4, -4, '#f4fbff'); line(-5, 0, 5, 0, '#bcd6e2'); dot(0, 0, '#ffffff'); break;
    case 'webbed': {   // strands stuck to the slowed knight
      spr(c, p.x, p.y, 1); const C = '#e6f2f6';
      line(-8, -4, 8, -12, C); line(-7, -18, 7, -10, C); line(-8, -1, 8, -3, C); line(-6, -26, 6, -20, '#cfe2ea'); dot(-8, -4, '#ffffff'); dot(8, -12, '#ffffff'); dot(0, -8, '#ffffff');
      break;
    }
    case 'bone': spr(c, p.x, p.y, 1, { rot: Math.atan2(p.vy, p.vx) }); line(-5, 0, 4, 0, '#e8e1cd'); dot(5, -1, '#e8e1cd'); dot(5, 1, '#e8e1cd'); dot(-6, -1, '#bbb29b'); dot(-6, 1, '#bbb29b'); lightW(p.x, p.y, 12, '#8cff76', 0.35); break;
    case 'spike': {
      const t = p.t || 0; spr(c, p.x, GROUND, 1);
      if (t < 0.28) { line(-6, -1, 6, -1, Math.sin(T * 40) > 0 ? '#b6ff88' : '#5cd866'); dot(-3, -2, '#2e8040'); dot(3, -2, '#2e8040'); lightW(p.x, GROUND - 4, 16, '#6cff7a', 0.4); }
      else {
        const u = clamp((t - 0.28) / 0.08, 0, 1) * (t > 0.6 ? clamp(1 - (t - 0.6) / 0.15, 0, 1) : 1), Hh = Math.round(26 * u);
        if (Hh > 0) { poly([-8, 0, -6, -Hh * 0.55, -3, 0], '#bbb29b'); poly([3, 0, 6, -Hh * 0.6, 8, 0], '#bbb29b'); poly([-4, 0, 0, -Hh, 4, 0], '#d6cfbb'); line(0, -Hh, -1, -2, '#f2ecdc'); }
        lightW(p.x, GROUND - 10, 16, '#6cff7a', 0.3);
      }
      break;
    }
    case 'potion': spr(c, p.x, p.y, 1, { rot: p.spin }); rect(-2, -3, 5, 6, '#88e052'); rect(-1, -6, 3, 3, '#dcefe4'); rect(-1, -7, 3, 1, '#8a6a44'); dot(-1, -2, '#d2ff98'); lightW(p.x, p.y, 12, '#9cff6a', 0.35); break;
    case 'puddle': {
      const k = clamp(p.life / 0.4, 0, 1), grow = clamp((p.max - p.life) / 0.15, 0.2, 1), w = p.w * grow;
      c.globalAlpha = k; spr(c, p.x, GROUND, 1); oval(0, 0, w, 3, '#2e6a26'); oval(0, -1, w - 2, 2, '#6ac43c'); line(-w * 0.5, -2, w * 0.2, -2, '#a8f070');
      for (let i = 0; i < 3; i++) { const u = (T * 1.5 + i * 0.37) % 1, bx = Math.round(Math.sin(i * 2.3 + p.x) * w * 0.6); dot(bx, -2 - Math.round(u * 4), '#c8ff96'); }
      c.globalAlpha = 1; lightW(p.x, GROUND - 3, p.w + 8, '#8cff5a', 0.25 * k);
      break;
    }
    case 'wisp': spr(c, p.x, p.y, 1); disc(0, 0, p.r + 1.5, '#1e3a18'); disc(0, 0, p.r, '#5ac83a'); disc(-0.5, -0.5, p.r * 0.55, '#c8ff96'); dot(-1, -1, '#ffffff'); lightW(p.x, p.y, 22, '#8cff5a', 0.4); break;
    case 'rivet': spr(c, p.x, p.y, 1); disc(0, 0, 2.5, '#d8782e'); disc(-0.5, -0.5, 1.5, '#ffe2a0'); lightW(p.x, p.y, 12, '#ffb050', 0.45); break;
    case 'fwave': {
      const d = Math.sign(p.vx) || 1, H = p.h || 30; spr(c, p.x, GROUND, d);
      for (let i = 3; i >= 0; i--) { const hh = H * (1 - i * 0.22) * (0.8 + 0.2 * Math.sin(T * 30 + i * 2)); poly([-8 - i * 5, 1, -4 - i * 5, -hh * 0.6, -1 - i * 5, -hh, 2 - i * 5, -hh * 0.55, 5 - i * 5, 1], i % 2 ? '#e0602a' : '#ffb050'); dot(-1 - i * 5, -hh + 2, '#fff0b0'); }
      lightW(p.x, GROUND - 14, 30, '#ff9040', 0.45);
      break;
    }
    case 'hand': {
      const t = p.t || 0; spr(c, p.x, GROUND, 1);
      if (t < 0.42) { c.globalAlpha = 0.55 + 0.45 * Math.sin(T * 30); oval(0, 0, 10, 2, '#1a0c26'); line(-9, -1, 9, -1, '#9a6ad0'); c.globalAlpha = 1; lightW(p.x, GROUND - 3, 20, '#a060e0', 0.4); }
      else {
        const u = clamp((t - 0.42) / 0.1, 0, 1) * (t > 0.74 ? clamp(1 - (t - 0.74) / 0.18, 0, 1) : 1), Hh = Math.round(56 * u);
        if (Hh > 2) {
          poly([-5, 0, 5, 0, 4, -Hh + 10, -4, -Hh + 10], '#140c1e'); line(-4, 0, -3, -Hh + 10, '#5c3c7c');
          poly([-7, -Hh + 12, 7, -Hh + 12, 6, -Hh + 4, -6, -Hh + 4], '#21132e');
          for (let f = -2; f <= 2; f++) { line(f * 2.6, -Hh + 5, f * 3.4, -Hh - 3 + Math.abs(f), '#21132e', 2); dot(f * 3.4, -Hh - 4 + Math.abs(f), '#b48ad8'); }
          lightW(p.x, GROUND - Hh * 0.7, 20, '#a060e0', 0.35);
        }
      }
      break;
    }
  }
}
