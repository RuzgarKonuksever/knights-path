/* online/net/leaderboard.js: the leaderboard and the week's best player (part of Net) */

  /* ---------- the leaderboard ----------
     A page writes its own row, so the rules of the database believe nothing of it that cannot be true:
       players beaten (k, wk, pw)  grow by one at a time, and only together with a fight that the other one has told of himself:
                                   foe { me: { him: { t, d, n: fights with me that day, y: he admits that he has lost, u: used } } }
                                   He writes it when the fight begins and y when he falls. Without y (he just left) it counts after a minute. 20 a day at most with the same player
       coins (m)                   grow by MONEY_DAY a day at most (md the day, mb how many there were when it began). Whoever earned more catches up the next days
     Whoever cheats all the same can be taken off by the owner (adm/ban) */
  const MONEY_DAY = 5000, FOE_DAY = 20, FOE_WAIT = 62000, FOE_OLD = 86e6;
  let row = null, rowT = 0, posted = '', posting = Promise.resolve(), tops = {}, mine1 = null, won = null;
  const wins = () => { if (!won || won.u !== N.uid) { const o = shelf('won'); won = { u: N.uid, L: o.u === N.uid && Array.isArray(o.L) ? o.L.filter((q) => q && typeof q.f === 'string' && typeof q.t === 'number').slice(-20) : [] }; } return won.L; }, winsKeep = () => store.set('won', won);
  /* r: what the row should say, foe: whom I have just beaten */
  N.stats = (r, foe) => { row = r; if (foe && N.uid && !(rec.u && !N.email)) { wins().push({ f: foe, t: B.time() }); winsKeep(); } if (!rowT || foe) { clearTimeout(rowT); rowT = setTimeout(post, foe ? 1200 : 10000); } };
  const post = () => (posting = posting.then(postRow).catch(() => {}));
  N.rowId = () => (!N.email && rec.u) || N.uid;                    // whose row is mine: if only the login got lost it is still the account's
  const dayNo = () => Math.floor(B.time() / 864e5), weekNo = () => weekId(B.time());
  /* the next row: old is what the database has, r what I have, win: one more beaten */
  function nextRow(old, r, win) {
    const o = old || {}, k = int(o.k, 999999) + (win ? 1 : 0), W = weekNo() * 100000, wk = int(o.wk, 999999999), d = dayNo(), mb = o.md === d ? int(o.mb, 99999999) : int(o.m, 99999999), pw = win && wk && wk < W ? wk : int(o.pw, 999999999);
    const v = { n: N.nick(), k, wk: !win ? wk : wk >= W ? wk + 1 : W + 1, m: Math.min(int(r.m, 99999999), mb + MONEY_DAY), md: d, mb, s: int(Math.floor(r.s / 1e6), 4) * 1e6 + k, l: looks(r.l) }; if (pw) v.pw = pw; if (win) v.f = win; return v;
  }
  async function postRow() {
    clearTimeout(rowT); rowT = 0; if (!N.email && rec.u) row = null; if (!row || !(await N.ready())) return; const r = row, uid = N.uid, at = 'board/' + uid; if (!r || N.banned(uid)) { row = null; return; }
    const free = hold(); try {
      if (!(await up(9000))) throw new Error('offline'); await named(); let old = await lim(B.get(at), 8000), wait = 0; if (N.uid !== uid) return;
      for (const q of wins().slice()) {      // (usually one; more when the line was broken for a while)
        const T = await lim(B.get('foe/' + uid + '/' + q.f), 8000), age = T ? B.time() - T.t : 0, off = () => { const i = wins().indexOf(q); if (i >= 0) wins().splice(i, 1); winsKeep(); };
        if (!T || T.u || age > FOE_OLD) { off(); continue; } if (!T.y && age < FOE_WAIT) { wait = Math.min(wait || 8000, Math.max(2500, FOE_WAIT - age)); continue; }
        const v = nextRow(old, r, q.f); try { await lim(B.both({ [at]: Object.assign({ t: B.TS }, v), ['foe/' + uid + '/' + q.f + '/u']: true }), 8000); old = v; posted = ''; tops = {}; off(); } catch (e) { if (!/denied/i.test(e.message)) throw e; q.no = (q.no || 0) + 1; if (q.no > 2) off(); else wait = 4000; }
      }
      const v = nextRow(old, r), text = uid + JSON.stringify(v); if (text !== posted && (v.k || v.m)) { await lim(B.set(at, Object.assign({ t: B.TS }, v)), 8000); posted = text; tops = {}; }
      mine1 = boardRow([uid, v]); if (row === r && !wait) row = null; if (wait) rowT = setTimeout(post, wait); if (!N.email && rec.g !== uid) { rec.g = uid; keep(); }
    } catch (e) { if (!/denied/i.test(e.message)) row = row || r; else if (row === r) row = null; } finally { free(); }
  }
  /* what the two of a 1v1 tell about each other: on when it begins; then lost: I have lost, or over: it does not count for him (I have won, or it came to nothing) */
  N.fight = (u, what) => {
    if (!u || u === N.uid) return Promise.resolve(false);
    return on(async (me) => {
      const at = 'foe/' + u + '/' + me; if (what !== 'on') { await B.set(at + (what === 'lost' ? '/y' : '/u'), true); return true; }
      const o = await B.get(at), d = dayNo(), n = o && o.d === d ? int(o.n, 99) + 1 : 1; if (n > FOE_DAY) return false; await B.set(at, { t: B.TS, d, n }); return true;
    }).catch(() => false);
  };
  const boardRow = ([uid, v]) => (v && typeof v === 'object' ? { uid, n: cleanName(v.n), k: int(v.k, 999999), m: int(v.m, 99999999), s: int(v.s, 9999999), wk: int(v.wk, 999999999), l: N.fair(v.l, uid), h: v.h === true } : null);
  /* my own row as the others see it; zeros when there is none yet */
  N.myRow = () => (mine1 && mine1.uid === N.rowId() ? mine1 : { uid: N.rowId(), n: N.nick(), k: 0, m: 0, s: 0, wk: 0, l: packLook(save.look) });
  async function board(by, n, age) {
    await quiet(lim(row ? post() : posting, 5000));                // my own news first
    const key = by + n, T = tops, hit = T[key]; if (hit && clock() - hit.t < age) return hit.L; if (!(await N.ready())) return null;
    const free = hold(); try {
      if (!(await up(9000))) return null; const me = N.rowId(), [L0, own] = await Promise.all([lim(B.top('board', by, n), 8000), mine1 && mine1.uid === me ? null : quiet(lim(B.get('board/' + me), 8000))]); if (own) mine1 = boardRow([me, own]);
      const L = L0.map(boardRow).filter((p) => p && p[by] > 0 && !p.h && !N.banned(p.uid)); T[key] = { t: clock(), L }; return L;      // (h: a guest who has logged in to an account meanwhile)
    } catch (e) { return null; } finally { free(); }
  }
  /* null: no connection */
  N.top = async (by, n) => { const L = await board(['k', 'm', 's'].includes(by) ? by : 'k', clamp(n | 0 || 20, 1, 100), 20000); return L && L.map((p) => ({ uid: p.uid, n: p.n, k: p.k, m: p.m, s: p.s, l: p.l })); };
  N.best = async () => { const L = await board('wk', 5, 20000), p = L && L[0]; return p && p.wk % 100000 ? { uid: p.uid, n: p.n, wk: Math.floor(p.wk / 100000), kills: p.wk % 100000, l: p.l } : null; };
