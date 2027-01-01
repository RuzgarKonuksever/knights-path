/* audio/setup.js: switches the sound on after the first tap (part of Snd) */

  /* ---------- setup ---------- */
  const safeP = (p) => { if (p && p.catch) p.catch(() => {}); };
  const SFX_NOTES = ['h50', 'h57', 'h62', 'h65', 'h69', 'h74', 'h76', 'h77', 'h79', 'h81', 'h84', 'h86', 'h66', 'h78', 'h90', 'h93', 'l38', 'l50', 'l57', 'l62', 'l64', 'l65', 'l66', 'l67', 'l69', 'l74'];
  function init() {
    if (ac) { if (ac.state !== 'running') safeP(ac.resume()); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const phone = !!window.matchMedia && matchMedia('(pointer: coarse)').matches; try { ac = new AC({ latencyHint: phone ? 0.03 : 'interactive' }); } catch (e) { try { ac = new AC(); } catch (e2) { ac = null; return; } }
    try {
      makeBuffers(); waves();
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.22;
      master = ac.createGain(); master.gain.value = 0.85; master.connect(comp); comp.connect(ac.destination);
      const rev = ac.createConvolver(); rev.buffer = makeIR(2.3);
      const rhp = ac.createBiquadFilter(); rhp.type = 'highpass'; rhp.frequency.value = 170;      // keep the hall from booming
      const revOut = ac.createGain(); revOut.gain.value = 0.3;
      revIn = ac.createGain(); revIn.connect(rhp); rhp.connect(rev); rev.connect(revOut); revOut.connect(master);
      musicBus = ac.createGain(); musicBus.gain.value = save.music ? MUSIC_LVL : 0; duckG = ac.createGain();
      musicTone = ac.createBiquadFilter(); musicTone.type = 'lowpass'; musicTone.frequency.value = 6500; musicTone.Q.value = 0.5;
      musicBus.connect(duckG); duckG.connect(musicTone); musicTone.connect(master);
      sfxBus = ac.createGain(); sfxBus.gain.value = save.sfx ? SFX_LVL : 0; sfxBus.connect(master);
      wetM = ac.createGain(); wetM.gain.value = save.music ? MUSIC_LVL : 0; wetM.connect(revIn);
      wetS = ac.createGain(); wetS.gain.value = save.sfx ? SFX_LVL : 0; wetS.connect(revIn);
      ambBus = ac.createGain(); ambBus.connect(sfxBus);
      const sil = ac.createBufferSource(); sil.buffer = ac.createBuffer(1, 1, 22050); sil.connect(ac.destination); sil.start(0);   // iOS unlock
      watchNodes(); if (ac.state !== 'running') safeP(ac.resume());
      prewarm(SONGS.title);
    } catch (e) { ac = null; return; }
    setTimeout(() => { try { SFX_NOTES.forEach((k) => ksBuf(+k.slice(1), k[0])); } catch (e) { /* renders lazily */ } }, 400);
    setInterval(tick, 40);
    document.addEventListener('visibilitychange', () => { if (ac) safeP(document.hidden ? ac.suspend() : ac.resume()); });
    const wake = () => { if (ac && ac.state !== 'running' && !document.hidden) safeP(ac.resume()); };
    document.addEventListener('pointerdown', wake, true); document.addEventListener('touchend', wake, true);
    if (want) setSong(want);
    if (ambWant) grouped(() => startAmb(ambWant));
    ['meadow', 'sunset', 'castle', 'ice', 'crypt', 'swamp', 'fire', 'final'].forEach((k, i) => setTimeout(() => { try { prewarm(SONGS[k]); } catch (e) { /* renders lazily */ } }, 1500 + i * 1200));
  }
