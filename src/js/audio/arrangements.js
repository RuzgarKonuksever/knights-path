/* audio/arrangements.js: who plays what in each song, and what is added in a boss fight (part of Snd) */
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  function noteNum(s) { let i = 1, acc = 0; if (s[1] === '#') { acc = 1; i = 2; } else if (s[1] === 'b' && s.length > 2) { acc = -1; i = 2; } return 12 * (+s.slice(i) + 1) + PC[s[0]] + acc; }
  function parseMel(str) {
    return str.split('|').map((bar) => { let s = 0; const ev = [];
      bar.trim().split(/\s+/).forEach((tok) => { if (!tok) return; const p = tok.split(':'), d = +(p[1] || 1); if (p[0] !== 'r') ev.push({ s, m: noteNum(p[0]), d }); s += d; });
      return ev; });
  }
  function parseCh(str) {
    return str.trim().split(/\s+/).map((c) => { const mi = c.length > 1 && c[c.length - 1] === 'm', nm = (mi ? c.slice(0, -1) : c).toLowerCase();
      let pc = PC[nm[0]]; if (nm[1] === '#') pc++; else if (nm[1] === 'b') pc--; return { pc: (pc + 12) % 12, th: mi ? 3 : 4 }; });
  }
  for (const k in SONGS) {
    const S = SONGS[k]; S.name = k; S.n = S.beats * S.div; S.sp = 60 / S.bpm / S.div;
    for (const nm in S.sec) { const bars = parseMel(S.sec[nm][0]); S.sec[nm] = { name: nm, bars, chords: parseCh(S.sec[nm][1]), n: bars.length }; }
    S.len = S.form.reduce((a, f) => a + S.sec[f[0]].n, 0);
  }
  const ct = (ch, k) => [0, ch.th, 7, 12, 12 + ch.th, 19, 24][k];
  const rootIn = (ch, lo) => lo + ((((ch.pc - lo) % 12) + 12) % 12);
  const triad = (ch, lo) => { const r = rootIn(ch, lo); return [r, r + ch.th, r + 7]; };
  function melAt(x, f) { for (const e of x.mel) if (e.s === x.s) f(e); }

  /* arrangers: called once per step with x = { t, s, n, sp, b (bar in song), sec, i (bar in section), v (variation), ch, mel } */
  const ARR = {
    title(x) {
      const { t, s, sp, ch, v } = x, base = rootIn(ch, 45);
      harp(base + ct(ch, [0, 2, 3, 4, 3, 2][s]), t + jit(0.01), s === 0 ? 0.24 : 0.14, { pan: 0.25, rev: 0.4 });
      if (s === 0) lute(base - 12 >= 36 ? base - 12 : base, t, 0.3, { lp: 900, rev: 0.2 });
      if (s === 0 && x.b === 0) bellToll(t, 50, 0.06, { pan: 0.3, rev: 0.9 });   // a distant bell opens the hall
      melAt(x, (e) => { if (v === 0) harp(e.m, t, 0.22, { pan: -0.1, rev: 0.45 }); else recorder(e.m, t + 0.01, e.d * sp * 0.92, 0.1, { pan: -0.15 }); });
      if (v > 0) { if (s === 0) fdrum(t, 'dum', 0.26); if (s === 4) fdrum(t, 'tek', 0.085); if (v > 1 && s === 2) fdrum(t, 'tek', 0.055); }
    },
    meadow(x) {
      const { t, s, sp, ch, v, b } = x, base = rootIn(ch, 40);
      const p = { 0: [0, 0.34], 2: [2, 0.15], 3: [3, 0.17], 4: [4, 0.15], 6: [5, 0.14], 7: [3, 0.11] }[s];
      if (p) lute(base + ct(ch, p[0]), t + jit(0.012), p[1], { pan: 0.2, rev: 0.35, lp: 2300 });
      melAt(x, (e) => {
        if (v === 0) lute(e.m, t, 0.26, { pan: -0.15, rev: 0.4, lp: 3200 });
        else recorder(e.m, t + 0.01, e.d * sp * 0.92, 0.11, { pan: -0.15 });
        if (v === 2 && e.d >= 4) harp(e.m + 12, t + 0.02, 0.07, { pan: 0.3, rev: 0.6 });
      });
      if (b >= 2) { if (s === 0) fdrum(t, 'dum', 0.28); if (s === 5) fdrum(t, 'dum', 0.13); if (s === 4) fdrum(t, 'tek', 0.085); if (s === 7 && v) fdrum(t, 'tek', 0.05); }
      if (s === 0) buzz(t, 1);
    },
    sunset(x) {
      const { t, s, sp, ch, v, sec, i } = x, base = rootIn(ch, 43);
      if (s === 0) strum([base, base + 7, base + 12, base + 12 + ch.th], t, 0.12, 0.014, { pan: 0.2, rev: 0.25 });
      if (s === 3) strum([base + 12 + ch.th, base + 12, base + 7], t, 0.08, 0.012, { pan: 0.2, rev: 0.25 });
      if (s === 0 || s === 3) buzz(t, s ? 0.6 : 1);
      if (s === 0) tabor(t, 'dum', 0.3); if (s === 2) tabor(t, 'tek', 0.1); if (s === 3) tabor(t, 'dum', 0.18); if (s === 5) tabor(t, 'tek', 0.09);
      if (s === 1 || s === 4) tamb(t, 0.045, 0.06); if (s === 0) tamb(t, 0.06, 0.1); if (v && (s === 2 || s === 5)) tamb(t, 0.03, 0.04);
      melAt(x, (e) => {
        shawm(e.m, t, e.d * sp * 0.88, 0.055, { pan: -0.1 });
        if (v && sec.name[1] === '2') recorder(e.m + 12, t + 0.005, e.d * sp * 0.88, 0.03, { pan: 0.25 });
      });
      if (s === 0 && sec.name[2] === 'c' && i === sec.n - 1) zill(t, 0.03);
    },
    castle(x) {
      const { t, s, sp, n, ch, v, i, b, sec } = x, base = rootIn(ch, 40);
      if (s === 0) choir(triad(ch, 50), t, n * sp * 1.02, 0.045, 'oh');
      if (s === 0 && i === 0) bellToll(t, 52, 0.08, { pan: -0.3, rev: 0.9 });
      if (s === 0) lute(base, t, 0.2, { lp: 1500, rev: 0.4 }); if (s === 2 && v) lute(base + 7, t, 0.09, { lp: 1500 }); if (s === 5) lute(base + 12, t, 0.09, { lp: 1500 });
      if (s === 0) davul(t, 0.36);
      if (v) { if (s === 3) davul(t, 0.2); if (s === 6) davul(t, 0.28); if (s === 4 || s === 7) rim(t, 0.05); } else if (s === 4) davul(t, 0.16);
      melAt(x, (e) => {
        if (b >= 2) brass(e.m - 12, t, e.d * sp * 0.95, 0.075, { bright: 4, rev: 0.5 });
        if (sec.name === 'B' && v) recorder(e.m + 12, t + 0.02, e.d * sp * 0.9, 0.035, { pan: 0.25, rev: 0.6 });
      });
    },
    ice(x) {
      const { t, s, sp, ch, v, i } = x, base = rootIn(ch, 45);
      if (s === 0) { harp(base, t + jit(0.01), 0.16, { pan: 0.2, rev: 0.55, lp: 2600 }); harp(base + 19, t + 0.02, 0.06, { pan: 0.35, rev: 0.7 }); }
      if (s === 2) harp(base + 12 + ch.th, t + jit(0.01), 0.07, { pan: 0.4, rev: 0.7 });
      if (s === 4) harp(base + 24, t + jit(0.01), 0.06, { pan: -0.3, rev: 0.7 });
      if (v && (s === 3 || s === 5)) harp(base + 24 + (s === 3 ? ch.th : 7), t + jit(0.01), 0.045, { pan: s === 3 ? 0.5 : -0.5, rev: 0.8 });
      melAt(x, (e) => {
        if (v !== 1) harp(e.m, t, v ? 0.12 : 0.2, { pan: -0.1, rev: 0.6 });
        if (v) recorder(v === 2 ? e.m - 12 : e.m, t + 0.01, e.d * sp * 0.9, v === 2 ? 0.06 : 0.09, { pan: -0.2, rev: 0.7 });
        if (e.d >= 4) chime(e.m, t + 0.03, 0.02, { pan: 0.3 });                     // ice-bell shimmer on long notes
      });
      if (s === 0 && i % 2 === 0) [0, 7, 12].forEach((k, j) => chime(rootIn(ch, 74) + k, t + 0.6 + j * 0.11, 0.014, { pan: 0.5 - j * 0.4 }));
      if (v === 2) { if (s === 0) fdrum(t, 'dum', 0.16); if (s === 3) fdrum(t, 'dum', 0.07); }
    },
    crypt(x) {
      const { t, s, sp, n, ch, v, i, sec } = x, base = rootIn(ch, 38);
      if (s === 0) { choir(triad(ch, 48), t, n * sp * 1.02, 0.036, v ? 'oh' : 'oo', { rel: 1.2 }); harp(base, t, 0.15, { lp: 1200, rev: 0.5 }); }
      if (s === 3) harp(base + 19, t + jit(0.01), 0.05, { pan: 0.4, rev: 0.8 });
      if (s === 6) harp(base + 24 + ch.th, t + jit(0.01), 0.045, { pan: -0.4, rev: 0.8 });
      if (s === 0 && (i === 0 || i === 4)) bellToll(t + 0.02, sec.name === 'A' ? 62 : 57, 0.045, { pan: i ? 0.55 : -0.55, rev: 1 });   // distant bells
      if (v && s === 4 && i === 6) bellToll(t, 69, 0.022, { pan: 0.7, rev: 1 });
      if (s === 0) fdrum(t, 'dum', 0.18); if (s === 6 && i % 2) fdrum(t, 'dum', 0.08); if (v && s === 5) fdrum(t, 'tek', 0.04);
      melAt(x, (e) => {
        recorder(e.m - 12, t + 0.01, e.d * sp * 0.92, v ? 0.06 : 0.085, { pan: -0.2, rev: 0.75 });
        if (v) harp(e.m, t + 0.005, 0.1, { pan: 0.15, rev: 0.7, lp: 2400 });
      });
    },
    swamp(x) {
      const { t, s, sp, n, ch, v, i, b, sec } = x, base = rootIn(ch, 43);
      const p = { 0: [0, 0.32], 2: [7, 0.15], 3: [12, 0.13], 5: [7, 0.14], 6: [12 + ch.th, 0.12] }[s];
      if (p) lute(base + p[0], t + jit(0.01), p[1], { pan: 0.15, rev: 0.3, lp: 1300 });
      if (v && s === 7) lute(base + 7, t + jit(0.01), 0.07, { pan: 0.15, rev: 0.3, lp: 1300 });
      if (s === 0) buzz(t, 0.7);
      melAt(x, (e) => {
        if (v === 0) harp(e.m, t, 0.19, { pan: -0.15, rev: 0.5, lp: 2400 });
        else recorder(e.m, t + 0.01, e.d * sp * 0.9, 0.088, { pan: -0.2, rev: 0.6 });
        if (v === 2 && e.d >= 4) harp(e.m - 12, t + 0.02, 0.08, { pan: 0.25, rev: 0.6, lp: 1800 });
      });
      if (sec.name === 'B' && s === 0) choir(triad(ch, 48), t, n * sp * 1.02, 0.028, 'oo', { rel: 1 });
      if (b >= 1) { if (s === 0) fdrum(t, 'dum', 0.2); if (s === 3) fdrum(t, 'dum', 0.09); if (s === 6) fdrum(t, 'tek', 0.05); }
      if (i % 2 && s === 4) croak(t + jit(0.06), rand(105, 135), 0.02 + v * 0.004, { pan: rand(-0.7, 0.7) });   // frogs, kept low in the mix
      if (v === 2 && i % 4 === 2 && s === 1) croak(t, rand(150, 180), 0.014, { pan: rand(-0.8, 0.8), dur: 0.12, hz: 32 });
    },
    fire(x) {
      const { t, s, sp, ch, v, i, sec } = x, base = rootIn(ch, 40), last = i === sec.n - 1;
      if (!bossOn) { if (s === 0) davul(t, 0.34); if (s === 3) davul(t, 0.16); if (s === 4) davul(t, v ? 0.26 : 0.2); if (v === 2 && s === 6) davul(t, 0.14); }   // the boss layer brings its own
      if (s === 2 || s === 6) tabor(t, 'tek', 0.08); if (s === 7) tabor(t, 'tek', 0.05); if (v && s === 5) tabor(t, 'tek', 0.06);
      if (last && s >= 4) tabor(t, 'roll', 0.05 + (s - 4) * 0.02);
      if (s === 0 || s === 4) { strum([base, base + 7, base + 12], t, s ? 0.08 : 0.11, 0.012, { pan: 0.2, rev: 0.2, lp: 1800 }); buzz(t, s ? 0.7 : 1); }
      if (v && (s === 1 || s === 5)) tamb(t, 0.03, 0.05);
      melAt(x, (e) => {
        shawm(e.m, t, e.d * sp * 0.86, 0.05, { pan: -0.1 });
        if (v && e.d >= 2) brass(e.m - 12, t, e.d * sp * 0.9, 0.05, { bright: 4, rev: 0.4 });
      });
    },
    final(x) {
      const { t, s, sp, n, ch, v, i, sec } = x, nm = sec.name, base = rootIn(ch, 40), last = i === sec.n - 1;
      if (s === 0) choir(triad(ch, 48).concat(rootIn(ch, 36)), t, n * sp * 1.02, nm === 'C' ? 0.05 : 0.04, nm === 'A' && !v ? 'oh' : 'ah');
      if (s === 0 && (i % 4 === 0 || nm === 'C')) bellToll(t + 0.01, nm === 'C' ? 60 : 48, nm === 'C' ? 0.045 : 0.07, { pan: -0.3, rev: 0.9 });
      const q = { 0: [0, 0.22], 2: [12, 0.09], 4: [0, 0.16], 6: [7, 0.1], 7: [12, 0.07] }[s];
      if (q && (nm !== 'A' || v || s % 4 === 0)) lute(base + q[0], t, q[1], { lp: 1200, rev: 0.3 });
      if (!bossOn) { if (s === 0) davul(t, 0.36); if (s === 4) davul(t, 0.24); if ((nm !== 'A' || v) && (s === 3 || s === 7)) davul(t, s === 3 ? 0.14 : 0.16); }
      if (s === 2 || s === 6) tabor(t, 'tek', 0.065); if (last && s >= 4) tabor(t, 'roll', 0.05 + (s - 4) * 0.02);
      if (s === 0 || s === 4) buzz(t, s ? 0.6 : 1);
      melAt(x, (e) => {
        const L = e.d * sp * 0.95;
        if (nm === 'C') { choir([e.m, e.m - 12], t, L, 0.05, 'ah', { rel: 0.6 }); brass(e.m - 12, t, L, 0.045, { bright: 3.5, rev: 0.5 }); }
        else if (nm === 'A') { brass(e.m - 12, t, L, 0.08, { bright: 4, rev: 0.5 }); if (v) brass(e.m, t, L, 0.04, { bright: 5, rev: 0.5 }); }
        else { brass(e.m, t, L, 0.065, { bright: 5, rev: 0.45 }); brass(e.m - 12, t, L, 0.05, { bright: 3.5, rev: 0.45 }); if (v === 2) shawm(e.m, t, L * 0.9, 0.025, { pan: 0.2 }); }
      });
    }
  };
  /* boss layer on top of any song: war drums with rolls, choir swells, low horn */
  function bossLayer(x) {
    const { t, s, n, sp, ch, b, S } = x, div = S.div, beat = s % div === 0;
    if (beat) davul(t, s === 0 ? 0.3 : 0.2);
    if (b % 2 === 1 && s >= n - div) for (let k = 0; k < 2; k++) tabor(t + (k * sp) / 2, 'roll', 0.05 + (s - n + div) * 0.025 + k * 0.012);
    if (s === 0 && b % 2 === 0) choir(triad(ch, 55).concat(rootIn(ch, 40)), t, n * sp * 2.05, 0.045, 'ah', { swell: true, rel: 1.2 });
    if (s === 0 && b % 4 === 0) brass(rootIn(ch, 40), t, sp * div * 1.5, 0.065, { bright: 3.5, rev: 0.5 });
    if (beat) buzz(t, 0.8);
    const bx = BOSSX[S.name]; if (bx) bx(x);
  }
  /* extra boss colour for the later lands, on top of the shared boss layer */
  const BOSSX = {
    ice(x) { if (x.s % 2) harp(rootIn(x.ch, 64) + [0, 7, 12][x.s >> 1], x.t, 0.05, { pan: 0.4, rev: 0.6 }); },
    crypt(x) { if (x.s === 0 && x.i % 2) bellToll(x.t, 57, 0.04, { pan: 0.5, rev: 1 }); },
    swamp(x) { const s = x.s; if (s === 1 || s === 4 || s === 7) lute(rootIn(x.ch, 43) + (s === 4 ? 12 : 7), x.t, 0.07, { pan: -0.2, rev: 0.3, lp: 1300 }); },
    fire(x) { if (x.s % 2) rim(x.t, 0.04); if (x.s === 0) tamb(x.t, 0.05, 0.08); },
    final(x) { if (x.s === 0 && x.i % 2) bellToll(x.t, 60, 0.04, { pan: 0.4, rev: 0.9 }); if (x.s === 0 && x.b % 2 === 0) brass(rootIn(x.ch, 52), x.t, x.sp * 3, 0.035, { bright: 5, rev: 0.5 }); }
  };
