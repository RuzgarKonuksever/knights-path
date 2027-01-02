/* online/net/my-name.js: my name, which nobody else has (part of Net) */

  /* ---------- my name ----------
       name  { key: uid }              whose name this is
       nick  { uid: { n, k, a } }      how somebody is called, the key of it, a: he has an account
     Everything else online that carries a name (seen, board, arena, chat, invitations, rooms) is only taken by the database when it is the name in nick.
     An account keeps its name for good. The name of a guest is free again when he was not here for two weeks */
  const NAME_OLD = 14 * 864e5; let nick1 = null, naming = null; N.onName = null;
  N.nick = () => (nick1 && nick1.uid === N.uid && nick1.n) || cleanName(save.nick);
  async function nickNow() {
    const uid = N.uid; if (nick1 && nick1.uid === uid) return nick1; const v = await lim(B.get('nick/' + uid), 8000); if (N.uid !== uid) throw new Error('user');
    return (nick1 = { uid, n: (v && v.n) || '', k: (v && v.k) || '', a: !!(v && v.a) });
  }
  /* '': the name is mine now, 'taken': somebody else has it, 'no': nobody may have it */
  async function claim(n) {
    const uid = N.uid, k = nameKey(n), my = await nickNow(), a = !!N.email; if (!k || (nameKept(n) && uid !== owner1())) return 'no'; if (my.n === n && my.a === a) return '';
    const o = {};
    if (my.k !== k) {
      const his = await lim(B.get('name/' + k), 8000);
      if (his && his !== uid) { const [h, s] = await lim(Promise.all([B.get('nick/' + his), B.get('seen/' + his)]), 8000); if ((h && h.a) || (s && B.time() - s.t < NAME_OLD)) return 'taken'; if (h) o['nick/' + his] = null; }
      else if (!his) { const L = await N.players(); if (L && L.some((p) => p.uid !== uid && nameKey(p.n) === k && B.time() - p.t < NAME_OLD)) return 'taken'; }      // (somebody from the time before, who was not here since)
      o['name/' + k] = uid; if (my.k) o['name/' + my.k] = null;
    }
    const put = (acc) => lim(B.both(Object.assign({ ['nick/' + uid]: { n, k, a: acc }, ['seen/' + uid]: { n, t: B.TS } }, o)), 8000).then(() => { nick1 = { uid, n, k, a: acc }; folk1 = null; return ''; });
    const no = (e) => { if (/denied/i.test(e.message)) return 'taken'; throw e; };      // (somebody was quicker)
    return put(a).catch((e) => (a && /denied/i.test(e.message) ? put(false) : Promise.reject(e))).catch(no);      // (right after a guest has become an account the server still takes him for a guest)
  }
  /* before anything with a name goes out. Whoever finds his name taken gets one with a number and is asked for a new one (N.onName). While only the login got lost the name on this
     device is the account's, so the guest that plays meanwhile has a number too, and nobody is asked */
  const named = () => naming || (naming = name1().finally(() => { naming = null; }));
  async function name1() {
    const uid = N.uid, own = N.ownHere(), want = save.nick && (own || !N.email) ? nameTidy(save.nick) : ''; await nickNow(); let why = want ? await claim(want) : '';
    if (!why && want) { if (own && save.nick !== want) { save.nick = want; persist(); } return; }      // (want is empty for an account whose progress is not here yet: it keeps its name)
    for (let i = 0; i < 6 && !nick1.n; i++) await claim((save.lang === 'tr' ? 'Şövalye ' : 'Knight ') + rid(4, '123456789')); if (N.uid !== uid || !own || !save.nick || !nick1.n) return;
    const old = save.nick; save.nick = nick1.n; persist(); tell(N.onName, old, why || 'no');
  }
  /* he has typed a name: '' good, 'taken', 'no', 'net': no connection, then it is settled later */
  N.name = async (n) => { if (!nameKey(n) || (nameKept(n) && N.meId() !== owner1())) return 'no'; try { return await lim(on(() => (naming || Promise.resolve()).then(() => claim(n))), 9000); } catch (e) { return 'net'; } };
  /* a guest who logs in to his account leaves nothing behind: his name is free, and nobody meets him in a list */
  async function nameOff() { const my = await nickNow(), uid = N.uid; if (my.k) await lim(B.both({ ['name/' + my.k]: null, ['nick/' + uid]: null, ['seen/' + uid]: null }), 5000); nick1 = null; }
