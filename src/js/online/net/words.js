/* online/net/words.js: everything that talks to Firebase: what is in this folder, and the words for errors */

/* =====================================================================
   ONLINE — everything that talks to Firebase: guest and e-mail login,
   the save in the cloud, the arena's people and chat, invitations, the
   line between two fighters (straight from phone to phone, or through
   the database when that is not possible) and the leaderboard. The
   bad-word filter is here too. Nothing loads before it is needed, and
   without a connection the game simply goes on offline.
   ===================================================================== */

/* what went wrong, in short words: lang('err_' + r.err) after a login or a room code, lang('err_' + r.why, { n }) after an invitation */
const TEXT_NET = {
  en: {
    err_email: 'This e-mail does not look right.', err_taken: 'This e-mail already has an account.', err_weak: 'The password needs 6 letters or more.',
    err_wrong: 'Wrong e-mail or password.', err_many: 'Too many tries. Wait a little.', err_net: 'No connection. Try again later.',
    err_nocode: 'No room with this code.', err_full: 'This room is full.', err_away: 'Your friend is not in the game right now. Try again.', err_no: '{n} said no.', err_gone: '{n} left.', err_late: 'No answer from {n}.'
  },
  tr: {
    err_email: 'Bu e-posta doğru görünmüyor.', err_taken: 'Bu e-postanın zaten hesabı var.', err_weak: 'Şifre en az 6 harf olmalı.',
    err_wrong: 'E-posta ya da şifre yanlış.', err_many: 'Çok fazla denedin. Biraz bekle.', err_net: 'Bağlantı yok. Sonra tekrar dene.',
    err_nocode: 'Bu kodla oda yok.', err_full: 'Bu oda dolu.', err_away: 'Arkadaşın şu an oyunda değil. Tekrar dene.', err_no: '{n} istemedi.', err_gone: '{n} gitti.', err_late: '{n} cevap vermedi.'
  }
};
