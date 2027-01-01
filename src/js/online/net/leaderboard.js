/* online/net/leaderboard.js: the leaderboard and the week's best player (part of Net) */

  /* ---------- the leaderboard ---------- */
  let row = null, rowT = 0, posted = '', posting = Promise.resolve(), tops = {};
  N.stats = (r) => { row = r; if (!rowT) rowT = setTimeout(post, 10000); };
  const post = () => (posting = posting.then(postRow));
  N.rowId = () => (!N.email && rec.u) || N.uid;                    // whose row is mine: if only the login got lost it is still the account's
  async function postRow() {
    clearTimeout(rowT); rowT = 0; if (!N.email && rec.u) row = null; if (!row || !(await N.ready())) return; const r = row, uid = N.uid, C = save.career; row = null; if (!r) return;
    let wk = int(r.wk, 999999999); if (!(wk % 100000)) wk = C.weekKills ? C.week * 100000 + C.weekKills : 0;       // nobody beaten this week yet: last week's best keeps the statue until somebody is
    const v = { n: cleanName(r.n), k: int(r.k, 999999), m: int(r.m, 99999999), s: int(r.s, 9999999), wk, l: looks(r.l) }, pw = int(C.pw, 999999999); if (pw) v.pw = pw; const text = uid + JSON.stringify(v); if (text === posted) return;
    const free = hold(); try { if (!(await up(9000))) throw new Error('offline'); await lim(B.set('board/' + uid, Object.assign({ t: B.TS }, v)), 8000).catch((e) => { if (!v.pw || !/denied/i.test(e.message)) throw e; delete v.pw; return lim(B.set('board/' + uid, Object.assign({ t: B.TS }, v)), 8000); }); posted = text; tops = {}; if (!N.email && rec.g !== uid) { rec.g = uid; keep(); } } catch (e) { row = row || r; } finally { free(); }
  }
  const boardRow = ([uid, v]) => (v && typeof v === 'object' ? { uid, n: cleanName(v.n), k: int(v.k, 999999), m: int(v.m, 99999999), s: int(v.s, 9999999), wk: int(v.wk, 999999999), l: N.fair(v.l, uid) } : null);
  async function board(by, n, age) {
    await quiet(lim(row ? post() : posting, 5000));                // my own news first
    const key = by + n, T = tops, hit = T[key]; if (hit && clock() - hit.t < age) return hit.L; if (!(await N.ready())) return null;
    const free = hold(); try { if (!(await up(9000))) return null; const L = (await lim(B.top('board', by, n), 8000)).map(boardRow).filter((p) => p && p[by] > 0); T[key] = { t: clock(), L }; return L; } catch (e) { return null; } finally { free(); }
  }
  /* null: no connection */
  N.top = async (by, n) => { const L = await board(['k', 'm', 's'].includes(by) ? by : 'k', clamp(n | 0 || 20, 1, 100), 20000); return L && L.map((p) => ({ uid: p.uid, n: p.n, k: p.k, m: p.m, s: p.s, l: p.l })); };
  N.best = async () => { const L = await board('wk', 1, 20000), p = L && L[0]; return p && p.wk % 100000 ? { uid: p.uid, n: p.n, wk: Math.floor(p.wk / 100000), kills: p.wk % 100000, l: p.l } : null; };
