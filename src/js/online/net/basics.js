/* online/net/basics.js: Net begins here: small helpers, and two devices in one page for the tests */

const Net = (() => {
  const Q = new URLSearchParams(location.search), TEST = !!window.KP_TEST, MOCK = TEST && Q.get('net') === 'mock';
  const CAN = MOCK || !TEST || Q.get('net') === 'real';          // a test page never reaches the real project by accident
  const RELAY = TEST && Q.get('relay') === '1';                  // tests: no direct line between two fighters
  const N = { state: 'off', uid: null, email: null, onState: null, onSaved: null, onOut: null };
  const lim = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), ms); p.then((v) => { clearTimeout(t); ok(v); }, (e) => { clearTimeout(t); no(e); }); });
  const quiet = (p) => Promise.resolve(p).catch(() => null);     // for what may fail without harm
  const nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const rid = (n, abc) => { const a = abc || 'abcdefghijkmnpqrstuvwxyz23456789', r = new Uint32Array(n); crypto.getRandomValues(r); return Array.from(r, (v) => a[v % a.length]).join(''); };
  const tell = (fn, ...v) => { if (fn) try { fn(...v); } catch (e) { console.error(e); } };
  const clock = () => performance.now();
  let B = null;                                                  // the database and the login: Firebase, or the made-up one of the tests

  const DEVICE = ['music', 'sfx', 'musicVol', 'sfxVol', 'vibrate', 'lang', 'ctrl', 'keys'];      // of the save this belongs to the device, not to the player
  /* two test frames of one page (?u=A, ?u=B) are two devices: each gets its own save */
  if (TEST && Q.get('u')) {
    const pre = Q.get('u') + (Q.get('db') || '') + '_', g = store.get, s = store.set; store.get = (k, d) => g(pre + k, d); store.set = (k, v) => s(pre + k, v);
    const own = store.get('save', {}); put(read(own)); for (const k of DEVICE.concat('prize', 'pn')) if (k in own) save[k] = own[k];
  }
