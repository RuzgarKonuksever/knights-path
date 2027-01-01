/* audio/sounds-foes.js: the foes and bosses of the later lands: ice, crypt, swamp, fire, shadow (part of Snd) */

  /* ---------- later lands: ice, crypt, swamp, fire and shadow foes ---------- */
  function iceCrack(kind) {     // default: a crack | 'big': a sheet giving way | 'slip': boots skidding on ice
    if (!on()) return; const t = now();
    if (kind === 'slip') {
      nz(t, 0.32, 0.12, { type: 'bandpass', f: 2600, f1: 1400, Q: 1.4, a: 0.02 }); nz(t, 0.28, 0.1, { buf: brownBuf, type: 'lowpass', f: 600, a: 0.02 });
      creak(t + 0.02, 0.22, CR * 0.35, 60, 90, 1700);
      osc(t + 0.2, 'sine', 3600, 700, 0.12, 0.03, { a: 0.001, glide: 0.09 }); nz(t + 0.2, 0.01, 0.12, { type: 'highpass', f: 3000, a: 0.0005 });
      return;
    }
    const big = kind === 'big', k = big ? 1.4 : 1;
    nz(t, 0.012, 0.3 * k, { type: 'highpass', f: 2500, a: 0.0005 });                        // the snap
    osc(t, 'sine', 120, 45, 0.18 * k, 0.28 * k, { a: 0.001 });                                // weight behind it
    for (let i = 0; i < (big ? 3 : 2); i++) { const f = rand(3000, 5200); osc(t + i * rand(0.04, 0.09), 'sine', f, f * 0.12, 0.16, 0.035 * k, { a: 0.0008, glide: 0.12 }); }   // the sheet's dispersive "pew"
    crackle(t, 0.25 * k, 0.22 * k, { type: 'bandpass', f: 3800, Q: 0.7, a: 0.003 });
    grit(t + 0.01, 0.2 * k, big ? 10 : 6, 0.12, 4200);                                         // shards
    if (big) nz(t, 0.7, 0.25, { buf: brownBuf, type: 'lowpass', f: 700, f1: 120, a: 0.003, rev: 0.4 });
  }
  function ghost() {            // eerie wail: two breathy voices a tritone apart, and hollow air
    if (!on()) return; const t = now(), f = rand(0.92, 1.08);
    voice(t, { pts: [[0, 330 * f], [0.35, 520 * f], [0.7, 470 * f], [1, 250 * f]], dur: 1.6, vowel: 'oo', vowel2: 'oh', fs: 1.1, vol: 0.13, vib: 45, vibHz: 4.5, breath: 0.6, at: 0.35, hold: 0.6, rev: 0.8, pan: -0.15 });
    voice(t + 0.12, { pts: [[0, 466 * f], [0.35, 740 * f], [0.7, 660 * f], [1, 350 * f]], dur: 1.45, vowel: 'oo', vowel2: 'ee', fs: 1.2, vol: 0.07, vib: 50, vibHz: 5.2, breath: 0.5, at: 0.35, hold: 0.55, rev: 0.85, pan: 0.2 });
    nz(t, 1.5, 0.07, { type: 'bandpass', f: 800, f1: 1600, fdur: 0.7, Q: 9, a: 0.4, rev: 0.6 });
  }
  function ghostDie() {
    if (!on()) return; const t = now();
    voice(t, { pts: [[0, 520], [0.15, 760], [1, 180]], dur: 1.1, vowel: 'ee', vowel2: 'oo', fs: 1.2, vol: 0.11, vib: 60, vibHz: 7, breath: 0.6, dist: 1.5, at: 0.03, hold: 0.3, rev: 0.8 });
    nz(t, 1.2, 0.11, { type: 'bandpass', f: 3000, f1: 300, fdur: 1.1, Q: 4, a: 0.02, rev: 0.7 });           // the spirit torn away
    nz(t, 0.6, 0.12, { buf: brownBuf, type: 'lowpass', f: 900, f1: 150, a: 0.01 }); osc(t, 'sine', 90, 40, 0.8, 0.12, { a: 0.05 });
  }
  function imp() {              // small fire creature: a raspy screech wrapped in flame
    if (!on()) return; const t = now(), f = rand(0.9, 1.15);
    voice(t, { pts: [[0, 620 * f], [0.25, 1050 * f], [1, 720 * f]], dur: 0.3, vowel: 'ee', vowel2: 'ah', fs: 1.9, vol: 0.12, dist: 4, growl: 0.8, growlHz: 48, breath: 0.4, at: 0.01 });
    voice(t + 0.24, { pts: [[0, 900 * f], [1, 640 * f]], dur: 0.14, vowel: 'eh', fs: 1.9, vol: 0.07, dist: 3, breath: 0.4, at: 0.008 });
    crackle(t, 0.4, 0.12, { f: 2200, a: 0.01 }); nz(t, 0.35, 0.08, { type: 'bandpass', f: 1200, f1: 2600, Q: 0.8, a: 0.02 });
  }
  function leech() {            // lunge, wet slap, squelching bubbles and a suck
    if (!on()) return; const t = now();
    whoosh(t, 0.22, 0.16, 160, 700, { Q: 1 });
    nz(t + 0.14, 0.16, 0.3, { type: 'bandpass', f: 1800, f1: 320, fdur: 0.12, Q: 4, a: 0.003 }); nz(t + 0.14, 0.12, 0.25, { buf: brownBuf, type: 'lowpass', f: 700, a: 0.002 });
    osc(t + 0.14, 'sine', 140, 60, 0.12, 0.2, { a: 0.002 });
    for (let i = 0; i < 4; i++) { const f = rand(260, 480); osc(t + 0.18 + i * rand(0.03, 0.06), 'sine', f, f * 2.4, 0.035, 0.05, { a: 0.002, glide: 0.03 }); }
    nz(t + 0.3, 0.25, 0.06, { type: 'bandpass', f: 900, f1: 2200, Q: 2.5, a: 0.03 });
  }
  function skeleton(collapse) { // dry bones knocking and a jaw clack (collapse: the whole frame falls into a pile)
    if (!on()) return; const t = now(), n = collapse ? 16 : 9, span = collapse ? 0.7 : 0.3;
    for (let i = 0; i < n; i++) wood(t + Math.pow(i / n, collapse ? 1.6 : 1) * span + Math.random() * 0.02, rand(0.07, 0.15) * (collapse ? 1.2 - (i / n) * 0.5 : 1), rand(850, 1500));
    if (collapse) { thud(t + 0.15, 0.22, 110, 50, 0.16, 500); grit(t + 0.1, 0.7, 8, 0.05, 2400); }
    else { wood(t + span + 0.06, 0.22, 640); wood(t + span + 0.14, 0.26, 600); nz(t + span + 0.06, 0.12, 0.05, { type: 'bandpass', f: 520, Q: 6, a: 0.002 }); }
  }
  function cultist() {          // a short three-syllable chant, low voices in octaves and a fifth
    if (!on()) return; const t = now(), f = rand(0.95, 1.05);
    [[0, 'oh', 1, 0.3], [0.34, 'ah', 1.06, 0.3], [0.68, 'oh', 1, 0.5]].forEach(([d, vw, k, L]) => {
      voice(t + d, { f0: 110 * f * k, f1: 108 * f * k, dur: L, vowel: vw, fs: 0.92, vol: 0.18, breath: 0.35, dist: 1.4, vib: 10, at: 0.04, hold: 0.75, rev: 0.6 });
      voice(t + d + 0.012, { f0: 55 * f * k, f1: 54 * f * k, dur: L, vowel: vw, fs: 0.85, vol: 0.1, breath: 0.2, vib: 8, at: 0.05, hold: 0.75, rev: 0.6, pan: 0.2 });
      voice(t + d + 0.02, { f0: 165 * f * k, f1: 163 * f * k, dur: L, vowel: vw, fs: 1, vol: 0.07, breath: 0.4, vib: 12, at: 0.05, hold: 0.75, rev: 0.6, pan: -0.2 });
    });
  }
  function orb(kind) {          // dark orb: a throbbing whoosh on the cast, or ('hit') a heavy dark impact
    if (!on()) return; const t = now();
    if (kind === 'hit') {
      osc(t, 'sine', 110, 32, 0.55, 0.5, { a: 0.002 }); nz(t, 0.7, 0.35, { buf: brownBuf, type: 'lowpass', f: 1800, f1: 110, a: 0.002, rev: 0.4 });
      nz(t, 0.02, 0.25, { type: 'highpass', f: 1800, a: 0.0006 }); nz(t + 0.02, 0.6, 0.08, { type: 'bandpass', f: 600, f1: 2400, Q: 5, a: 0.01, rev: 0.6 });
      osc(t, 'triangle', 58, 50, 0.6, 0.12, { a: 0.003, rev: 0.4 }); osc(t, 'triangle', 61.5, 53, 0.6, 0.1, { a: 0.003 });
      return;
    }
    whoosh(t, 0.7, 0.22, 220, 1100, { Q: 1.3, rev: 0.3 });
    osc(t, 'sine', 62, 70, 0.7, 0.26, { a: 0.12 }); osc(t, 'sine', 66, 74, 0.7, 0.2, { a: 0.12 });                  // two close tones throbbing
    osc(t, 'triangle', 124, 140, 0.65, 0.07, { a: 0.1 }); nz(t, 0.7, 0.05, { type: 'bandpass', f: 3200, f1: 1600, Q: 6, a: 0.15, rev: 0.5 });
  }
  function golem() {            // iron foot, clank-clank, grinding joints, a hiss of steam
    if (!on()) return; const t = now();
    osc(t, 'sine', 70, 34, 0.4, 0.45, { a: 0.002 }); nz(t, 0.3, 0.3, { buf: brownBuf, type: 'lowpass', f: 400, a: 0.002 });
    metal(t, rand(150, 175), PLATE, 0.16, 1.1, { rev: 0.35 }); metal(t + 0.11, rand(230, 260), PLATE, 0.09, 0.8, { rev: 0.3 });
    nz(t, 0.03, 0.2, { type: 'highpass', f: 2000, a: 0.0006 }); grit(t + 0.01, 0.1, 5, 0.06, 3200);
    creak(t + 0.05, 0.3, CR * 0.5, 22, 30, 520);
    nz(t + 0.18, 0.9, 0.16, { type: 'highpass', f: 3200, a: 0.04, hold: 0.25, rev: 0.25 }); nz(t + 0.18, 0.8, 0.07, { type: 'bandpass', f: 5200, f1: 3000, Q: 1.2, a: 0.04 });
  }
  function troll() {
    if (!on()) return; const t = now();
    voice(t, { pts: [[0, 70], [0.2, 92], [0.6, 84], [1, 46]], dur: 1.6, vowel: 'uh', vowel2: 'aw', vol: 0.34, growl: 1, growlHz: 19, dist: 6, breath: 0.8, fs: 0.62, hold: 0.55, rev: 0.35 });
    voice(t + 0.04, { pts: [[0, 140], [0.2, 182], [1, 96]], dur: 1.4, vowel: 'ah', vowel2: 'oh', vol: 0.12, growl: 1, growlHz: 27, dist: 4, breath: 0.6, fs: 0.8, rev: 0.3 });
    osc(t, 'sine', 52, 34, 1.4, 0.24, { a: 0.12 }); nz(t, 1.4, 0.16, { buf: brownBuf, type: 'lowpass', f: 260, a: 0.15 });
  }
  function boulder() {          // an ice boulder smashing: the weight, the shatter, shards raining down
    if (!on()) return; const t = now();
    osc(t, 'sine', 90, 28, 0.8, 0.7, { a: 0.002 }); nz(t, 0.9, 0.5, { buf: brownBuf, type: 'lowpass', f: 1600, f1: 90, a: 0.002, rev: 0.35 });
    nz(t, 0.03, 0.4, { type: 'highpass', f: 1500, a: 0.0006 }); crackle(t, 0.5, 0.3, { type: 'bandpass', f: 3600, Q: 0.6, a: 0.002 });
    for (let i = 0; i < 3; i++) { const f = rand(2800, 4800); osc(t + i * 0.05, 'sine', f, f * 0.15, 0.2, 0.04, { a: 0.0008, glide: 0.15 }); }
    grit(t + 0.02, 0.5, 14, 0.12, 3800); grit(t + 0.15, 0.8, 10, 0.05, 2400);
  }
  function spider() {           // hiss, a throaty chitter, legs skittering
    if (!on()) return; const t = now();
    nz(t, 0.5, 0.2, { type: 'bandpass', f: 5200, f1: 3800, Q: 1.2, a: 0.05, hold: 0.1 }); nz(t, 0.45, 0.07, { type: 'highpass', f: 7000, a: 0.06 });
    voice(t, { f0: 300, f1: 260, dur: 0.4, vowel: 'ee', fs: 1.6, vol: 0.03, breath: 1.2, growl: 1, growlHz: 60, at: 0.05 });
    for (let i = 0; i < 14; i++) nz(t + 0.12 + i * 0.032 + (i % 4 === 3 ? 0.025 : 0) + Math.random() * 0.008, 0.005, rand(0.1, 0.18), { type: 'bandpass', f: rand(2800, 4600), Q: 2.5, a: 0.0004 });
  }
  function web() {              // sticky thwip and splat
    if (!on()) return; const t = now();
    nz(t, 0.1, 0.4, { type: 'bandpass', f: 4200, f1: 900, fdur: 0.08, Q: 3.5, a: 0.002 }); osc(t, 'triangle', 1100, 260, 0.07, 0.1, { a: 0.001, glide: 0.06 });
    nz(t + 0.09, 0.12, 0.32, { buf: brownBuf, type: 'lowpass', f: 900, a: 0.002 }); nz(t + 0.09, 0.1, 0.16, { type: 'bandpass', f: 1400, f1: 600, Q: 3, a: 0.003 });
    for (let i = 0; i < 3; i++) nz(t + 0.16 + i * 0.05 + Math.random() * 0.02, 0.012, 0.08, { type: 'bandpass', f: rand(900, 1600), Q: 4, a: 0.001 });
  }
  function necro(kind) {        // incantation, then the summoning ('chant' or 'summon' plays one half only)
    if (!on()) return; const t = now(), chant = kind !== 'summon', s0 = chant && kind !== 'chant' ? 1.05 : 0;
    if (chant) [[0, 'oh', 98], [0.24, 'ee', 104], [0.48, 'ah', 92], [0.72, 'oo', 87]].forEach(([d, vw, f]) => {
      voice(t + d, { f0: f, f1: f * 0.98, dur: 0.3, vowel: vw, fs: 0.9, vol: 0.15, breath: 0.9, dist: 1.2, vib: 14, at: 0.03, hold: 0.7, rev: 0.6 });
      nz(t + d, 0.24, 0.08, { type: 'bandpass', f: rand(2200, 3600), Q: 2.5, a: 0.03, rev: 0.5 });           // the whispered half of the words
    });
    if (kind === 'chant') return;
    nz(t + s0, 0.9, 0.12, { type: 'bandpass', f: 200, f1: 1800, fdur: 0.8, Q: 2, a: 0.6, rev: 0.5 });           // a cold wind rising
    const b = t + s0 + 0.7;
    osc(b, 'sine', 80, 30, 0.7, 0.4, { a: 0.003 }); nz(b, 0.8, 0.3, { buf: brownBuf, type: 'lowpass', f: 1200, f1: 100, a: 0.002, rev: 0.4 });   // the ground splits
    grit(b + 0.02, 0.5, 9, 0.08, 2000); crackle(b, 0.5, 0.15, { f: 1500, a: 0.003 });
    voice(b + 0.1, { pts: [[0, 180], [0.4, 260], [1, 140]], dur: 1.2, vowel: 'oo', vowel2: 'oh', vol: 0.05, vib: 40, vibHz: 4, breath: 0.6, at: 0.3, rev: 0.85 });   // something answers
  }
  function witch() {            // "hee..." then a descending cackle
    if (!on()) return; const t = now();
    voice(t, { pts: [[0, 520], [0.5, 760], [1, 700]], dur: 0.3, vowel: 'ee', fs: 1.35, vol: 0.16, breath: 0.5, dist: 2, at: 0.02, rev: 0.3 });
    for (let i = 0; i < 6; i++) { const f = 640 - i * 35 + rand(-10, 10);
      voice(t + 0.34 + i * 0.12, { f0: f, f1: f * 0.85, dur: 0.1, vowel: i % 2 ? 'eh' : 'ah', fs: 1.35, vol: 0.17 * (1 - i * 0.08), breath: 0.7, dist: 2.5, at: 0.008, hold: 0.4, rev: 0.3 }); }
  }
  function transform() {        // a puff of smoke bursting into a flock of crows
    if (!on()) return; const t = now();
    nz(t, 0.4, 0.32, { type: 'lowpass', f: 2200, f1: 250, a: 0.005 }); nz(t, 0.35, 0.28, { buf: brownBuf, type: 'lowpass', f: 400, a: 0.01 });
    whoosh(t, 0.5, 0.18, 400, 2200, { Q: 1.1 });
    for (let i = 0; i < 9; i++) { const tt = t + 0.1 + i * 0.07 + Math.random() * 0.04; nz(tt, 0.12, 0.3 * (1 - i * 0.07), { buf: brownBuf, type: 'lowpass', f: 520, f1: 180, a: 0.012 }); nz(tt, 0.05, 0.06, { type: 'bandpass', f: 1100, Q: 1, a: 0.004 }); }
    crow(t + 0.25, 0.14, { pan: -0.3, rev: 0.3 }); crow(t + 0.45, 0.12, { pan: 0.35, rev: 0.35 });
  }
  function minotaur() {         // two snorts, then a bull's bellow
    if (!on()) return; const t = now();
    for (let i = 0; i < 2; i++) nz(t + i * 0.16, 0.12, 0.2, { type: 'bandpass', f: 1100, Q: 1.2, a: 0.01 });
    voice(t + 0.32, { pts: [[0, 88], [0.25, 118], [0.75, 112], [1, 70]], dur: 1.5, vowel: 'oo', vowel2: 'ah', vol: 0.32, growl: 0.7, growlHz: 21, dist: 4.5, breath: 0.7, fs: 0.78, hold: 0.6, rev: 0.35 });
    voice(t + 0.34, { pts: [[0, 176], [0.25, 236], [1, 140]], dur: 1.3, vowel: 'oo', vowel2: 'aw', vol: 0.09, dist: 3, breath: 0.5, fs: 0.95, rev: 0.3 });
    osc(t + 0.32, 'sine', 60, 38, 1.3, 0.2, { a: 0.1 });
  }
  function charge() {           // hooves thundering closer
    if (!on()) return; const t = now();
    for (let i = 0; i < 12; i++) { const tt = t + ((i / 3) | 0) * 0.34 + (i % 3) * 0.085, v = 0.12 + i * 0.022;
      osc(tt, 'sine', rand(95, 120), 42, 0.12, v, { a: 0.001 }); nz(tt, 0.06, v * 0.7, { type: 'lowpass', f: 700, a: 0.001 }); grit(tt, 0.04, 2, v * 0.2, 2200); }
    nz(t, 1.5, 0.18, { buf: brownBuf, type: 'lowpass', f: 160, a: 0.6, rev: 0.2 });
  }
  function king() {             // the Shadow King: a low chuckle swelling into a deep, regal laugh
    if (!on()) return; const t = now(); duck(t, 0.5, 2.6);
    for (let i = 0; i < 3; i++) voice(t + i * 0.22, { f0: 92 - i * 3, f1: 84 - i * 3, dur: 0.17, vowel: 'uh', vol: 0.12, fs: 0.78, breath: 0.5, dist: 1.4, at: 0.015, rev: 0.6 });
    [[0.85, 104, 0.3], [1.25, 98, 0.3], [1.65, 92, 0.32], [2.1, 86, 0.9]].forEach(([d, f, L], i) =>
      voice(t + d, { pts: [[0, f], [0.3, f * 1.08], [1, f * 0.72]], dur: L, vowel: 'ah', vowel2: i === 3 ? 'oh' : 'ah', vol: 0.26, fs: 0.8, breath: 0.45, dist: 1.8, growl: 0.3, growlHz: 26, at: 0.02, hold: 0.5, rev: 0.75 }));
    choir([36, 43, 48], t + 0.8, 2.2, 0.035, 'oh', { dest: sfxBus, rel: 1.4 }); osc(t + 0.8, 'sine', 55, 40, 2.4, 0.16, { a: 0.4 });
  }
  function shadow() {           // dark magic surge: a rushing swell over a growling cluster, then the release
    if (!on()) return; const t = now();
    nz(t, 0.8, 0.2, { type: 'bandpass', f: 150, f1: 1800, fdur: 0.7, Q: 1.8, a: 0.55, rev: 0.4 }); nz(t, 0.8, 0.22, { buf: brownBuf, type: 'lowpass', f: 300, a: 0.5 });
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 6; lp.frequency.setValueAtTime(120, t); lp.frequency.exponentialRampToValueAtTime(1400, t + 0.6); lp.frequency.exponentialRampToValueAtTime(200, t + 1.1);
    const g = envG(t, 0.55, 0.12, 0.05, 0.5); lp.connect(g); out(g, sfxBus, 0, 0.4);
    [55, 58.3, 82.4].forEach((f) => { const s = ac.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(f * 0.9, t + 1.1); s.connect(lp); s.start(t); s.stop(t + 1.2); });
    osc(t + 0.62, 'sine', 70, 30, 0.6, 0.45, { a: 0.003 }); nz(t + 0.62, 0.5, 0.25, { buf: brownBuf, type: 'lowpass', f: 1400, f1: 120, a: 0.002, rev: 0.4 }); nz(t + 0.62, 0.02, 0.15, { type: 'highpass', f: 2000, a: 0.0006 });
  }
  function phase() {            // boss phase change: an in-rush, then a boom with a great bell under it
    if (!on()) return; const t = now(), b = t + 0.45; duck(t, 0.55, 2);
    nz(t, 0.5, 0.12, { type: 'bandpass', f: 300, f1: 3000, fdur: 0.45, Q: 1.5, a: 0.45 });
    osc(b, 'sine', 64, 22, 1.8, 0.85, { a: 0.003 }); osc(b, 'sine', 128, 44, 0.5, 0.3, { a: 0.002 });
    nz(b, 2.2, 0.55, { buf: brownBuf, type: 'lowpass', f: 2200, f1: 60, fdur: 1.6, a: 0.002, rev: 0.5 }); nz(b, 0.04, 0.4, { type: 'highpass', f: 1400, a: 0.0006 });
    bellToll(b, 36, 0.16, { dest: sfxBus, rev: 0.8 }); grit(b + 0.05, 1.2, 12, 0.05, 2200);
  }
