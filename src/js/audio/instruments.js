/* audio/instruments.js: the instruments: lute, harp, recorder, shawm, horn, choir, bells, drums, drone (part of Snd) */

  /* ---------- instruments ---------- */
  /* Karplus-Strong plucked strings, rendered once per note at 22 kHz and cached.
     'l' = lute (plucked near the bridge, nasal, shorter), 'h' = harp (rounder, longer) */
  const KS_SR = 22050, ksCache = {};
  function ksBuf(m, kind) {
    const key = kind + m; if (ksCache[key]) return ksCache[key];
    const harp = kind === 'h', f = mf(m), S = m > 72 ? 0.35 : 0.5, N = Math.max(2, Math.floor(KS_SR / f + S));
    const dur = harp ? (m < 55 ? 3 : 2.3) : (m < 50 ? 2 : 1.4), T60 = harp ? 3.6 : (m < 50 ? 2.8 : 2);
    const len = (KS_SR * dur) | 0, b = ac.createBuffer(1, len, KS_SR), d = b.getChannelData(0), r = new Float32Array(N);
    let p = 0, mean = 0; const bright = harp ? 0.32 : 0.62;
    for (let i = 0; i < N; i++) { p += (Math.random() * 2 - 1 - p) * bright; r[i] = p; mean += p; }
    mean /= N; const pp = Math.max(1, Math.round(N * (harp ? 0.3 : 0.13))), x = new Float32Array(N);
    for (let i = 0; i < N; i++) x[i] = r[i] - mean - 0.85 * (r[(i + pp) % N] - mean);      // pluck position comb
    const rho = Math.min(0.99995, Math.pow(10, -3 / (T60 * f)) / Math.cos(Math.PI * f / KS_SR));
    let idx = 0, mx = 0;
    for (let i = 0; i < len; i++) {
      const nx = idx + 1 === N ? 0 : idx + 1, v = x[idx]; d[i] = v;
      x[idx] = rho * ((1 - S) * v + S * x[nx]); idx = nx; const a = v < 0 ? -v : v; if (a > mx) mx = a;
    }
    const sc = mx > 0 ? 0.8 / mx : 1, fade = (KS_SR * 0.08) | 0;
    for (let i = 0; i < len; i++) { d[i] *= sc; if (i > len - fade) d[i] *= (len - i) / fade; }
    return (ksCache[key] = { b, rate: (f * (N - S)) / KS_SR });
  }
  function pluck(kind, m, t, vol, o) {
    if (rec) { rec.add(kind + m); return; }
    o = o || {}; const k = ksBuf(m, kind), s = ac.createBufferSource(); s.buffer = k.b; s.playbackRate.value = k.rate * (1 + jit(0.002));
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.lp || (kind === 'h' ? 3800 : 3000); lp.Q.value = 0.4;
    const g = ac.createGain(); g.gain.value = vol * (m > 70 ? 1 + Math.min(1, (m - 70) * 0.07) : 1); s.connect(lp); lp.connect(g);
    out(g, o.dest || musicBus, o.pan, o.rev == null ? 0.3 : o.rev);
    s.start(t); s.stop(t + k.b.duration / k.rate + 0.05);
  }
  const lute = (m, t, v, o) => pluck('l', m, t, v, o), harp = (m, t, v, o) => pluck('h', m, t, v, o);
  function strum(ms, t, vol, gap, o) { ms.forEach((m, i) => lute(m, t + i * gap, vol * (1 - i * 0.07), o)); }

  let W = null;   // periodic waves
  function waves() {
    const mk = (amps) => { const re = new Float32Array(amps.length + 1), im = new Float32Array(amps.length + 1); amps.forEach((a, i) => { im[i + 1] = a; }); return ac.createPeriodicWave(re, im); };
    W = { rec: mk([1, 0.1, 0.16, 0.035, 0.04, 0.012]) };
  }
  /* recorder: near-sine with breath chiff and late vibrato */
  function recorder(m, t, dur, vol, o) {
    if (rec) return; o = o || {};
    const f = mf(m), end = t + Math.max(0.12, dur), s = ac.createOscillator(); s.setPeriodicWave(W.rec); s.frequency.setValueAtTime(f, t);
    const vib = ac.createOscillator(); vib.frequency.value = 4.7 + Math.random() * 0.8; const vg = ac.createGain();
    vg.gain.setValueAtTime(0, t); vg.gain.setValueAtTime(0, t + 0.22); vg.gain.linearRampToValueAtTime(f * 0.006, t + 0.55); vib.connect(vg); vg.connect(s.frequency);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * 1.2, t + 0.025); g.gain.linearRampToValueAtTime(vol, t + 0.08);
    g.gain.setValueAtTime(vol, end); g.gain.linearRampToValueAtTime(0, end + 0.08);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(9000, f * 6); s.connect(lp); lp.connect(g);
    const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(9000, f * 2); bp.Q.value = 2.5;
    const ng = ac.createGain(); ng.gain.setValueAtTime(2.2, t); ng.gain.exponentialRampToValueAtTime(0.35, t + 0.06);
    n.connect(bp); bp.connect(ng); ng.connect(g);
    out(g, o.dest || musicBus, o.pan, o.rev == null ? 0.45 : o.rev);
    s.start(t); s.stop(end + 0.12); vib.start(t); vib.stop(end + 0.12); n.start(t, Math.random()); n.stop(end + 0.12);
  }
  /* shawm: loud nasal double reed */
  function shawm(m, t, dur, vol, o) {
    if (rec) return; o = o || {};
    const f = mf(m), end = t + Math.max(0.1, dur), s = ac.createOscillator(); s.type = 'sawtooth';
    s.frequency.setValueAtTime(f * 0.982, t); s.frequency.exponentialRampToValueAtTime(f, t + 0.045);
    const vib = ac.createOscillator(); vib.frequency.value = 5.6; const vg = ac.createGain();
    vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.005, t + 0.3); vib.connect(vg); vg.connect(s.frequency);
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 280;
    const p1 = ac.createBiquadFilter(); p1.type = 'peaking'; p1.frequency.value = 1350; p1.Q.value = 1.3; p1.gain.value = 9;
    const p2 = ac.createBiquadFilter(); p2.type = 'peaking'; p2.frequency.value = 2900; p2.Q.value = 2; p2.gain.value = 5;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4800;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol, end); g.gain.linearRampToValueAtTime(0, end + 0.05);
    s.connect(hp); hp.connect(p1); p1.connect(p2); p2.connect(lp); lp.connect(g);
    out(g, o.dest || musicBus, o.pan, o.rev == null ? 0.35 : o.rev);
    s.start(t); s.stop(end + 0.08); vib.start(t); vib.stop(end + 0.08);
  }
  /* horn (oliphant / war horn): brassy saws with a scooped attack and opening filter */
  function brass(m, t, dur, vol, o) {
    if (rec) return; o = o || {};
    const f = mf(m), end = t + dur, rel = o.r || 0.25, br = o.bright || 5, g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (o.a || 0.07)); g.gain.setValueAtTime(vol, end); g.gain.linearRampToValueAtTime(0, end + rel);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2.2;
    lp.frequency.setValueAtTime(f * 1.2, t); lp.frequency.linearRampToValueAtTime(f * br, t + 0.08); lp.frequency.linearRampToValueAtTime(f * br * 0.72, t + 0.45);
    for (const [mul, det, v] of [[1, -6, 0.55], [1, 7, 0.55], [0.5, 0, o.sub == null ? 0.12 : o.sub]]) {
      const s = ac.createOscillator(); s.type = 'sawtooth'; s.detune.value = det;
      s.frequency.setValueAtTime(f * mul * 0.94, t); s.frequency.exponentialRampToValueAtTime(f * mul, t + 0.08);
      const sg = ac.createGain(); sg.gain.value = v; s.connect(sg); sg.connect(lp); s.start(t); s.stop(end + rel + 0.05);
    }
    lp.connect(g); out(g, o.dest || musicBus, o.pan, o.rev == null ? 0.4 : o.rev);
  }
  /* low choir pad ("ah" / "oh"): detuned saws through vowel formants */
  const CHOIR_F = { ah: [[650, 1, 6], [1080, 0.55, 8], [2650, 0.2, 10]], oh: [[420, 1, 6], [800, 0.6, 8], [2500, 0.12, 10]], oo: [[340, 1, 6], [720, 0.45, 8], [2400, 0.07, 10]] };
  function choir(notes, t, dur, vol, vw, o) {
    if (rec) return; o = o || {};
    const at = o.swell ? dur * 0.6 : Math.min(1.1, dur * 0.35), end = t + dur, rel = o.rel || 0.9, g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + at); g.gain.setValueAtTime(vol, end); g.gain.linearRampToValueAtTime(0, end + rel);
    const sum = ac.createGain(); sum.gain.value = 1 / Math.sqrt(notes.length * 2);
    const lfos = [];
    for (const r of [4.9, 5.7]) { const l = ac.createOscillator(); l.frequency.value = r + Math.random() * 0.4; const lg = ac.createGain(); lg.gain.value = 9; l.connect(lg); lfos.push([l, lg]); l.start(t); l.stop(end + rel + 0.05); }
    notes.forEach((m) => {
      [-8, 8].forEach((det, k) => { const s = ac.createOscillator(); s.type = 'sawtooth'; s.frequency.value = mf(m); s.detune.value = det + jit(4);
        lfos[k][1].connect(s.detune); s.connect(sum); s.start(t); s.stop(end + rel + 0.05); });
    });
    for (const [f, a, q] of CHOIR_F[vw] || CHOIR_F.ah) { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; const fg = ac.createGain(); fg.gain.value = a * 3; sum.connect(bp); bp.connect(fg); fg.connect(g); }
    out(g, o.dest || musicBus, o.pan, o.rev == null ? 0.6 : o.rev);
  }
  /* church bell: hum, prime, minor tierce, quint, nominal... each with its own decay */
  const BELL = [[0.5, 0.5, 8], [0.503, 0.25, 8], [1, 0.45, 5.5], [1.19, 0.4, 4.2], [1.5, 0.2, 3], [2, 0.5, 3.2], [2.006, 0.15, 3.2], [2.51, 0.18, 1.8], [2.66, 0.12, 1.5], [3.01, 0.14, 1.3], [4.16, 0.09, 0.8], [5.43, 0.05, 0.5]];
  function bellToll(t, m, vol, o) {
    if (rec) return; o = o || {};
    const f = mf(m), dest = o.dest || musicBus, g = ac.createGain(); g.gain.value = vol; out(g, dest, o.pan, o.rev == null ? 0.7 : o.rev);
    for (const [r, a, d] of BELL) {
      const s = ac.createOscillator(); s.frequency.value = f * r;
      const e = ac.createGain(); e.gain.setValueAtTime(E, t); e.gain.exponentialRampToValueAtTime(a, t + 0.005); e.gain.exponentialRampToValueAtTime(E, t + d);
      s.connect(e); e.connect(g); s.start(t); s.stop(t + d + 0.05);
    }
    nz(t, 0.05, vol * 0.5, { type: 'bandpass', f: Math.min(8000, f * 5), Q: 1.5, dest });
  }
  /* percussion (dest defaults to the music bus) */
  function fdrum(t, k, vol, dest) {      // frame drum / bendir: 'dum' (center) or 'tek' (rim)
    if (rec) return; dest = dest || musicBus;
    if (k === 'dum') {
      osc(t, 'sine', 108, 66, 0.4, vol, { a: 0.002, glide: 0.12, dest, rev: 0.25 });
      nz(t, 0.05, vol * 0.5, { type: 'lowpass', f: 650, a: 0.001, dest });
      nz(t + 0.004, 0.15, vol * 0.13, { type: 'bandpass', f: 1700, Q: 0.9, dest });      // bendir snare buzz
    } else {
      nz(t, 0.045, vol, { type: 'bandpass', f: 2600, Q: 1.3, a: 0.001, dest, rev: 0.2 });
      osc(t, 'sine', 560, 470, 0.05, vol * 0.5, { a: 0.001, dest });
    }
  }
  function tabor(t, k, vol, dest) {      // small medieval snare drum: 'dum' | 'tek' | 'roll'
    if (rec) return; dest = dest || musicBus;
    if (k === 'dum') { osc(t, 'sine', 215, 150, 0.16, vol * 0.9, { a: 0.001, glide: 0.06, dest }); nz(t, 0.13, vol * 0.7, { type: 'bandpass', f: 3200, Q: 0.7, a: 0.001, dest, rev: 0.2 }); }
    else if (k === 'tek') { nz(t, 0.07, vol, { type: 'bandpass', f: 3600, Q: 0.8, a: 0.001, dest }); osc(t, 'sine', 330, 300, 0.03, vol * 0.4, { a: 0.001, dest }); }
    else { nz(t, 0.09, vol, { type: 'bandpass', f: 2600, Q: 0.6, a: 0.002, dest, rev: 0.2 }); osc(t, 'sine', 190, 160, 0.08, vol * 0.8, { a: 0.001, dest }); }
  }
  function davul(t, vol, dest) {         // big war drum
    if (rec) return; dest = dest || musicBus;
    osc(t, 'sine', 74, 46, 0.75, vol, { a: 0.002, glide: 0.3, dest, rev: 0.35 });
    osc(t, 'sine', 120, 96, 0.25, vol * 0.35, { a: 0.002, dest });
    nz(t, 0.09, vol * 0.45, { type: 'lowpass', f: 450, a: 0.001, dest });
    nz(t, 0.02, vol * 0.25, { type: 'bandpass', f: 1300, Q: 1, a: 0.0008, dest });
  }
  function rim(t, vol, dest) { if (rec) return; dest = dest || musicBus; nz(t, 0.035, vol, { type: 'bandpass', f: 1900, Q: 2, a: 0.001, dest }); osc(t, 'sine', 420, 380, 0.04, vol * 0.5, { a: 0.001, dest }); }
  function tamb(t, vol, len, dest) {     // tambourine jingles
    if (rec) return; dest = dest || musicBus;
    nz(t, len, vol, { type: 'highpass', f: 7000, a: 0.002, dest });
    nz(t, len * 0.8, vol * 0.7, { type: 'bandpass', f: 9500, Q: 3, a: 0.002, dest });
    nz(t, 0.012, vol * 0.6, { type: 'bandpass', f: 1500, Q: 1, a: 0.001, dest });
  }
  function zill(t, vol) { if (rec) return; metal(t, 2900, [1, 1.41, 2.27, 2.92], vol, 1.2, { dest: musicBus, rev: 0.4 }); }

  /* hurdy-gurdy / bagpipe drone: one persistent voice per song, with a buzzing "trompette" */
  let drn = null;
  function droneStart(t, S) {
    const D = S.drone, d = { S, src: [], g: ac.createGain(), bz: ac.createGain() };
    d.g.gain.setValueAtTime(0, t); d.g.gain.linearRampToValueAtTime(D.vol, t + 1.5); d.bz.gain.value = 0;
    const mix = ac.createGain();
    D.notes.forEach((m, i) => { const s = ac.createOscillator(); s.type = 'sawtooth'; s.frequency.value = mf(m); s.detune.value = jit(6);
      const sg = ac.createGain(); sg.gain.value = [0.5, 0.35, 0.25][i] || 0.2; s.connect(sg); sg.connect(mix); d.src.push(s); });
    const wob = ac.createOscillator(); wob.frequency.value = 0.27; const wg = ac.createGain(); wg.gain.value = 4;
    wob.connect(wg); d.src.forEach((s) => wg.connect(s.detune)); d.src.push(wob);
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 80;
    const p1 = ac.createBiquadFilter(); p1.type = 'peaking'; p1.frequency.value = 700; p1.Q.value = 1.4; p1.gain.value = 6;
    const p2 = ac.createBiquadFilter(); p2.type = 'peaking'; p2.frequency.value = 1900; p2.Q.value = 2; p2.gain.value = 4;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = D.lp;
    mix.connect(hp); hp.connect(p1); p1.connect(p2); p2.connect(lp); lp.connect(d.g);
    const ws = ac.createWaveShaper(); ws.curve = curve(30); const bb = ac.createBiquadFilter(); bb.type = 'bandpass'; bb.frequency.value = 2300; bb.Q.value = 1.1;
    mix.connect(ws); ws.connect(bb); bb.connect(d.bz); d.bz.connect(d.g);
    out(d.g, musicBus, 0, 0.3);
    if (D.wind) {      // wind through the pass: a slowly wandering band of noise inside the drone voice
      const wn = ac.createBufferSource(); wn.buffer = brownBuf; wn.loop = true; const wf = D.windF || 800;
      const wb = ac.createBiquadFilter(); wb.type = 'bandpass'; wb.frequency.value = wf; wb.Q.value = 2.2;
      const wv = ac.createGain(); wv.gain.value = D.wind;
      const l1 = ac.createOscillator(); l1.frequency.value = 0.09 + Math.random() * 0.04; const g1 = ac.createGain(); g1.gain.value = wf * 0.45; l1.connect(g1); g1.connect(wb.frequency);
      const l2 = ac.createOscillator(); l2.frequency.value = 0.13; const g2 = ac.createGain(); g2.gain.value = D.wind * 0.55; l2.connect(g2); g2.connect(wv.gain);
      wn.connect(wb); wb.connect(wv); wv.connect(d.g); d.src.push(wn, l1, l2);
    }
    d.src.forEach((s) => s.start(t));
    drn = d;
  }
  function droneStop(t) {
    if (!drn) return; const d = drn; drn = null;
    holdParam(d.g.gain, t); d.g.gain.linearRampToValueAtTime(0, t + 0.9);
    d.src.forEach((s) => { try { s.stop(t + 1); } catch (e) { /* already stopped */ } });
  }
  function buzz(t, amt) {
    if (rec || !drn || !drn.S.drone.buzz) return; const p = drn.bz.gain;
    p.setValueAtTime(0, t); p.linearRampToValueAtTime(amt * drn.S.drone.buzz, t + 0.012); p.setTargetAtTime(0, t + 0.035, 0.05);
  }
  /* small high bell / glass chime (icy shimmer) */
  function chime(t, m, vol, o) { if (rec) return; o = o || {}; metal(t, mf(m), [1, 2.76, 5.4], vol, o.dec || 2.4, { dest: o.dest || musicBus, pan: o.pan, rev: o.rev == null ? 0.8 : o.rev }); }
  /* frog in the reeds: a low throaty call, gated ~26 times a second */
  function croak(t, f, vol, o) {
    if (rec) return; o = o || {};
    voice(t, { f0: f, f1: f * 0.86, dur: o.dur || 0.2, vowel: 'oo', vowel2: 'oh', fs: 1.15, vol, growl: 1, growlHz: o.hz || 26, breath: 0.15, vib: 0, at: 0.02, hold: 0.7, dest: o.dest || musicBus, pan: o.pan, rev: o.rev == null ? 0.5 : o.rev });
  }
