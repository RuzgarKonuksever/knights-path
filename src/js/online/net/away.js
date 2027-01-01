/* online/net/away.js: Net ends here: the page goes away and comes back */

  /* ---------- the page goes away and comes back ---------- */
  let awayAt = 0, sleepT = 0; const flushAll = () => { if (N.email && news()) N.sync(); if (row) post(); };
  document.addEventListener('visibilitychange', () => {
    clearTimeout(sleepT);
    if (document.hidden) { awayAt = Date.now(); flushAll(); if (!TEST) sleepT = setTimeout(() => { if (B && holds && !links && !hosts) { asleep = true; B.line(false); } }, 60000); }     // a phone in a pocket needs no line
    else {
      windows(); const away = Date.now() - awayAt; if (asleep) { asleep = false; if (holds) B.line(true); }
      else if (holds && live && away > 8000) N.reach().then((ok) => { if (!ok && holds && live) { B.line(false); B.line(true); } });      // a line that died while the phone slept may still look alive: take a new one
      if (N.email && away > 60000) N.sync();
    }
  });
  window.addEventListener('pagehide', flushAll); window.addEventListener('online', () => { if (N.email && news()) later(1500); });
  if (CAN && rec.m) setTimeout(() => N.sync(), 1500);              // start-up: what happened on the other device? (only for players with an account)
  if (TEST) { window.KPN = N; N.test = { cleanChat, cleanName, read, merge, rec, news, up, hold, post, host, get B() { return B; }, get live() { return live; }, get links() { return links; }, get holds() { return holds; }, get room() { return room; }, crowd, take, weekBest, get stage() { return stage; }, get view() { return view; }, get lines() { return lineSubs.size; } }; }
  return N;
})();
