/* ui/account.js: the account page */

/* ---------- the account page: a nickname is all you need to play; e-mail and password keep the same knight on phone and PC ---------- */
let accBusy = false, accSure = false;   // accSure: he has pressed Log out and is asked first
function buildAccount(note) {
  const mail = online() && Net.email;
  $('acc-nick').textContent = save.nick || '-'; accSure = accSure && !!mail; $('acc-out').hidden = !mail || accSure; $('acc-sure').hidden = !accSure; $('acc-form').hidden = !!mail; $('acc-mail').textContent = mail || '';
  $('acc-text').hidden = accSure; $('acc-text').textContent = lang(mail ? 'accSaved' : online() && Net.copy() ? 'accCopy' : 'accGuest'); if (note != null) $('acc-note').textContent = note;
  for (const id of ['acc-login', 'acc-signup', 'acc-forgot', 'acc-logout', 'acc-yes', 'acc-no']) $(id).disabled = accBusy;
}
function openAccount() { sfx('ui'); state = 'account'; accSure = false; buildAccount(''); showScreen('scr-account'); if (online()) Net.ready().then(() => { if (state === 'account') buildAccount(); }); }
const ACC_ERR = { email: 'errEmail', taken: 'errTaken', weak: 'errWeak', wrong: 'errWrong', many: 'errMany', net: 'errNet' };
async function accGo(isNew) {
  if (accBusy || !online()) return; sfx('ui');
  const mail = $('acc-email').value.trim(), pass = $('acc-pass').value;
  if (!/^\S+@\S+\.\S+$/.test(mail)) return buildAccount(lang('errEmail')); if (pass.length < 6) return buildAccount(lang('errWeak'));
  accBusy = true; buildAccount(lang('accWait')); let r;
  try { r = isNew ? await Net.signUp(mail, pass) : await Net.logIn(mail, pass); } catch (e) { r = { ok: false, err: 'net' }; }
  accBusy = false; if (r.ok) { $('acc-pass').value = ''; $('acc-email').value = ''; for (const id of ['acc-email', 'acc-pass']) $(id).blur(); sfx('love', 2); }
  if (r.ok) { NickQ.lost = null; Net.clubNow(); }      // (the account has its own name)
  if (state === 'account') buildAccount(lang(r.ok ? (isNew && Net.fresh ? 'accFresh' : 'accHello') : ACC_ERR[r.err] || 'errNet')); refreshMenu();
}
async function accForgot() {   // a link to choose a new password goes to the e-mail he wrote above
  if (accBusy || !online()) return; sfx('ui'); const mail = $('acc-email').value.trim(); if (!mail) { buildAccount(lang('forgotFirst')); $('acc-email').focus(); return; }
  accBusy = true; buildAccount(lang('accWait')); let r; try { r = await Net.forgot(mail); } catch (e) { r = { ok: false, err: 'net' }; }
  accBusy = false; if (state === 'account') buildAccount(r.ok ? lang('forgotSent', { m: 'noreply@' + FIREBASE_CONFIG.authDomain }) : lang(ACC_ERR[r.err] || 'errNet'));
}
function accAsk(on) { if (accBusy || !online()) return; sfx('ui'); accSure = on; buildAccount(''); }
async function accOut() {   // first everything goes to the account, then the knight leaves this device
  if (accBusy || !online()) return; sfx('ui'); accBusy = true; buildAccount(lang('accWait')); let r; try { r = await Net.logOut(() => state === 'account'); } catch (e) { r = { ok: false }; }
  accBusy = accSure = false; if (state === 'account') buildAccount(lang(r.ok ? 'accBye' : 'accNotYet')); refreshMenu();
}
