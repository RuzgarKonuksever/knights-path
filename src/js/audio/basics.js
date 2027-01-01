/* audio/basics.js: Snd begins here: the list of all sounds, oscillators, noise, struck metal, the echo of a hall */

/* =====================================================================
   AUDIO — everything is synthesized live with WebAudio (no sound files)
   Music: hand-composed modal tunes (Dorian, Aeolian, Mixolydian,
   Phrygian) for hurdy-gurdy / bagpipe drones, Karplus-Strong lute and
   harp, recorder, shawm, low horn, low choir, church bell, frame drum,
   tabor, davul war drums and tambourine, all in a stone-hall reverb.
   SFX: steel, wood, leather, bowstrings, beasts and voices, plus quiet
   ambient beds (forest, village, keep, ice, crypt, swamp, fire, shadow).
   API (all safe to call before init; gated by save.music / save.sfx):
     init, setSong('title'|'meadow'|'sunset'|'castle'|'ice'|'crypt'|'swamp'|
     'fire'|'final') (switches at the next bar), setBoss(bool), setMusic(bool),
     setSfx(bool), ambience('forest'|'village'|'keep'|'ice'|'crypt'|'swamp'|
     'fire'|'shadow'|null),
     swing(tier 0..2 | -1 enemy | -2 heavy enemy, stage 0..2),
     hit(armored, heavy), crit, block, thunk(armored), draw, bowCharge,
     bow, powerShot, wolf, wolfDie, howl, caw, crowDie, shout, banditDie,
     bell, horn, ... (old names slime / slimeDie / goblin / bat still work)
     later lands: iceCrack('slip'|'big'), ghost, ghostDie, imp, leech,
     skeleton(collapse), cultist, orb('hit'), golem, troll, boulder, spider,
     web, necro('chant'|'summon'), witch, transform, minotaur, charge, king,
     shadow, phase
     special weapons: fxready, fxfire, fxburn, fxstorm, fxice, fxbreak, fxshade, fxback     the shop's chest: chestopen,
     chesttick(0..1 how fast the things fly by), chestwin(0..3 how rare)
   ===================================================================== */
const Snd = (() => {
  const E = 0.0001, MUSIC_LVL = 0.5, SFX_LVL = 0.9;
  let ac = null, master, musicBus, duckG, musicTone, sfxBus, wetM, wetS, revIn, noiseBuf, brownBuf, crinkBuf;
  let rec = null;                       // when a Set, music calls only record which plucked notes they need
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pos = (v) => (v > E && isFinite(v) ? v : E);           // safe target for exponential ramps
  const jit = (a) => (Math.random() - 0.5) * a;

  /* ---------- tidying up: a sound that is over stays connected until the browser happens to clean its memory, and until then it is calculated on and on.
     In a long game that becomes too much for a phone, and the sound gets holes. So all nodes of one sound are a group, and it is taken apart as soon as its last source has stopped ---------- */
  let group = null, groups = [];
  function grouped(f) { if (group || !ac) return f(); const g = group = { nodes: [], open: 0, end: 0 }; try { return f(); } finally { group = null; if (g.nodes.length) groups.push(g); } }
  function watchNodes() {   // from now on every new node notes down which group it belongs to
    for (const k of ['createGain', 'createBiquadFilter', 'createStereoPanner', 'createWaveShaper']) if (ac[k]) { const make = ac[k].bind(ac); ac[k] = () => { const n = make(); if (group) group.nodes.push(n); return n; }; }
    for (const k of ['createOscillator', 'createBufferSource']) { const make = ac[k].bind(ac); ac[k] = () => { const n = make(), g = group; if (!g) return n; g.nodes.push(n); g.open++; let first = true; const stop = n.stop.bind(n); n.stop = (t) => { stop(t); if (first) { first = false; g.open--; } g.end = Math.max(g.end, t || ac.currentTime); }; return n; }; }
  }
  function tidy(now) { groups = groups.filter((g) => { if (g.open > 0 || g.end > now - 0.5) return true; for (const n of g.nodes) { try { n.disconnect(); } catch (e) { /* not connected */ } } return false; }); }

  /* ---------- graph helpers ---------- */
  function out(node, dest, pan, rev) {
    let n = node; dest = dest || sfxBus;
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); n.connect(p); n = p; }
    n.connect(dest);
    if (rev) { const r = ac.createGain(); r.gain.value = rev; n.connect(r); r.connect(dest === musicBus ? wetM : wetS); }
    return n;
  }
  /* attack (exp), hold, exponential release — returns a gain node */
  function envG(t, a, peak, hold, rel) {
    const g = ac.createGain(), p = pos(peak), ta = t + Math.max(0.0005, a), th = ta + Math.max(0, hold || 0);
    g.gain.setValueAtTime(E, t); g.gain.exponentialRampToValueAtTime(p, ta);
    if (hold > 0) g.gain.setValueAtTime(p, th);
    g.gain.exponentialRampToValueAtTime(E, th + Math.max(0.004, rel));
    return g;
  }
  function holdParam(p, t) {
    if (p.cancelAndHoldAtTime) { try { p.cancelAndHoldAtTime(t); return; } catch (e) { /* fall through */ } }
    p.cancelScheduledValues(t); p.setValueAtTime(p.value, t);
  }
  /* oscillator note: o = { a, hold, glide, det, dest, pan, rev } */
  function osc(t, type, f0, f1, dur, vol, o) {
    o = o || {}; const s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(pos(f0), t);
    if (f1 && f1 !== f0) s.frequency.exponentialRampToValueAtTime(pos(f1), t + (o.glide || dur));
    if (o.det) s.detune.value = o.det;
    const a = o.a || 0.003, g = envG(t, a, vol, o.hold, dur);
    s.connect(g); out(g, o.dest, o.pan, o.rev);
    s.start(t); s.stop(t + a + (o.hold || 0) + dur + 0.05);
  }
  /* filtered noise burst: o = { type, f, f1, fdur, Q, a, hold, buf, rate, dest, pan, rev } */
  function nz(t, dur, vol, o) {
    o = o || {}; const s = ac.createBufferSource(); s.buffer = o.buf || noiseBuf; s.loop = true;
    if (o.rate) s.playbackRate.value = o.rate;
    const f = ac.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(pos(o.f1), t + (o.fdur || dur));
    f.Q.value = o.Q == null ? 1 : o.Q;
    const a = o.a || 0.003, g = envG(t, a, vol, o.hold, dur);
    s.connect(f); f.connect(g); out(g, o.dest, o.pan, o.rev);
    s.start(t, Math.random() * 1.5); s.stop(t + a + (o.hold || 0) + dur + 0.05);
  }
  /* inharmonic struck metal: partial ratios R, each decaying faster than the last */
  function metal(t, base, R, vol, dec, o) {
    o = o || {};
    for (let i = 0; i < R.length; i++) osc(t, 'sine', base * R[i] * (1 + jit(0.004)), 0, dec / (1 + i * 0.45), vol / (1 + i * 0.6), { a: 0.0012, dest: o.dest, pan: o.pan, rev: o.rev });
  }
  const PLATE = [1, 1.47, 2.09, 2.56, 3.39, 4.17], BAR = [1, 2.76, 5.4, 8.93], COIN = [1, 1.62, 2.39, 3.26, 4.2];
  const curves = {};
  function curve(k) {
    if (curves[k]) return curves[k];
    const n = 1024, cv = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; cv[i] = ((1 + k) * x) / (1 + k * Math.abs(x)); }
    return (curves[k] = cv);
  }
  /* music ducking (fanfares, horn calls) */
  function duck(t, amt, dur) { if (!duckG) return; const p = duckG.gain; holdParam(p, t); p.setTargetAtTime(1 - amt, t, 0.06); p.setTargetAtTime(1, t + dur, 0.7); }

  /* ---------- buffers ---------- */
  function makeIR(sec) {   // stone hall: early reflections + darkening exponential tail
    const sr = ac.sampleRate, len = (sr * sec) | 0, b = ac.createBuffer(2, len, sr), pre = (sr * 0.012) | 0;
    const ER = [0.013, 0.019, 0.027, 0.034, 0.046, 0.058, 0.071, 0.089];
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let lp = 0;
      for (let i = 0; i < len; i++) {
        const x = i / len; lp += (Math.random() * 2 - 1 - lp) * (0.85 - 0.62 * x);
        d[i] = i < pre ? 0 : lp * Math.exp(-6.2 * x) * Math.min(1, (i - pre) / (sr * 0.02));
      }
      ER.forEach((e, k) => { const i = ((e + (ch ? 0.0023 * (k % 3) : 0)) * sr) | 0; if (i < len) d[i] += (k & 1 ? -1 : 1) * 0.55 * Math.pow(0.82, k); });
    }
    return b;
  }
  function makeBuffers() {
    const sr = ac.sampleRate, n = sr * 2;
    noiseBuf = ac.createBuffer(1, n, sr); brownBuf = ac.createBuffer(1, n, sr); crinkBuf = ac.createBuffer(1, n, sr);
    const w = noiseBuf.getChannelData(0), br = brownBuf.getChannelData(0), cr = crinkBuf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < n; i++) { w[i] = Math.random() * 2 - 1; b = (b + 0.02 * w[i]) / 1.02; br[i] = b * 3.5; }
    // crinkle: sparse little crackles (parchment, fire, eggshell)
    for (let i = 0; i < n; i++) {
      if (Math.random() < 0.0035) { const a = Math.pow(Math.random(), 2) * (Math.random() < 0.5 ? -1 : 1), L = 6 + ((Math.random() * 40) | 0);
        for (let j = 0; j < L && i + j < n; j++) cr[i + j] += a * (Math.random() * 2 - 1) * Math.exp(-j / (L * 0.3)); }
    }
  }
