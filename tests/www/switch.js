/* switch.js: stands in front of the game in every test page (tests/test-pages.sh puts it there). It switches the test tools of the game on:
   window.KP, KPN (online), KPA (arena), KPS (story), DUEL (1v1). The website never has them.
   With ?fixed=1 the game becomes repeatable, so that two pictures of it can be compared pixel by pixel: always the same dice and the same day, and time stands
   still until a test lets it go on (KP.tick, and passTime for the clock). The save of ?db=NAME begins empty */
window.KP_TEST = 1;
if (/[?&]fixed=1/.test(location.search)) {
  const db = new URLSearchParams(location.search).get('db'); if (db) for (const k of Object.keys(localStorage)) if (k.includes(db)) localStorage.removeItem(k);
  let s = 1, now = 1000; const next = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0);
  window.dice = (n) => { s = (n * 2654435761) >>> 0; }; window.passTime = (ms) => { now += ms; }; dice(1);
  Math.random = () => next() / 4294967296; crypto.getRandomValues = (a) => { for (let i = 0; i < a.length; i++) a[i] = next() >>> 3; return a; };
  performance.now = () => now; Date.now = () => Date.UTC(2027, 0, 15, 12) + now; window.realFrame = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = () => 0;
}
