/* audio/ambience.js: the quiet background of each land: birds, wind, drips, fire (part of Snd) */

  /* ---------- ambient beds (SFX side) ---------- */
  let amb = null, ambWant = null, ambBus = null;
  function startAmb(theme) {
    const t = ac.currentTime;
    if (amb) { const a = amb; amb = null; holdParam(a.g.gain, t); a.g.gain.linearRampToValueAtTime(0, t + 1.5); a.src.forEach((s) => { try { s.stop(t + 1.6); } catch (e) { /* stopped */ } }); }
    const C = { forest: [420, 0.5, 0.05], village: [380, 0.5, 0.035], keep: [650, 1.6, 0.05], ice: [800, 1.6, 0.13], crypt: [300, 1.2, 0.04], swamp: [260, 0.6, 0.04], fire: [380, 0.7, 0.04], shadow: [340, 1.4, 0.05], rain: [520, 0.6, 0.06] }[theme];
    if (!C) return;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 2.5); g.connect(ambBus);
    const a = { theme, g, src: [], next: t + 1 + Math.random() * 2 };
    const loop = (buf, type, f, q, vol) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; const bf = ac.createBiquadFilter(); bf.type = type; bf.frequency.value = f; bf.Q.value = q;
      const lg = ac.createGain(); lg.gain.value = vol; s.connect(bf); bf.connect(lg); lg.connect(g); s.start(t, Math.random() * 1.5); a.src.push(s); return [bf, lg]; };
    const lfo = (hz, depth, param) => { const l = ac.createOscillator(); l.frequency.value = hz; const lg = ac.createGain(); lg.gain.value = depth; l.connect(lg); lg.connect(param); l.start(t); a.src.push(l); };
    const [wf, wg] = loop(brownBuf, 'bandpass', C[0], C[1], C[2]);          // wind
    lfo(0.06 + Math.random() * 0.03, C[0] * 0.45, wf.frequency); lfo(0.09, C[2] * 0.6, wg.gain);
    if (theme === 'forest') { const [, lg] = loop(noiseBuf, 'bandpass', 3800, 0.4, 0.006); lfo(0.13, 0.005, lg.gain); }        // leaves
    if (theme === 'keep') { loop(crinkBuf, 'highpass', 1500, 0.7, 0.05); loop(brownBuf, 'lowpass', 260, 0.7, 0.035); }      // torch fire
    if (theme === 'rain') { loop(noiseBuf, 'highpass', 2600, 0.5, 0.014); loop(crinkBuf, 'highpass', 900, 0.7, 0.09); loop(brownBuf, 'lowpass', 420, 0.7, 0.05); }   // rain in the story: the hiss of it, single drops, the wet ground
    if (theme === 'ice') { const [, lg] = loop(noiseBuf, 'bandpass', 2300, 7, 0.007); lfo(0.07, 0.0055, lg.gain); }                       // thin whistle over the snow
    if (theme === 'crypt') loop(brownBuf, 'lowpass', 160, 0.7, 0.045);                                                                     // the stone hums
    if (theme === 'swamp') { loop(brownBuf, 'lowpass', 220, 0.7, 0.045); const [, lg] = loop(noiseBuf, 'bandpass', 4700, 3, 0.004); lfo(0.19, 0.0032, lg.gain); }   // murk, insect haze
    if (theme === 'fire') { loop(crinkBuf, 'highpass', 1200, 0.7, 0.05); loop(crinkBuf, 'bandpass', 450, 0.8, 0.045); const [, lg] = loop(brownBuf, 'lowpass', 300, 0.7, 0.045); lfo(0.23, 0.02, lg.gain); }   // the blaze
    if (theme === 'shadow') loop(brownBuf, 'lowpass', 110, 0.7, 0.05);                                                                    // deep unrest under the floor
    amb = a;
  }
  function ambTick(now) {
    const a = amb; if (!a || !save.sfx) return;
    let guard = 0;
    while (a.next < now + 0.3 && guard++ < 4) {
      const t = Math.max(a.next, now + 0.02), r = Math.random(), d = a.g, p = jit(1.4);
      grouped(() => {
      if (a.theme === 'forest') { if (r < 0.55) bird(t, d, p); else if (r < 0.68) cuckoo(t, d, p); else if (r < 0.8) woodpecker(t, d, p); else rustle(t, d, p); a.next = t + rand(1.6, 4.5); }
      else if (a.theme === 'village') { if (r < 0.3) anvil(t, d, p); else if (r < 0.6) bird(t, d, p, true); else if (r < 0.74) hen(t, d, p); else if (r < 0.88) chop(t, d, p); else bark(t, d, p); a.next = t + rand(1.8, 4.2); }
      else if (a.theme === 'ice') { if (r < 0.3) icicle(t, d, p); else if (r < 0.55) gust(t, d, p); else if (r < 0.72) iceGroan(t, d, p); else if (r < 0.88) snowSift(t, d, p); else farCrack(t, d, p); a.next = t + rand(2, 5); }
      else if (a.theme === 'crypt') { if (r < 0.34) drip(t, d, p); else if (r < 0.54) dust(t, d, p); else if (r < 0.68) chain(t, d, p); else if (r < 0.84) moan(t, d, p); else stoneGrind(t, d, p); a.next = t + rand(2.2, 5.5); }
      else if (a.theme === 'swamp') { if (r < 0.4) frog(t, d, p); else if (r < 0.62) cricket(t, d, p); else if (r < 0.82) bubble(t, d, p); else if (r < 0.9) owl(t, d, p); else drip(t, d, p); a.next = t + rand(1.3, 3.6); }
      else if (a.theme === 'fire') { if (r < 0.42) ember(t, d, p); else if (r < 0.62) logFall(t, d, p); else if (r < 0.84) flare(t, d, p); else rumble(t, d, p, 0.6); a.next = t + rand(1.4, 3.8); }
      else if (a.theme === 'rain') { if (r < 0.5) drip(t, d, p); else gust(t, d, p); a.next = t + rand(1.5, 4); }
      else if (a.theme === 'shadow') { if (r < 0.28) rumble(t, d, p, 1); else if (r < 0.46) chain(t, d, p); else if (r < 0.6) crow(t, 0.03, { dest: d, pan: p, rev: 0.8 }); else if (r < 0.8) whisper(t, d, p); else if (r < 0.9) gust(t, d, p); else drip(t, d, p); a.next = t + rand(2.4, 6); }
      else { if (r < 0.32) drip(t, d, p); else if (r < 0.5) crow(t, 0.035, { dest: d, pan: p, rev: 0.7 }); else if (r < 0.68) owl(t, d, p); else if (r < 0.85) gust(t, d, p); else chain(t, d, p); a.next = t + rand(2, 5); }
      });
    }
  }
  function bird(t, dest, pan, sparrow) {
    const n = 2 + ((Math.random() * 4) | 0), f = sparrow ? rand(3600, 4400) : rand(2400, 3600);
    for (let i = 0; i < n; i++) { const tt = t + i * (sparrow ? 0.09 : rand(0.08, 0.14)), ff = f * (1 + jit(0.15));
      osc(tt, 'sine', ff, ff * (sparrow ? 0.8 : rand(1.15, 1.5)), sparrow ? 0.035 : rand(0.04, 0.07), rand(0.012, 0.02), { a: 0.006, dest, pan, rev: 0.3 }); }
  }
  function cuckoo(t, dest, pan) { for (let k = 0; k < 2; k++) { const tt = t + k * 0.75; osc(tt, 'triangle', 784, 770, 0.16, 0.022, { a: 0.02, hold: 0.05, dest, pan, rev: 0.6 }); osc(tt + 0.24, 'triangle', 659, 640, 0.26, 0.02, { a: 0.02, hold: 0.06, dest, pan, rev: 0.6 }); } }
  function woodpecker(t, dest, pan) { for (let i = 0; i < 10; i++) { const tt = t + i * 0.045; osc(tt, 'sine', 1300, 1150, 0.014, 0.014 * (1 - i * 0.05), { a: 0.0008, dest, pan, rev: 0.5 }); } }
  function rustle(t, dest, pan) { nz(t, 0.9, 0.012, { type: 'bandpass', f: rand(3000, 4500), Q: 0.5, a: 0.5, dest, pan }); }
  function anvil(t, dest, pan) { const n = 2 + ((Math.random() * 2) | 0); for (let i = 0; i < n; i++) metal(t + i * 0.5, 1180, [1, 2.41, 3.93, 5.6], 0.016, 0.9, { dest, pan, rev: 0.5 }); }
  function hen(t, dest, pan) { for (let i = 0; i < 3; i++) voice(t + i * 0.13, { f0: 470, f1: 420, dur: 0.07, vowel: 'eh', fs: 1.7, vol: 0.02, breath: 0.3, dest, pan, rev: 0.3 }); voice(t + 0.42, { pts: [[0, 520], [0.3, 640], [1, 460]], dur: 0.22, vowel: 'aw', fs: 1.7, vol: 0.02, breath: 0.3, dest, pan, rev: 0.3 }); }
  function chop(t, dest, pan) { for (let i = 0; i < 2; i++) { const tt = t + i * 1.1; osc(tt, 'sine', 190, 120, 0.08, 0.035, { a: 0.001, dest, pan, rev: 0.5 }); nz(tt, 0.05, 0.03, { type: 'bandpass', f: 900, Q: 1, a: 0.001, dest, pan, rev: 0.5 }); } }
  function bark(t, dest, pan) { for (let i = 0; i < 2; i++) voice(t + i * 0.28, { f0: 400, f1: 300, dur: 0.12, vowel: 'ah', fs: 1.3, dist: 2, vol: 0.016, breath: 0.4, dest, pan, rev: 0.6 }); }
  function drip(t, dest, pan) { const f = rand(900, 1500); osc(t, 'sine', f, f * 1.8, 0.035, 0.03, { a: 0.001, glide: 0.02, dest, pan, rev: 0.9 }); if (Math.random() < 0.5) osc(t + 0.35, 'sine', f * 1.1, f * 2, 0.03, 0.018, { a: 0.001, glide: 0.02, dest, pan, rev: 0.9 }); }
  function owl(t, dest, pan) { [0, 0.55, 0.8].forEach((d, i) => voice(t + d, { f0: 380, f1: 350, dur: i ? 0.22 : 0.35, vowel: 'oo', vol: 0.02, vib: 8, at: 0.05, dest, pan, rev: 0.7 })); }
  function gust(t, dest, pan) { nz(t, 1.6, 0.03, { buf: brownBuf, type: 'bandpass', f: 500, f1: 1100, fdur: 0.9, Q: 1.2, a: 0.8, dest, pan }); }
  function chain(t, dest, pan) { for (let i = 0; i < 4; i++) metal(t + i * 0.07 + Math.random() * 0.03, rand(1700, 2100), [1, 2.3, 3.7], 0.008, 0.25, { dest, pan, rev: 0.6 }); }
  function crow(t, vol, o) {
    o = o || {}; const n = Math.random() < 0.5 ? 2 : 1;
    for (let i = 0; i < n; i++) voice(t + i * 0.32, { pts: [[0, 540], [0.3, 600], [1, 430]], dur: 0.24, vowel: 'ah', vowel2: 'aw', fs: 1.9, vol: vol * (i ? 0.8 : 1), dist: 4, growl: 1, growlHz: 70, breath: 0.5, dest: o.dest, pan: o.pan, rev: o.rev });
  }
  /* later lands */
  function icicle(t, dest, pan) { const f = rand(2200, 3300); osc(t, 'sine', f, f * 1.35, 0.03, 0.02, { a: 0.0008, glide: 0.02, dest, pan, rev: 0.9 }); nz(t, 0.008, 0.015, { type: 'highpass', f: 5000, a: 0.0005, dest, pan }); }
  function iceGroan(t, dest, pan) { creak(t, rand(0.8, 1.4), 0.05, rand(14, 20), rand(22, 30), rand(160, 260), { dest, pan, rev: 0.8 }); }      // a frozen lake shifting
  function snowSift(t, dest, pan) { nz(t, 1.4, 0.012, { type: 'highpass', f: 5500, a: 0.5, dest, pan, rev: 0.3 }); }
  function farCrack(t, dest, pan) { nz(t, 0.01, 0.05, { type: 'highpass', f: 2500, a: 0.0006, dest, pan, rev: 0.9 }); osc(t + 0.005, 'sine', 3800, 500, 0.25, 0.016, { a: 0.001, glide: 0.18, dest, pan, rev: 0.9 }); }
  function dust(t, dest, pan) { crackle(t, rand(0.6, 1.2), 0.04, { type: 'bandpass', f: rand(2500, 4000), Q: 0.6, a: 0.15, dest, pan, rev: 0.5 }); grit(t, 0.6, 3, 0.012, 3000, dest); }
  function moan(t, dest, pan) { voice(t, { pts: [[0, 150], [0.4, 178], [1, 118]], dur: 2.2, vowel: 'oo', vowel2: 'oh', vol: 0.012, vib: 30, vibHz: 4, breath: 0.6, at: 0.6, hold: 0.6, dest, pan, rev: 1 }); }
  function stoneGrind(t, dest, pan) { nz(t, 1.1, 0.05, { buf: brownBuf, type: 'bandpass', f: 320, Q: 2, a: 0.3, dest, pan, rev: 0.6 }); grit(t + 0.1, 0.9, 6, 0.012, 1800, dest); }
  function frog(t, dest, pan) { const f = rand(95, 160), n = 2 + ((Math.random() * 3) | 0); for (let i = 0; i < n; i++) croak(t + i * rand(0.3, 0.45), f, 0.025, { dest, pan, rev: 0.4, dur: 0.18 }); }
  function cricket(t, dest, pan) { const f = rand(4200, 5200); for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) osc(t + k * 0.35 + i * 0.028, 'sine', f, f * 0.98, 0.014, 0.008, { a: 0.003, dest, pan, rev: 0.3 }); }
  function bubble(t, dest, pan) { const n = 1 + ((Math.random() * 3) | 0); for (let i = 0; i < n; i++) { const f = rand(180, 320); osc(t + i * rand(0.12, 0.3), 'sine', f, f * 2.2, 0.06, 0.03, { a: 0.004, glide: 0.05, dest, pan, rev: 0.3 }); } }
  function ember(t, dest, pan) { const n = 3 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) nz(t + Math.random() * 0.5, 0.004 + Math.random() * 0.006, rand(0.03, 0.08), { type: 'highpass', f: rand(1500, 3500), a: 0.0005, dest, pan }); }
  function logFall(t, dest, pan) { osc(t, 'sine', 110, 50, 0.3, 0.06, { a: 0.003, dest, pan, rev: 0.5 }); nz(t, 0.5, 0.04, { buf: brownBuf, type: 'lowpass', f: 400, a: 0.01, dest, pan }); crackle(t, 1.2, 0.08, { f: 1400, a: 0.01, dest, pan }); }
  function flare(t, dest, pan) { nz(t, 1.2, 0.05, { buf: brownBuf, type: 'bandpass', f: 300, f1: 900, fdur: 0.6, Q: 0.8, a: 0.4, dest, pan }); crackle(t + 0.2, 0.8, 0.05, { f: 2000, a: 0.2, dest, pan }); }
  function rumble(t, dest, pan, v) { nz(t, 2.4, 0.09 * v, { buf: brownBuf, type: 'lowpass', f: 140, f1: 60, a: 0.5, dest, pan, rev: 0.4 }); nz(t + 0.2, 1.4, 0.03 * v, { buf: brownBuf, type: 'lowpass', f: 380, f1: 120, a: 0.1, dest, pan }); }   // distant thunder
  function whisper(t, dest, pan) { for (let i = 0; i < 3; i++) nz(t + i * rand(0.18, 0.3), rand(0.15, 0.3), 0.012, { type: 'bandpass', f: rand(1800, 3200), Q: 3, a: 0.04, dest, pan, rev: 0.8 }); }
