/* audio/sequencer.js: plays the songs step by step and changes them on the bar (part of Snd) */

  /* ---------- sequencer ---------- */
  let cur = null, pend = null, want = null, bossWant = false, bossOn = false, nextT = 0, st = 0, bar = 0, X = null;
  function locate(S, b) {
    let k = b % S.len;
    for (const f of S.form) { const sec = S.sec[f[0]]; if (k < sec.n) return { sec, i: k, v: f[1] }; k -= sec.n; }
    return { sec: S.sec[S.form[0][0]], i: 0, v: 0 };
  }
  function ctx(S, b) { const L = locate(S, b); return { S, n: S.n, sp: S.sp, b, sec: L.sec, i: L.i, v: L.v, ch: L.sec.chords[L.i] || L.sec.chords[0], mel: L.sec.bars[L.i] || [], t: 0, s: 0 }; }
  function prewarm(S) {
    if (!S || S.warm || !ac) return;
    rec = new Set();
    try { for (let b = 0; b < S.len; b++) { const x = ctx(S, b); for (let s = 0; s < S.n; s++) { x.s = s; ARR[S.name](x); bossLayer(x); } } }
    finally { const need = rec; rec = null; need.forEach((k) => ksBuf(+k.slice(1), k[0])); }
    S.warm = true;
  }
  function barStart(t) {
    if (pend) { cur = pend; pend = null; bar = 0; droneStop(t); }
    bossOn = bossWant; X = ctx(cur, bar);
    if (save.music) { if (!drn) droneStart(t, cur); } else droneStop(t);
  }
  function tick() {
    if (!ac) return;
    try {
      const now = ac.currentTime;
      if (cur) {
        if (nextT < now - 0.3) nextT = now + 0.06;          // fell behind (tab was hidden)
        let guard = 0;
        while (nextT < now + 0.3 && guard++ < 48) {
          if (st === 0) grouped(() => barStart(nextT));
          if (save.music) grouped(() => { X.t = nextT; X.s = st; ARR[cur.name](X); if (bossOn) bossLayer(X); });
          nextT += cur.sp; if (++st >= cur.n) { st = 0; bar++; }
        }
      }
      ambTick(now); tidy(now);
    } catch (e) { /* never let audio break the game */ }
  }
  function setSong(name) {
    want = name; const S = SONGS[name]; if (!S || !ac) return;
    try { prewarm(S); } catch (e) { /* plucks will render lazily */ }
    if (!cur) { cur = S; st = 0; bar = 0; nextT = ac.currentTime + 0.1; } else pend = cur === S ? null : S;
  }
  function setBoss(b) {
    b = !!b; if (b === bossWant) return; bossWant = b;
    if (b && ac && cur && save.music) { const t = ac.currentTime + 0.05; davul(t, 0.4); choir(triad(X ? X.ch : { pc: 4, th: 3 }, 55), t, 3, 0.04, 'ah', { swell: true }); }
  }
