/* audio/building-blocks.js: what sounds are made of: voices, creaks, wind, thuds, wood (part of Snd) */

  /* ---------- sound-effect building blocks ---------- */
  const VOW = {
    ah: [[730, 1], [1090, 0.5], [2440, 0.25]], uh: [[640, 1], [1190, 0.45], [2390, 0.2]], oh: [[500, 1], [850, 0.55], [2400, 0.18]],
    eh: [[530, 1], [1840, 0.4], [2480, 0.2]], ee: [[300, 1], [2300, 0.35], [3000, 0.2]], oo: [[320, 1], [800, 0.3], [2250, 0.08]], aw: [[570, 1], [840, 0.6], [2410, 0.2]]
  };
  /* formant voice for grunts, cries, roars and animals.
     o = { f0, f1 | pts:[[frac, Hz]...], dur, vowel, vowel2, vol, fs, breath, growl, growlHz, dist, helm, vib, vibHz, at, hold, dest, pan, rev } */
  function voice(t, o) {
    const dur = o.dur, fs = o.fs || 1, pts = o.pts || [[0, o.f0], [1, o.f1 || o.f0]], srcs = [];
    const src = ac.createOscillator(); src.type = 'sawtooth'; src.frequency.setValueAtTime(pos(pts[0][1]), t); srcs.push(src);
    for (let i = 1; i < pts.length; i++) src.frequency.exponentialRampToValueAtTime(pos(pts[i][1]), t + Math.max(0.01, pts[i][0] * dur));
    const vib = ac.createOscillator(); vib.frequency.value = o.vibHz || 6 + Math.random() * 4; const vg = ac.createGain(); vg.gain.value = o.vib == null ? 22 : o.vib;
    vib.connect(vg); vg.connect(src.detune); srcs.push(vib);
    let head = src; if (o.dist) { const ws = ac.createWaveShaper(); ws.curve = curve(o.dist); src.connect(ws); head = ws; }
    const mix = ac.createGain(), V = VOW[o.vowel || 'ah'], V2 = o.vowel2 && VOW[o.vowel2];
    V.forEach((fm, i) => {
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(fm[0] * fs, t); bp.Q.value = [6, 8, 10][i];
      if (V2) bp.frequency.linearRampToValueAtTime(V2[i][0] * fs, t + dur * 0.7);
      const g = ac.createGain(); g.gain.value = fm[1] * 2.4; head.connect(bp); bp.connect(g); g.connect(mix);
    });
    if (o.breath) { const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500 * fs; bp.Q.value = 0.7;
      const g = ac.createGain(); g.gain.value = o.breath; n.connect(bp); bp.connect(g); g.connect(mix); srcs.push(n); }
    let fin = mix;
    if (o.growl) { const am = ac.createGain(); am.gain.value = 1 - o.growl * 0.45; const l = ac.createOscillator(); l.frequency.value = o.growlHz || 30;
      const lg = ac.createGain(); lg.gain.value = o.growl * 0.45; l.connect(lg); lg.connect(am.gain); mix.connect(am); fin = am; srcs.push(l); }
    if (o.helm) [1, 2.7].forEach((r) => { const pk = ac.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = o.helm * r; pk.Q.value = 9; pk.gain.value = 11; fin.connect(pk); fin = pk; });
    const e = ac.createGain(), at = Math.min(o.at || 0.035, dur * 0.3), v = pos(o.vol);
    e.gain.setValueAtTime(E, t); e.gain.exponentialRampToValueAtTime(v, t + at);
    e.gain.setValueAtTime(v, t + Math.max(at, dur * (o.hold || 0.55))); e.gain.exponentialRampToValueAtTime(E, t + dur);
    fin.connect(e); out(e, o.dest, o.pan, o.rev);
    srcs.forEach((s) => { if (s.buffer) s.start(t, Math.random()); else s.start(t); s.stop(t + dur + 0.05); });
  }
  /* wood creak (bow draw): an irregular friction pulse train ringing through wood resonances */
  function creak(t, dur, vol, r0, r1, ff, o) {
    o = o || {}; const s = ac.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(r0, t); s.frequency.linearRampToValueAtTime(r1, t + dur);
    const n = ac.createBufferSource(); n.buffer = brownBuf; n.loop = true; const ng = ac.createGain(); ng.gain.value = r0 * 0.5; n.connect(ng); ng.connect(s.frequency);
    const b1 = ac.createBiquadFilter(); b1.type = 'bandpass'; b1.frequency.value = ff; b1.Q.value = 7;
    const b2 = ac.createBiquadFilter(); b2.type = 'bandpass'; b2.frequency.value = ff * 2.3; b2.Q.value = 9;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.5); g.gain.setValueAtTime(vol, t + dur * 0.85); g.gain.linearRampToValueAtTime(0, t + dur);
    const g2 = ac.createGain(); g2.gain.value = 0.6;
    s.connect(b1); s.connect(b2); b1.connect(g); b2.connect(g2); g2.connect(g); out(g, o.dest, o.pan, o.rev);
    s.start(t); s.stop(t + dur + 0.05); n.start(t, Math.random()); n.stop(t + dur + 0.05);
  }
  /* air whoosh: band of noise sweeping up then down */
  function whoosh(t, dur, vol, f0, fpk, o) {
    o = o || {}; const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = o.Q || 1.6;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(fpk, t + dur * 0.42); f.frequency.exponentialRampToValueAtTime(f0 * 0.75, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.42); g.gain.exponentialRampToValueAtTime(E, t + dur);
    s.connect(f); f.connect(g); out(g, o.dest, o.pan, o.rev == null ? 0.08 : o.rev);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  function grit(t, span, n, vol, f, dest) { for (let i = 0; i < n; i++) nz(t + Math.random() * span, 0.006 + Math.random() * 0.01, vol * (0.4 + Math.random() * 0.6), { type: 'bandpass', f: (f || 2600) * (0.7 + Math.random() * 0.6), Q: 2, a: 0.0006, dest }); }
  function mail(t, vol, n) { grit(t, 0.07, n || 5, vol, 6500); }
  function crackle(t, dur, vol, o) { o = o || {}; nz(t, dur, vol, { buf: crinkBuf, type: o.type || 'highpass', f: o.f || 1500, Q: o.Q || 0.7, a: o.a || 0.01, hold: o.hold, dest: o.dest, pan: o.pan, rev: o.rev, rate: o.rate }); }
  function thud(t, vol, f0, f1, dur, lp) { osc(t, 'sine', f0, f1, dur, vol, { a: 0.002 }); nz(t, dur * 0.6, vol * 0.6, { type: 'lowpass', f: lp || 500, a: 0.001 }); }
  function wood(t, vol, f) { f = f || rand(380, 420); osc(t, 'sine', f, f * 0.96, 0.07, vol, { a: 0.001 }); osc(t, 'sine', f * 2.63, f * 2.6, 0.035, vol * 0.36, { a: 0.001 }); nz(t, 0.018, vol * 0.7, { type: 'bandpass', f: 1800, Q: 1.2, a: 0.0008 }); }
  function body(t, vol) { thud(t, vol, 95, 42, 0.22, 420); grit(t + 0.02, 0.12, 4, vol * 0.12, 2200); }   // a body hitting the dirt
