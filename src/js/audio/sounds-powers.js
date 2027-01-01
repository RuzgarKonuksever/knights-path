/* audio/sounds-powers.js: the special effects of the weapons: fire, storm, ice, shadow (part of Snd) */

  /* ---------- the special weapons ---------- */
  function fxready() {          // the blade lights up: air is drawn in, then the steel sings
    if (!on()) return; const t = now();
    nz(t, 0.34, 0.13, { type: 'bandpass', f: 420, f1: 3200, fdur: 0.26, Q: 1.6, a: 0.16, rev: 0.25 }); osc(t, 'sine', 98, 196, 0.36, 0.12, { a: 0.1, glide: 0.24 });
    metal(t + 0.17, 1175, BAR, 0.06, 0.9, { rev: 0.45 }); metal(t + 0.19, 1760, [1, 2.76], 0.03, 0.7, { rev: 0.45, pan: 0.2 }); osc(t + 0.17, 'triangle', 587, 0, 0.3, 0.05, { a: 0.02, rev: 0.4 });
  }
  function fxfire() {           // somebody catches fire: a soft whoomp and flames that take hold
    if (!on()) return; const t = now();
    osc(t, 'sine', 118, 44, 0.32, 0.36, { a: 0.012 }); nz(t, 0.62, 0.34, { buf: brownBuf, type: 'lowpass', f: 380, f1: 1500, fdur: 0.16, a: 0.03 }); nz(t + 0.02, 0.5, 0.12, { type: 'bandpass', f: 700, f1: 1700, fdur: 0.2, Q: 0.7, a: 0.05 });
    crackle(t + 0.05, 0.75, 0.17, { f: 1700, a: 0.03, hold: 0.1 }); grit(t + 0.08, 0.5, 6, 0.05, 2600);
  }
  function fxburn() {           // one small crackle while he burns (it comes several times, so it is very soft)
    if (!on()) return; const t = now();
    crackle(t, 0.28, 0.42, { f: 1400, a: 0.006, rate: rand(0.85, 1.2) }); grit(t, 0.16, 4, 0.09, 2300); nz(t, 0.2, 0.08, { type: 'bandpass', f: rand(600, 900), f1: 1300, Q: 0.8, a: 0.03 });
  }
  function fxstorm() {          // a shock: a ragged buzz that jumps about, a snap at the start, a little thunder behind it
    if (!on()) return; const t = now();
    nz(t, 0.025, 0.42, { type: 'highpass', f: 2200, a: 0.0005 }); osc(t, 'sine', 3400, 240, 0.1, 0.09, { a: 0.0008, glide: 0.08 }); osc(t, 'sine', 120, 52, 0.14, 0.24, { a: 0.001 });
    for (let i = 0; i < 7; i++) { const tt = t + i * 0.026 + Math.random() * 0.012, k = 1 - i * 0.1; osc(tt, 'sawtooth', rand(92, 150), rand(70, 200), 0.024, 0.17 * k, { a: 0.001 }); nz(tt, 0.016, 0.34 * k, { type: 'bandpass', f: rand(2400, 5600), Q: 1.4, a: 0.0006 }); }
    nz(t + 0.02, 0.42, 0.3, { buf: brownBuf, type: 'lowpass', f: 620, f1: 120, a: 0.01, rev: 0.25 });
  }
  function fxice() {            // frozen stiff: frost runs up him, crackling, and closes with a glassy ring
    if (!on()) return; const t = now();
    nz(t, 0.26, 0.09, { type: 'highpass', f: 3600, a: 0.09 }); for (let i = 0; i < 9; i++) { const tt = t + Math.pow(i / 9, 0.8) * 0.24, f = 1500 + i * 330 + rand(-120, 120); osc(tt, 'sine', f, f * 1.12, 0.05, 0.028, { a: 0.0008, glide: 0.03, rev: 0.3 }); nz(tt, 0.007, 0.1, { type: 'bandpass', f: 3400 + i * 260, Q: 2, a: 0.0005 }); }
    const b = t + 0.25; osc(b, 'sine', 150, 70, 0.12, 0.14, { a: 0.001 }); nz(b, 0.03, 0.12, { type: 'highpass', f: 2800, a: 0.0006 }); metal(b, 2093, [1, 1.5, 2.01, 3.02], 0.022, 0.8, { rev: 0.45 }); crackle(b, 0.25, 0.12, { type: 'bandpass', f: 4200, Q: 0.8, a: 0.004 });
  }
  function fxbreak() {          // the ice bursts: a crack, splinters flying, some of them ring as they land
    if (!on()) return; const t = now();
    nz(t, 0.026, 0.5, { type: 'highpass', f: 2200, a: 0.0005 }); osc(t, 'sine', 170, 55, 0.16, 0.36, { a: 0.001 }); nz(t, 0.3, 0.3, { type: 'bandpass', f: 5200, f1: 2600, Q: 0.7, a: 0.002, rev: 0.25 }); crackle(t, 0.35, 0.22, { type: 'bandpass', f: 4200, Q: 0.7, a: 0.002 });
    grit(t + 0.02, 0.32, 13, 0.2, 4600); for (let i = 0; i < 7; i++) { const f = rand(2300, 5200); osc(t + 0.05 + i * rand(0.03, 0.065), 'sine', f, f * 0.98, 0.09 + Math.random() * 0.08, 0.032 * (1 - i * 0.09), { a: 0.0006, pan: rand(-0.5, 0.5), rev: 0.35 }); }
  }
  function fxshade() {          // he vanishes: the sound of him is sucked away, a breath stays
    if (!on()) return; const t = now();
    nz(t, 0.3, 0.2, { type: 'bandpass', f: 2400, f1: 240, fdur: 0.34, Q: 1.8, a: 0.07, rev: 0.4 }); nz(t, 0.42, 0.26, { buf: brownBuf, type: 'lowpass', f: 900, f1: 130, a: 0.05 }); osc(t, 'sine', 130, 46, 0.5, 0.2, { a: 0.04 });
    voice(t + 0.05, { pts: [[0, 210], [1, 105]], dur: 0.6, vowel: 'oo', vowel2: 'uh', vol: 0.035, breath: 1.1, vib: 26, at: 0.1, hold: 0.3, rev: 0.8 });
  }
  function fxback() {           // and there he is again: a soft burst out of the dark
    if (!on()) return; const t = now();
    nz(t, 0.24, 0.15, { type: 'bandpass', f: 260, f1: 1900, fdur: 0.12, Q: 1.3, a: 0.06, rev: 0.3 }); osc(t + 0.07, 'sine', 105, 48, 0.24, 0.28, { a: 0.003 }); nz(t + 0.07, 0.26, 0.2, { type: 'lowpass', f: 1500, f1: 260, a: 0.004 }); metal(t + 0.09, 880, PLATE, 0.018, 0.4, { rev: 0.4 });
  }
