/* audio/sounds-chest.js: the chest: opening, ticking, winning (part of Snd) */
  /* ---------- the chest in the shop ---------- */
  function chestopen() {        // the latch, an old hinge, the heavy lid falls back
    if (!on()) return; const t = now();
    wood(t, 0.18, 520); metal(t + 0.02, rand(1150, 1250), PLATE, 0.055, 0.3, { rev: 0.2 }); nz(t + 0.02, 0.012, 0.14, { type: 'bandpass', f: 2600, Q: 1.5, a: 0.0006 });
    creak(t + 0.13, 0.42, CR * 0.42, 24, 52, 620); creak(t + 0.16, 0.36, CR * 0.2, 34, 66, 1150);
    thud(t + 0.56, 0.24, 128, 60, 0.18, 520); wood(t + 0.56, 0.2, 250); metal(t + 0.57, 760, PLATE, 0.03, 0.35, { rev: 0.25 });
  }
  function chesttick(v) {       // one thing passes the pointer: light and high while they fly, deeper and slower towards the end
    if (!on()) return; const t = now(), k = clamp(v == null ? 0.5 : +v || 0, 0, 1), f = lerp(520, 900, k) * rand(0.985, 1.015);
    osc(t, 'sine', f, f * 0.9, lerp(0.06, 0.026, k), lerp(0.34, 0.19, k), { a: 0.0008 }); osc(t, 'triangle', f * 2.63, 0, lerp(0.02, 0.01, k), lerp(0.1, 0.06, k), { a: 0.0006 }); nz(t, 0.008, lerp(0.22, 0.13, k), { type: 'bandpass', f: 2600, Q: 1.4, a: 0.0005 });
  }
  function chestwin(r) {        // it stops: a small nod for a cheap thing .. bells, horns and a shower of light for a special one
    if (!on()) return; const t = now(), n = clamp(r | 0, 0, 3), P = (ms, gap, vol, d) => ms.forEach((m, i) => harp(m, t + (d || 0) + i * gap, vol * (1 - i * 0.04), { dest: sfxBus, rev: 0.4 }));
    if (!n) { P([62, 69, 74], 0.075, 0.17); metal(t + 0.17, 2450, COIN, 0.035, 0.3); return; }
    if (n === 1) { P([62, 66, 69, 74], 0.075, 0.19); fdrum(t, 'dum', 0.22, sfxBus); metal(t + 0.24, 2200, BAR, 0.035, 0.8, { rev: 0.4 }); return; }
    if (n === 2) { duck(t, 0.4, 1.4); fdrum(t, 'dum', 0.3, sfxBus); strum([50, 57, 62, 66, 69, 74], t, 0.12, 0.028, { dest: sfxBus, rev: 0.4 }); P([74, 78, 81, 86], 0.09, 0.17, 0.16); bellToll(t + 0.5, 62, 0.08, { dest: sfxBus, rev: 0.6 }); return; }
    duck(t, 0.65, 3); davul(t, 0.36, sfxBus); strum([38, 50, 57, 62, 66, 69, 74], t, 0.11, 0.024, { dest: sfxBus, rev: 0.45 });
    [[62, 0.1, 0.13], [66, 0.24, 0.13], [69, 0.38, 0.2], [74, 0.62, 1.15]].forEach(([m, d, l]) => { brass(m, t + d, l, 0.085, { dest: sfxBus, bright: 6, rev: 0.5 }); brass(m - 12, t + d, l, 0.042, { dest: sfxBus, bright: 4, rev: 0.5 }); });
    davul(t + 0.62, 0.36, sfxBus); bellToll(t + 0.62, 62, 0.12, { dest: sfxBus, rev: 0.7 }); P([74, 78, 81, 86, 90, 93], 0.07, 0.13, 0.68); for (let i = 0; i < 9; i++) metal(t + 0.8 + i * 0.075 + Math.random() * 0.03, rand(2600, 4600), [1, 2.76], 0.016, 0.7, { pan: rand(-0.6, 0.6), rev: 0.6 });
  }
