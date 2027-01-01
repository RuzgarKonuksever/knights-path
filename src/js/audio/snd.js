/* audio/snd.js: Snd ends here: everything the game can call, with all the shorter sounds */

  const api = {
    init, setSong, setBoss,
    setMusic(v) { save.music = !!v; persist(); if (!ac) return; const t = ac.currentTime; musicBus.gain.setTargetAtTime(v ? MUSIC_LVL : 0, t, 0.12); wetM.gain.setTargetAtTime(v ? MUSIC_LVL : 0, t, 0.12); if (!v) droneStop(t); },
    setSfx(v) { save.sfx = !!v; persist(); if (!ac) return; const t = ac.currentTime; sfxBus.gain.setTargetAtTime(v ? SFX_LVL : 0, t, 0.05); wetS.gain.setTargetAtTime(v ? SFX_LVL : 0, t, 0.05); },
    /* volume sliders (0..1, saved): scale the music / sound bus while it is on; setMusic / setSfx still switch it on and off */
    setMusicVolume(v) { save.musicVol = clamp(+v || 0, 0, 1); persist(); if (!ac) return; const t = ac.currentTime, g = save.music ? MUSIC_LVL * save.musicVol : 0; musicBus.gain.setTargetAtTime(g, t, 0.02); wetM.gain.setTargetAtTime(g, t, 0.02); },
    setSfxVolume(v) { save.sfxVol = clamp(+v || 0, 0, 1); persist(); if (!ac) return; const t = ac.currentTime, g = save.sfx ? SFX_LVL * save.sfxVol : 0; sfxBus.gain.setTargetAtTime(g, t, 0.02); wetS.gain.setTargetAtTime(g, t, 0.02); },
    ambience(theme) { theme = theme || null; if (ac && amb && theme && amb.theme === theme) return; ambWant = theme; if (ac) { try { startAmb(theme); } catch (e) { /* ignore */ } } },
    ui() { if (on()) wood(now(), 0.3); },
    dash() { if (on()) whoosh(now(), 0.3, 0.32, 260, 1500, { Q: 1.2 }); },   // dodge roll
    thunder(v) {   // distant rumble (weather); v = loudness 0..1
      if (!on()) return; const t = now(); v = v == null ? 1 : v;
      nz(t, 2.6, 0.32 * v, { buf: brownBuf, type: 'lowpass', f: 170, f1: 55, a: 0.3 }); nz(t + 0.1, 1.5, 0.12 * v, { buf: brownBuf, type: 'lowpass', f: 480, f1: 120, a: 0.06 });
    },
    start() { if (!on()) return; const t = now(); nz(t, 0.42, 0.1, { type: 'bandpass', f: 2500, f1: 6000, Q: 3, a: 0.06 }); metal(t + 0.36, 2200, BAR, 0.05, 1.2, { rev: 0.4 }); davul(t, 0.45, sfxBus); },
    clouds(o) { if (!on()) return; const t = now(); nz(t, 1.1, 0.16, { buf: brownBuf, type: 'bandpass', f: o ? 900 : 250, f1: o ? 220 : 900, Q: 0.6, a: 0.3 }); nz(t + 0.1, 0.9, 0.06, { type: 'bandpass', f: o ? 1400 : 500, f1: o ? 400 : 1300, Q: 0.5, a: 0.3 }); },
    type() { if (!on()) return; const t = now(); nz(t, 0.008, 0.2, { type: 'bandpass', f: rand(3200, 4800), Q: 2, a: 0.0005 }); osc(t, 'sine', rand(1250, 1550), 900, 0.012, 0.07, { a: 0.0005 }); osc(t, 'sine', rand(280, 340), 220, 0.018, 0.05, { a: 0.0008 }); },
    scroll() { if (!on()) return; const t = now(); crackle(t, 0.38, 0.22, { type: 'bandpass', f: 3000, Q: 0.6, a: 0.04 }); nz(t, 0.3, 0.03, { type: 'bandpass', f: 1200, f1: 2600, Q: 0.8, a: 0.05 }); wood(t + 0.36, 0.07, 600); },
    swing, hit,
    crit() { if (!on()) return; const t = now(); metal(t, 1760, BAR, 0.11, 1, { rev: 0.35 }); metal(t, 2640, [1, 2.76], 0.045, 0.6); nz(t, 0.08, 0.2, { type: 'highpass', f: 5000, a: 0.0008 }); nz(t + 0.01, 0.2, 0.08, { type: 'bandpass', f: 6000, f1: 9000, Q: 5, a: 0.01 }); },
    block() { if (!on()) return; const t = now(); osc(t, 'sine', 185, 120, 0.09, 0.38, { a: 0.001 }); nz(t, 0.05, 0.28, { type: 'bandpass', f: 750, Q: 1.2, a: 0.001 });
      metal(t, rand(760, 820), PLATE, 0.12, 0.45, { rev: 0.2 }); nz(t, 0.05, 0.1, { type: 'highpass', f: 5000, a: 0.001 }); },
    thunk(armored) { if (!on()) return; const t = now();      // arrow striking home: shaft thock (+ a tick on armor)
      osc(t, 'sine', 230, 170, 0.07, 0.22, { a: 0.001 }); osc(t, 'triangle', 520, 470, 0.05, 0.05, { a: 0.001 }); nz(t, 0.03, 0.2, { type: 'bandpass', f: 1100, Q: 1.4, a: 0.0006 });
      if (armored) metal(t, rand(1300, 1500), PLATE, 0.035, 0.25); },
    bow() { if (!on()) return; const t = now(); osc(t, 'triangle', 170, 118, 0.12, 0.26, { a: 0.001, glide: 0.05 }); osc(t, 'sawtooth', 340, 236, 0.05, 0.035, { a: 0.001, glide: 0.04 });
      nz(t, 0.012, 0.22, { type: 'bandpass', f: 1500, Q: 1, a: 0.0006 }); osc(t, 'sine', 95, 60, 0.07, 0.16, { a: 0.001 }); nz(t + 0.012, 0.16, 0.09, { type: 'bandpass', f: 2600, f1: 900, Q: 2, a: 0.01 }); },
    draw() { if (!on()) return; const t = now(); creak(t, 0.24, CR, 38, 62, 1100); nz(t, 0.2, 0.025, { type: 'bandpass', f: 3000, Q: 1, a: 0.06 }); },
    bowCharge() { if (!on()) return; const t = now(); creak(t, 0.5, CR * 1.1, 25, 80, 1300); creak(t + 0.05, 0.45, CR * 0.5, 40, 95, 2100); },
    powerShot() { if (!on()) return; const t = now(); osc(t, 'triangle', 150, 95, 0.16, 0.42, { a: 0.001, glide: 0.06 }); osc(t, 'sawtooth', 300, 190, 0.07, 0.07, { a: 0.001, glide: 0.05 });
      nz(t, 0.016, 0.45, { type: 'bandpass', f: 1300, Q: 0.9, a: 0.0006 }); osc(t, 'sine', 80, 42, 0.14, 0.4, { a: 0.001 }); nz(t + 0.01, 0.34, 0.28, { type: 'bandpass', f: 4200, f1: 1100, Q: 1.8, a: 0.01 }); },
    jump() { if (!on()) return; const t = now(); whoosh(t, 0.14, 0.2, 300, 900, { Q: 1 }); mail(t, 0.05, 4); },
    land() { if (!on()) return; const t = now(); thud(t, 0.3, 120, 55, 0.12, 380); grit(t, 0.05, 5, 0.05, 2400); mail(t + 0.01, 0.04, 5); },
    step() { if (!on()) return; const t = now(); nz(t, 0.045, 0.26, { type: 'lowpass', f: rand(550, 850), a: 0.002 }); grit(t, 0.03, 3, 0.07, 2600); },
    coin() { if (!on()) return; const t = now(), b = rand(2350, 2650); metal(t, b, COIN, 0.06, 0.32); metal(t + 0.05 + Math.random() * 0.02, b * 1.12, COIN, 0.042, 0.22); nz(t, 0.006, 0.12, { type: 'highpass', f: 5000, a: 0.0005 }); },
    heart() { if (!on()) return; const t = now(); [62, 74, 77, 81].forEach((m, i) => harp(m, t + (i ? 0.03 + i * 0.07 : 0), i ? 0.11 : 0.08, { dest: sfxBus, rev: 0.35 })); },
    arrowsPick() { if (!on()) return; const t = now(); for (let i = 0; i < 5; i++) { const tt = t + i * 0.03 + Math.random() * 0.02; nz(tt, 0.02, 0.12, { type: 'bandpass', f: rand(1400, 2600), Q: 3, a: 0.0008 }); osc(tt, 'sine', rand(700, 1000), 0, 0.03, 0.05, { a: 0.001 }); } },
    swap() { if (!on()) return; const t = now(); nz(t, 0.15, 0.1, { type: 'bandpass', f: 1400, Q: 0.8, a: 0.02 }); nz(t + 0.03, 0.12, 0.075, { type: 'bandpass', f: 4000, f1: 6500, Q: 4, a: 0.02 }); metal(t + 0.12, 2300, BAR, 0.033, 0.5); wood(t + 0.02, 0.12, 520); },
    hurt() { if (!on()) return; const t = now(); voice(t, { pts: [[0, 200], [0.3, 185], [1, 125]], dur: 0.3, vowel: 'uh', vol: 0.3, breath: 0.3, dist: 1.5, fs: 0.95 }); osc(t, 'sine', 130, 60, 0.12, 0.32, { a: 0.001 }); nz(t, 0.04, 0.15, { type: 'bandpass', f: 900, Q: 1, a: 0.001 }); mail(t, 0.04, 4); },
    die() { if (!on()) return; const t = now(); voice(t, { pts: [[0, 215], [0.25, 190], [1, 85]], dur: 1, vowel: 'ah', vowel2: 'oh', vol: 0.26, breath: 0.35, dist: 1.5, fs: 0.95, hold: 0.4, rev: 0.25 }); body(t + 0.75, 0.4); mail(t + 0.76, 0.06, 7); metal(t + 0.8, 640, PLATE, 0.04, 0.35); },
    grunt() { if (on()) voice(now(), { f0: 165, f1: 135, dur: 0.15, vowel: 'ah', vol: 0.17, breath: 0.4, fs: 0.95 }); },
    wolf, wolfDie, slime: wolf, slimeDie: wolfDie,
    howl() { if (!on()) return; const t = now();
      voice(t, { pts: [[0, 330], [0.18, 560], [0.75, 590], [1, 420]], dur: 2.6, vowel: 'oo', vowel2: 'oh', fs: 1.15, vol: 0.06, vib: 30, vibHz: 5, breath: 0.15, at: 0.25, hold: 0.7, pan: -0.4, rev: 0.9 });
      voice(t + 0.9, { pts: [[0, 360], [0.2, 640], [0.8, 660], [1, 470]], dur: 2.2, vowel: 'oo', vowel2: 'oh', fs: 1.2, vol: 0.04, vib: 28, vibHz: 5.5, breath: 0.15, at: 0.25, hold: 0.7, pan: 0.5, rev: 0.9 }); },
    shout, goblin: shout,
    banditDie() { if (!on()) return; const t = now(); voice(t, { pts: [[0, 210], [0.2, 230], [1, 95]], dur: 0.6, vowel: 'ah', vowel2: 'uh', vol: 0.17, dist: 1.6, breath: 0.4 }); body(t + 0.4, 0.24); metal(t + 0.45, rand(900, 1000), PLATE, 0.025, 0.3); },
    caw, bat: caw,
    crowDie() { if (!on()) return; const t = now(); voice(t, { pts: [[0, 720], [0.4, 820], [1, 380]], dur: 0.32, vowel: 'ah', fs: 1.9, vol: 0.14, dist: 4, growl: 1, growlHz: 60, breath: 0.6 });
      for (let i = 0; i < 8; i++) nz(t + 0.05 + i * 0.035 + Math.random() * 0.01, 0.02, 0.05, { type: 'bandpass', f: rand(900, 2200), Q: 0.8, a: 0.004 }); },
    bone() { if (on()) creak(now(), 0.3, CR * 0.6, 35, 55, 950); },
    poof() { if (!on()) return; const t = now(); nz(t, 0.3, 0.14, { type: 'lowpass', f: 1500, f1: 220, a: 0.01 }); nz(t, 0.25, 0.12, { buf: brownBuf, type: 'lowpass', f: 300, a: 0.02 }); },
    enemyDie() { if (!on()) return; const t = now(); voice(t, { f0: 160, f1: 95, dur: 0.3, vowel: 'uh', vol: 0.09, breath: 0.4 }); body(t + 0.05, 0.27); grit(t + 0.08, 0.1, 3, 0.06, 5500); },
    horn() { if (!on()) return; const t = now(); duck(t, 0.4, 1.4);
      brass(62, t, 0.3, 0.16, { dest: sfxBus, bright: 6, rev: 0.55 }); brass(69, t + 0.36, 0.75, 0.17, { dest: sfxBus, bright: 6, rev: 0.6, r: 0.4 }); brass(62, t + 0.36, 0.75, 0.07, { dest: sfxBus, bright: 4, rev: 0.6, r: 0.4 }); },
    waveClear() { if (!on()) return; const t = now(); strum([50, 57, 62, 66, 69], t, 0.13, 0.025, { dest: sfxBus, rev: 0.35 }); strum([57, 62, 66, 69, 74], t + 0.34, 0.12, 0.025, { dest: sfxBus, rev: 0.4 }); fdrum(t, 'dum', 0.2, sfxBus); fdrum(t + 0.34, 'dum', 0.15, sfxBus); },
    bell() { if (on()) bellToll(now(), 50, 0.22, { dest: sfxBus, rev: 0.6 }); },
    roar(kind) { if (!on()) return; const t = now();
      if (kind === 'ogre') { voice(t, { pts: [[0, 92], [0.25, 104], [1, 58]], dur: 1.4, vowel: 'oh', vowel2: 'aw', vol: 0.34, growl: 1, growlHz: 24, dist: 5, breath: 0.7, fs: 0.72, rev: 0.3 }); osc(t, 'sine', 58, 36, 1.2, 0.22, { a: 0.1 }); nz(t, 1.2, 0.15, { buf: brownBuf, type: 'lowpass', f: 300, a: 0.1 }); }
      else if (kind === 'darkknight') { voice(t, { pts: [[0, 112], [0.3, 128], [1, 78]], dur: 1, vowel: 'ah', vowel2: 'oh', vol: 0.28, growl: 0.6, growlHz: 22, dist: 3, breath: 0.5, fs: 0.85, helm: 420, rev: 0.35 }); metal(t, 260, PLATE, 0.03, 0.8); }
      else if (kind === 'dragon' || kind === 'dragonShort') { const s = kind === 'dragon' ? 1 : 0.4;
        voice(t, { pts: [[0, 90], [0.3, 100], [1, 52]], dur: 1.8 * s + 0.2, vowel: 'oh', vol: 0.28, growl: 1, growlHz: 28, dist: 6, breath: 0.6, fs: 0.7, rev: 0.3 });
        voice(t + 0.05, { pts: [[0, 200], [0.3, 270], [1, 125]], dur: 1.7 * s + 0.2, vowel: 'ah', vowel2: 'aw', vol: 0.22, growl: 1, growlHz: 36, dist: 5, breath: 0.8, fs: 1.05, rev: 0.3 });
        voice(t + 0.12, { pts: [[0, 820], [0.4, 980], [1, 560]], dur: 0.9 * s + 0.2, vowel: 'ee', vowel2: 'ah', vol: 0.07, dist: 3, breath: 0.4, fs: 1.6 });
        nz(t, 1.5 * s + 0.2, 0.13, { type: 'bandpass', f: 1600, f1: 650, Q: 1.5, a: 0.08 }); osc(t, 'sine', 64, 36, 1.5 * s + 0.2, 0.22, { a: 0.1 }); }
      else { voice(t, { pts: [[0, 135], [0.2, 150], [1, 42]], dur: 1.7, vowel: 'oh', vowel2: 'uh', vol: 0.32, growl: 1, growlHz: 24, dist: 4, breath: 0.6, fs: 0.8, hold: 0.45, rev: 0.4 }); nz(t + 0.2, 1.4, 0.15, { buf: brownBuf, type: 'lowpass', f: 250, a: 0.2 }); } },
    stomp(v) { if (!on()) return; v = v || 1; const t = now(); osc(t, 'sine', 72, 32, 0.26, 0.5 * v, { a: 0.002 }); nz(t, 0.18, 0.35 * v, { buf: brownBuf, type: 'lowpass', f: 320, a: 0.002 }); grit(t + 0.02, 0.1, 3, 0.03 * v, 2800); },
    slam(v) { if (!on()) return; v = v || 1; const t = now(); osc(t, 'sine', 88, 28, 0.65, 0.8 * v, { a: 0.002 }); nz(t, 0.6, 0.5 * v, { buf: brownBuf, type: 'lowpass', f: 900, f1: 120, a: 0.002, rev: 0.3 });
      nz(t, 0.04, 0.3 * v, { type: 'highpass', f: 1500, a: 0.0008 }); grit(t + 0.03, 0.45, 9, 0.06 * v, 2400); },
    fireball() { if (!on()) return; const t = now(); whoosh(t, 0.5, 0.2, 350, 1400, { Q: 0.8 }); crackle(t, 0.5, 0.12, { f: 2000, a: 0.04 }); nz(t, 0.45, 0.16, { buf: brownBuf, type: 'lowpass', f: 320, a: 0.04 }); },
    explode() { if (!on()) return; const t = now(); osc(t, 'sine', 95, 30, 0.75, 0.6, { a: 0.002 }); nz(t, 0.95, 0.55, { buf: brownBuf, type: 'lowpass', f: 2500, f1: 100, a: 0.002, rev: 0.35 });
      nz(t, 0.035, 0.38, { type: 'highpass', f: 1200, a: 0.0006 }); crackle(t + 0.05, 0.9, 0.12, { f: 1800, a: 0.02 }); grit(t + 0.1, 0.6, 8, 0.05, 2200); },
    breath() { if (!on()) return; const t = now(); nz(t, 1.6, 0.28, { type: 'bandpass', f: 650, f1: 1100, Q: 0.6, a: 0.08 }); nz(t, 1.6, 0.22, { buf: brownBuf, type: 'lowpass', f: 420, a: 0.08 }); crackle(t, 1.6, 0.13, { f: 1500, a: 0.1, hold: 0.3 }); },
    flap() { if (!on()) return; const t = now(); nz(t, 0.24, 0.6, { buf: brownBuf, type: 'lowpass', f: 420, f1: 150, a: 0.04 }); nz(t + 0.02, 0.06, 0.1, { type: 'bandpass', f: 900, Q: 1, a: 0.004 }); },
    dash() { if (!on()) return; const t = now(); whoosh(t, 0.32, 0.3, 300, 2000, { Q: 1.2 }); mail(t + 0.02, 0.05, 6); },
    laugh() { if (!on()) return; const t = now(); for (let i = 0; i < 5; i++) voice(t + i * 0.19, { f0: 122 - i * 5, f1: 104 - i * 5, dur: 0.16, vowel: 'ah', vol: 0.2 * (1 - i * 0.08), fs: 0.85, breath: 0.45, dist: 1.5, helm: 420, at: 0.012, rev: 0.4 }); metal(t, 300, PLATE, 0.025, 0.6); },
    teleport() { if (!on()) return; const t = now(); nz(t, 0.65, 0.15, { type: 'bandpass', f: 220, f1: 2400, Q: 3, a: 0.45 }); osc(t, 'sine', 70, 45, 0.8, 0.15, { a: 0.3 });
      voice(t, { f0: 66, f1: 62, dur: 0.9, vowel: 'oh', vol: 0.06, fs: 0.75, vib: 40, breath: 0.2, at: 0.4, rev: 0.6 }); nz(t + 0.6, 0.3, 0.12, { type: 'bandpass', f: 2400, f1: 300, Q: 2, a: 0.005 }); osc(t + 0.65, 'sine', 90, 40, 0.25, 0.24, { a: 0.002 }); },
    eggLand() { if (!on()) return; const t = now(); thud(t, 0.45, 130, 55, 0.2, 450); grit(t + 0.01, 0.05, 3, 0.08, 3800); },
    crack(st) { if (!on()) return; const t = now(); st = clamp(st | 0 || 1, 1, 3);
      for (let i = 0; i < 3 + st * 2; i++) nz(t + Math.random() * 0.1 * st, 0.006 + Math.random() * 0.008, 0.22, { type: 'bandpass', f: rand(2500, 5000), Q: 1.5, a: 0.0005 });
      crackle(t, 0.12 + st * 0.05, 0.14, { type: 'bandpass', f: 3500, Q: 0.8, a: 0.004 });
      if (st >= 3) { osc(t, 'sine', 55, 38, 0.6, 0.25, { a: 0.05 }); nz(t, 0.6, 0.3, { buf: brownBuf, type: 'lowpass', f: 150, a: 0.05 }); } },
    hatch() { if (!on()) return; const t = now(); osc(t, 'sine', 56, 34, 0.95, 0.4, { a: 0.03 }); nz(t, 0.95, 0.4, { buf: brownBuf, type: 'lowpass', f: 220, a: 0.03 });
      crackle(t, 0.35, 0.3, { f: 1500, a: 0.002 }); grit(t, 0.12, 7, 0.22, 3600); grit(t + 0.2, 0.5, 8, 0.08, 4200);
      voice(t + 0.4, { pts: [[0, 900], [0.35, 1300], [1, 780]], dur: 0.45, vowel: 'ee', vowel2: 'ah', vol: 0.13, fs: 1.8, dist: 2.5, breath: 0.3, rev: 0.25 }); },
    purr() { if (!on()) return; const t = now(), n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; const am = ac.createGain(); am.gain.value = 0.5;
      const l = ac.createOscillator(); l.frequency.setValueAtTime(25, t); l.frequency.linearRampToValueAtTime(22, t + 0.9); l.frequency.linearRampToValueAtTime(26, t + 1.9);
      const lg = ac.createGain(); lg.gain.value = 0.5; l.connect(lg); lg.connect(am.gain);
      const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.4, t + 0.2); g.gain.linearRampToValueAtTime(0.32, t + 0.85); g.gain.linearRampToValueAtTime(0.18, t + 1);
      g.gain.linearRampToValueAtTime(0.42, t + 1.25); g.gain.setValueAtTime(0.42, t + 1.55); g.gain.linearRampToValueAtTime(0, t + 1.95);
      n.connect(lp); lp.connect(am); am.connect(g); g.connect(sfxBus); n.start(t, Math.random()); n.stop(t + 2); l.start(t); l.stop(t + 2); },
    /* two cats arguing: a spat out hiss, and a long rising yowl (who: 0 or 1, the second cat has a deeper voice) */
    hiss(who) { if (!on()) return; const t = now(), k = who ? 0.86 : 1;
      nz(t, 0.05, 0.16, { type: 'highpass', f: 2600 * k, a: 0.002 }); nz(t + 0.03, 0.62, 0.2, { type: 'bandpass', f: 5200 * k, f1: 3300 * k, Q: 0.7, a: 0.03 });
      voice(t + 0.02, { pts: [[0, 420 * k], [0.3, 350 * k], [1, 240 * k]], dur: 0.5, vowel: 'ah', vol: 0.05, fs: 1.7, dist: 3, growl: 1, growlHz: 34, breath: 1 }); },
    yowl(who) { if (!on()) return; const t = now(), k = (who ? 0.8 : 1) * rand(0.95, 1.06), d = rand(0.7, 1);
      voice(t, { pts: [[0, 430 * k], [0.25, 620 * k], [0.55, 560 * k], [0.8, 700 * k], [1, 380 * k]], dur: d, vowel: 'oo', vowel2: 'ah', vol: 0.13, fs: 1.75 * (who ? 0.92 : 1), dist: 1.5, growl: 0.45, growlHz: 27, breath: 0.3, vib: 14, rev: 0.15 }); },
    meow(scared) { if (!on()) return; const t = now();
      if (scared) { voice(t, { pts: [[0, 760], [0.4, 1080], [1, 900]], dur: 0.26, vowel: 'ee', vowel2: 'ah', vol: 0.15, fs: 1.7, breath: 0.25 }); nz(t + 0.18, 0.3, 0.09, { type: 'highpass', f: 3000, a: 0.01 }); }
      else { voice(t, { f0: 540, f1: 760, dur: 0.2, vowel: 'ee', vol: 0.15, fs: 1.7, breath: 0.15 }); voice(t + 0.17, { f0: 760, f1: 470, dur: 0.34, vowel: 'ah', vowel2: 'oo', vol: 0.15, fs: 1.7, breath: 0.15 }); } },
    love(n) { if (!on()) return; const t = now(), m = [74, 77, 81][clamp((n | 0) - 1, 0, 2)]; harp(m, t, 0.2, { dest: sfxBus, rev: 0.45 }); harp(m - 12, t + 0.015, 0.08, { dest: sfxBus, rev: 0.45 }); },
    victory() { if (!on()) return; const t = now(); duck(t, 0.6, 3.2);
      [[62, 0, 0.16], [62, 0.2, 0.12], [69, 0.36, 0.3], [67, 0.72, 0.14], [69, 0.9, 0.14], [74, 1.08, 1.2]].forEach(([m, d, l]) => {
        brass(m, t + d, l, 0.11, { dest: sfxBus, bright: 6, rev: 0.5 }); brass(m - 7, t + d, l, 0.06, { dest: sfxBus, bright: 4, rev: 0.5, sub: 0.1 }); });
      davul(t + 1.08, 0.3, sfxBus); bellToll(t + 1.08, 50, 0.12, { dest: sfxBus, rev: 0.6 }); strum([50, 57, 62, 66, 69, 74], t + 1.08, 0.12, 0.02, { dest: sfxBus, rev: 0.4 }); },
    defeat() { if (!on()) return; const t = now(); duck(t, 0.7, 3.6);
      [38, 45].forEach((m, i) => { const s = ac.createOscillator(); s.type = 'sawtooth'; s.frequency.value = mf(m); const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
        const g = ac.createGain(), v = i ? 0.06 : 0.09; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.4); g.gain.setValueAtTime(v, t + 2.2); g.gain.linearRampToValueAtTime(0, t + 3.4);
        s.connect(lp); lp.connect(g); out(g, sfxBus, 0, 0.4); s.start(t); s.stop(t + 3.5); });
      [69, 67, 65, 64, 62].forEach((m, i) => lute(m, t + 0.1 + i * 0.32, 0.26, { dest: sfxBus, lp: 1800, rev: 0.5 }));
      lute(50, t + 1.75, 0.3, { dest: sfxBus, lp: 1200, rev: 0.5 }); lute(57, t + 1.77, 0.18, { dest: sfxBus, lp: 1200, rev: 0.5 });
      choir([50, 53, 57], t + 1.6, 1.4, 0.04, 'oh', { dest: sfxBus, rel: 1.2 }); },
    star(i) { if (!on()) return; const t = now(); i = clamp(i | 0, 0, 2); fdrum(t, 'dum', 0.3, sfxBus); harp([62, 69, 74][i], t, 0.26, { dest: sfxBus, rev: 0.4 }); harp([50, 57, 62][i], t + 0.012, 0.12, { dest: sfxBus, rev: 0.4 });
      if (i === 2) bellToll(t + 0.05, 62, 0.08, { dest: sfxBus, rev: 0.6 }); },
    iceCrack, ghost, ghostDie, imp, leech, skeleton, cultist, orb, golem, troll, boulder, spider, web, necro, witch, transform, minotaur, charge, king, shadow, phase,
    fxready, fxfire, fxburn, fxstorm, fxice, fxbreak, fxshade, fxback, chestopen, chesttick, chestwin
  };
  for (const k of Object.keys(api)) if (k !== 'init') { const f = api[k]; api[k] = (...a) => grouped(() => f(...a)); }   // every sound is a group of its own
  return api;
})();
