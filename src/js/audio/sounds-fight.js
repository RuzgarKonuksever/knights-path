/* audio/sounds-fight.js: swords, hits, wolves, bandits, crows (part of Snd) */

  /* ---------- sound effects ---------- */
  const on = () => !!ac && save.sfx;
  const now = () => ac.currentTime + 0.005;
  const CR = 0.45;   // creak loudness
  function swing(tier, stage) {
    if (!on()) return; const t = now(); tier = tier | 0; stage = clamp(stage | 0, 0, 2);
    if (tier < 0) {                                     // enemy blades: -1 sword / axe, -2 heavy club or great sword
      const heavy = tier <= -2, k = 1 - stage * 0.07;  // later combo stages swing wider and lower
      whoosh(t, (heavy ? 0.42 : 0.24) * (1 + stage * 0.08), heavy ? 0.38 : 0.34, (heavy ? 170 : 380) * k, (heavy ? 950 : 2100) * k, { Q: heavy ? 1.1 : 1.5 });
      if (heavy) { osc(t + 0.05, 'sine', 75, 45, 0.3, 0.18, { a: 0.08 }); nz(t, 0.35, 0.15, { buf: brownBuf, type: 'lowpass', f: 400, a: 0.12 }); }
      return;
    }
    const k = [1, 0.9, 0.8][clamp(tier, 0, 2)];        // gold and blue blades are heavier
    if (stage === 2) { whoosh(t, 0.3, 0.34, 220 * k, 1700 * k, { Q: 1.2 }); osc(t + 0.04, 'sine', 95, 55, 0.22, 0.16, { a: 0.07 }); nz(t, 0.26, 0.12, { buf: brownBuf, type: 'lowpass', f: 500, a: 0.1 }); }
    else if (stage === 1) whoosh(t, 0.2, 0.34, 420 * k, 2500 * k, { Q: 1.7 });
    else whoosh(t, 0.17, 0.32, 560 * k, 3200 * k, { Q: 1.9 });
    if (tier >= 2) { metal(t + 0.02, 2350, BAR, 0.014, 0.7, { rev: 0.4 }); nz(t, 0.25, 0.03, { type: 'bandpass', f: 5200, f1: 7800, Q: 6, a: 0.05 }); }   // the glowing blade sings
    else if (tier === 1 && stage === 2) metal(t + 0.03, 1900, BAR, 0.008, 0.45);
  }
  function hit(armored, heavy) {
    if (!on()) return; const t = now(), k = heavy ? 1.35 : 1;
    osc(t, 'sine', heavy ? 120 : 150, 48, 0.15 * k, 0.48 * k, { a: 0.001 });                  // body thump
    nz(t, 0.06 * k, 0.32 * k, { type: 'bandpass', f: heavy ? 700 : 950, Q: 0.9, a: 0.001 });   // meaty slap
    nz(t, 0.012, 0.22, { type: 'highpass', f: 2500, a: 0.0005 });                              // impact crack
    if (armored) { metal(t, rand(520, 640), PLATE, 0.11 * k, 0.5); nz(t, 0.05, 0.08, { type: 'highpass', f: 4500, a: 0.001 }); }
    if (heavy) { osc(t, 'sine', 70, 34, 0.3, 0.32, { a: 0.002 }); grit(t + 0.01, 0.06, 4, 0.08, 1800); }
  }
  function wolf() {
    if (!on()) return; const t = now();
    if (Math.random() < 0.5) {                          // snarl into a snapping bark
      voice(t, { f0: 105, f1: 135, dur: 0.32, vowel: 'oh', fs: 1.25, vol: 0.13, growl: 1, growlHz: 36, dist: 3, breath: 0.6, rev: 0.1 });
      voice(t + 0.26, { f0: 420, f1: 280, dur: 0.11, vowel: 'ah', fs: 1.45, vol: 0.11, dist: 2, breath: 0.4 });
      nz(t + 0.34, 0.012, 0.09, { type: 'bandpass', f: 2200, Q: 1.5, a: 0.0006 });
    } else voice(t, { pts: [[0, 120], [0.5, 150], [1, 110]], dur: 0.28, vowel: 'aw', fs: 1.25, vol: 0.12, growl: 1, growlHz: 42, dist: 3.5, breath: 0.7 });
  }
  function wolfDie() {
    if (!on()) return; const t = now();
    voice(t, { pts: [[0, 700], [0.25, 980], [1, 520]], dur: 0.2, vowel: 'ah', fs: 1.55, vol: 0.11, breath: 0.25, dist: 1 });
    voice(t + 0.22, { pts: [[0, 820], [0.3, 1000], [1, 450]], dur: 0.28, vowel: 'ah', fs: 1.55, vol: 0.08, breath: 0.3 });
    body(t + 0.08, 0.2);
  }
  function shout() {
    if (!on()) return; const t = now(), f = rand(0.92, 1.1);
    nz(t, 0.06, 0.08, { type: 'bandpass', f: 1600, Q: 0.8, a: 0.01 });
    voice(t + 0.04, { pts: [[0, 175 * f], [0.3, 245 * f], [1, 190 * f]], dur: 0.5, vowel: 'eh', vowel2: 'ah', vol: 0.22, dist: 2.2, breath: 0.4, hold: 0.6, rev: 0.15 });
  }
  function caw() { if (on()) crow(now(), 0.14, { rev: 0.2 }); }
