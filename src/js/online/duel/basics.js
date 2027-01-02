/* online/duel/basics.js: the 1v1: who decides what, its words and numbers */

/* =====================================================================
   DUEL — 1v1: two people, each on their own screen (online/net/ makes the
   line between them) or, from the arena, one against a computer knight;
   and the page with the codes. People in the arena can watch a fight
   (online/duel/watch.js).
   Who decides what: everybody runs their own knight and tells the other
   side how he stands and moves. The one who strikes sees the hit on their
   own screen and reports it, the one who is hit decides what it does
   (shield, roll, armor), loses the health and answers
   ===================================================================== */
const TEXT_DUEL = {
  en: {
    dlFriend: 'Play with a friend', dlMake: 'Make a code', dlYours: 'Your code', dlWait: 'Waiting for your friend', dlCopy: 'Copy', dlShare: 'Share', dlCopied: 'Copied!', dlEnter: 'Enter a code', dlFight: 'Fight', dlMeet: 'Connecting...', dlInvite: 'Fight me in Knight\'s Path! Press 1v1 and enter this code: {c}',
    dlShort: 'A code has 4 letters.', dlOwn: 'This is your own code.', dlNoCode: 'Nobody is waiting with this code.', dlFull: 'Somebody already joined.', dlNoLine: 'The connection did not work. Try again.', dlAway: 'Your friend is not in the game right now. Try again.', dlBack: 'Waiting until your friend is back in the game...',
    dlYield: 'Give up?', dlYes: 'Yes', dlNo: 'No',
    dlWin: 'You won!', dlLose: 'You lost', dlDraw: 'Draw', dlCut: 'Connection lost', dlGone: '{n} left', dlVoid: 'This fight does not count.',
    dlTWin: 'You beat {n}.', dlTLose: '{n} beat you.', dlTDraw: 'You both fell at the same moment.', dlTQuit: '{n} gave up.', dlTLeft: '{n} left the fight.', dlTGave: 'You gave up.', dlTAway: 'You were away too long.',
    dlWon: '{n} won!', dlEnded: 'The fight is over'
  },
  tr: {
    dlFriend: 'Arkadaşınla oyna', dlMake: 'Kod oluştur', dlYours: 'Kodun', dlWait: 'Arkadaşın bekleniyor', dlCopy: 'Kopyala', dlShare: 'Paylaş', dlCopied: 'Kopyalandı!', dlEnter: 'Kod gir', dlFight: 'Dövüş', dlMeet: 'Bağlanılıyor...', dlInvite: 'Knight\'s Path\'te benimle dövüş! 1v1\'e bas ve bu kodu gir: {c}',
    dlShort: 'Kod 4 harfli olmalı.', dlOwn: 'Bu senin kendi kodun.', dlNoCode: 'Bu kodla bekleyen kimse yok.', dlFull: 'Bu dövüşe biri girmiş bile.', dlNoLine: 'Bağlantı kurulamadı. Tekrar dene.', dlAway: 'Arkadaşın şu an oyunda değil. Tekrar dene.', dlBack: 'Arkadaşının oyuna dönmesi bekleniyor...',
    dlYield: 'Pes mi?', dlYes: 'Evet', dlNo: 'Hayır',
    dlWin: 'Kazandın!', dlLose: 'Kaybettin', dlDraw: 'Berabere', dlCut: 'Bağlantı koptu', dlGone: '{n} gitti', dlVoid: 'Bu dövüş sayılmadı.',
    dlTWin: '{n} yenildi.', dlTLose: '{n} seni yendi.', dlTDraw: 'İkiniz de aynı anda düştünüz.', dlTQuit: '{n} pes etti.', dlTLeft: '{n} dövüşü bıraktı.', dlTGave: 'Pes ettin.', dlTAway: 'Çok uzun süre yoktun.',
    dlWon: '{n} kazandı!', dlEnded: 'Dövüş bitti'
  }
};

const DL_LANDS = ['forest', 'village', 'keep', 'burning'];   // only for a rival with an older version: every 1v1 takes place in the stone arena (art/colosseum/). No slippery ice, no darkness
const DL_GAP = 130, DL_CATS = 3.6, DL_EARLY = 6, DL_QUIET = 8;   // start: half the distance between the two; length of the argument; a fight shorter than this does not count; silence that ends it (s)
/* whoever is hit is NOT protected afterwards: every cut that touches counts. That nobody can strike for ever is the work of the combo (COMBO_REST in
   game/hero-sword.js). DL_TOUCH is only there so that one cut does not count twice; DL_HURT: for so long he cannot do anything, then he can already raise his shield before the next cut comes */
const DL_TOUCH = 0.04, DL_HURT = 0.15, dlIced = (k) => !!k.pw && k.pw.id === 'ice';
const DL = { bound: false, host: null, join: null, now: null };
/* how hard things hit in a duel: cut and shot set the length of a fight, edge and pull how much a better sword or bow is worth */
const DL_POW = { cut: 1.1, edge: 0.5, shot: 0.27, pull: 0.6 }, dlBlade = (sw) => DL_POW.cut * Math.pow(sw.dmg, DL_POW.edge), dlString = (bw) => DL_POW.shot * Math.pow(bw.pow, DL_POW.pull);
const dlName = (n) => (typeof cleanName === 'function' ? cleanName(n) : String(n || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 14)) || 'Knight';
const dlNums = (m, n) => Array.isArray(m) && m.length >= n && m.every((v) => typeof v === 'number' && isFinite(v));
const dlClear = (fn) => { if (Trans.active && Trans.blocking) setTimeout(() => dlClear(fn), 120); else fn(); };   // when the clouds are gone
function dlSend(D, type, data) { if (D.link && !D.done) try { D.link.send(type, data); } catch (e) { /* the line is gone: its 'close' says so */ } }
