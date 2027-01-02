/* online/arena/basics.js: the arena: its words, its numbers, and who is there (AR) */

/* =====================================================================
   ARENA — the castle square where the players meet: walk about, write,
   ask somebody for a 1v1, watch a fight, the tasks of the day, the leaderboard and your
   career. art/arena/ paints the place, Net (online/net/) brings the
   other people; when nobody is there, computer knights stroll about.
   ===================================================================== */
const TEXT_ARENA = {
  en: {
    arChat: 'Chat', arTasks: 'Tasks', arTop: 'Leaderboard', arCareer: 'Your career', arHere: '{n} here', arBot: 'Computer', arYou: 'you',
    arFight: 'Fight', arClose: 'Close', arCancel: 'Cancel', arYes: 'Accept', arNo: 'No', arSend: 'Send', arSay: 'Write something...',
    arBeaten: 'Players beaten: {n}', arIsBusy: 'In a fight right now', arLvl1: 'Easy', arLvl2: 'Medium', arLvl3: 'Hard',
    arWait: 'Waiting for {n}...', arSaidNo: '{n} said no.', arLate: '{n} did not answer.', arGone: '{n} left.', arFail: 'That did not work. Try again.', arBack: '{n} changed their mind.', arCall: 'wants to fight you!', arSoon: 'One moment...',
    arWatch: 'Watch', arWatching: 'Watching a fight', arTrade: 'Trade', arGift: 'Gift', arTrades: 'Trading right now', arWOver: 'The fight is just over.', arWNo: 'You can\'t watch this fight.', arNoFight: 'No fights right now.',
    arQuiet: 'Nobody has written anything yet.', arAlone: 'Nobody else is here right now.', arNoNet: 'No connection right now. You can still fight the computer knights.',
    arWeek: '{n} players beaten this week', arWeek1: '1 player beaten this week', arLast: '{n} players beaten last week', arLast1: '1 player beaten last week',
    arNew: 'New tasks in {h} h {m} min.', arTake: 'Take', arTaken: 'Taken',
    arT_foes: 'Beat {n} enemies', arT_arrows: 'Hit {n} arrows', arT_moves: 'Hit with {n} special sword moves', arT_chat: 'Write something in the arena', arT_duels: 'Fight {n} duels', arT_duels1: 'Fight a duel',
    arT_waves: 'Survive {n} waves in Endless', arT_bosses: 'Beat {n} bosses', arT_bosses1: 'Beat a boss', arT_wins: 'Win {n} duels', arT_daily: 'Win the daily challenge',
    arKills: 'Kills', arMoney: 'Money', arSwords: 'Swords', arNobody: 'Nobody is on the list yet.', arTopOff: 'No connection right now. Try again later.',
    arC_kills: 'Players beaten', arC_wins: 'Duels won', arC_best: 'Best streak', arC_foes: 'Enemies', arC_boss: 'Bosses', arC_combo: 'Best combo'
  },
  tr: {
    arChat: 'Sohbet', arTasks: 'Görevler', arTop: 'Liderler', arCareer: 'Kariyerin', arHere: '{n} kişi', arBot: 'Bilgisayar', arYou: 'sen',
    arFight: 'Dövüş', arClose: 'Kapat', arCancel: 'Vazgeç', arYes: 'Kabul', arNo: 'Hayır', arSend: 'Gönder', arSay: 'Bir şey yaz...',
    arBeaten: 'Yendiği oyuncu: {n}', arIsBusy: 'Şu an dövüşüyor', arLvl1: 'Kolay', arLvl2: 'Orta', arLvl3: 'Zor',
    arWait: '{n} bekleniyor...', arSaidNo: '{n} hayır dedi.', arLate: '{n} cevap vermedi.', arGone: '{n} gitti.', arFail: 'Olmadı. Bir daha dene.', arBack: '{n} vazgeçti.', arCall: 'seninle dövüşmek istiyor!', arSoon: 'Bir saniye...',
    arWatch: 'İzle', arWatching: 'Bir dövüşü izliyor', arTrade: 'Takas', arGift: 'Hediye', arTrades: 'Şu an takas yapıyor', arWOver: 'Dövüş az önce bitti.', arWNo: 'Bu dövüş izlenemiyor.', arNoFight: 'Şu an dövüş yok.',
    arQuiet: 'Henüz kimse bir şey yazmadı.', arAlone: 'Şu an burada başka kimse yok.', arNoNet: 'Şu an bağlantı yok. Bilgisayar şövalyeleriyle yine de dövüşebilirsin.',
    arWeek: 'Bu hafta {n} oyuncu yendi', arWeek1: 'Bu hafta 1 oyuncu yendi', arLast: 'Geçen hafta {n} oyuncu yendi', arLast1: 'Geçen hafta 1 oyuncu yendi',
    arNew: 'Yeni görevler {h} sa {m} dk sonra.', arTake: 'Al', arTaken: 'Alındı',
    arT_foes: '{n} düşman yen', arT_arrows: '{n} kez okla vur', arT_moves: '{n} kez özel kılıç hareketiyle vur', arT_chat: 'Arenada bir şey yaz', arT_duels: '{n} düello yap', arT_duels1: 'Bir düello yap',
    arT_waves: 'Sonsuz\'da {n} dalga dayan', arT_bosses: '{n} büyük düşman yen', arT_bosses1: 'Bir büyük düşman yen', arT_wins: '{n} düello kazan', arT_daily: 'Günlük görevi kazan',
    arKills: 'Öldürme', arMoney: 'Para', arSwords: 'Kılıçlar', arNobody: 'Listede henüz kimse yok.', arTopOff: 'Şu an bağlantı yok. Sonra tekrar dene.',
    arC_kills: 'Yenilen oyuncu', arC_wins: 'Düello zaferi', arC_best: 'En iyi seri', arC_foes: 'Düşman', arC_boss: 'Büyük düşman', arC_combo: 'En iyi kombo'
  }
};

const AR_SPEED = 120, AR_UP = 0.82, AR_REACH = 64, AR_TAU = Math.PI * 2, AR_CALL = 25;   // units a second, slower up and down, how near you must be to ask, how long an invitation waits (s)
/* the computer knights: only here while no real player is (bot: how strong, 1-3) */
const AR_BOTS = [{ n: 'Rowan', bot: 1, l: 'steel,forest,iron,b1,none' }, { n: 'Edda', bot: 2, l: 'amethyst,earth,gold,b2,none' }, { n: 'Baldric', bot: 3, l: 'black,royal,blue,b3,none' }, { n: 'Osric', bot: 2, l: 'steel,midnight,gold,b2,none' }];
const AR = { me: null, men: new Map(), bots: [], doves: [], flock: null, room: null, net: 'off', seat: 0, sent: null, cam: { x: 0, y: 0 }, t: 0, near: null, card: null, ask: null, call: null, page: '', chat: false, lines: [],
  duel: false, eye: false, trade: false, door: null, knock: null, gate: false, back: null, vs: 0, lit: -9, inside: null, best: null, king: null, bestT: 0, tops: {}, topId: 0, tab: 'w', words: '', bound: false, old: 0, eat: 0, shows: [], prints: [], pops: [], kf: null };      // shows: members coming in, prints: golden footprints, pops: coins picked up, kf: the cats' fight
const arMan = (o) => Object.assign({ uid: '', n: '', l: '', k: 0, b: false, eye: false, deal: false, x: 500, y: 240, dx: 0, dy: 0, f: 1, view: 3, vt: 0, ph: 0, sp: 0, go: false, a: 1, out: false, age: 0, seed: Math.random() * 9, say: null, tag: null }, o);
const arEl = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const arName = () => (online() && Net.uid ? Net.nick() : save.nick || cleanName(''));      // the name the others see
const arNum = (n) => Math.max(0, Math.floor(+n || 0)).toLocaleString(save.lang === 'tr' ? 'tr-TR' : 'en-US');

/* the two sign posts (ArenaArt.doors: the spot in front of each) and the statue: the sign itself for a tap, the word and the picture on the round button, and what happens there. off: nothing there right now,
   last: every knight near you comes first */
const AR_DOOR = 42, AR_HOUSES = [
  { id: 'trade', x0: 294, y0: 146, x1: 346, y1: 250, word: 'arTrade', icon: 'trade', open: () => openTrade() },
  { id: 'gift', x0: 654, y0: 146, x1: 706, y1: 250, word: 'arGift', icon: 'gift', open: () => openGifts(), off: () => typeof openGifts !== 'function' },
  { id: 'statue', x0: 476, y0: 302, x1: 524, y1: 358, word: 'giftClaim', icon: 'coin', open: () => plateTake(), off: () => !plateReady(), last: true }
];
const arHouse = (q) => !q.off || !q.off();
/* how far it is to there; more than AR_DOOR is too far. The statue counts from every side, one step around its foot */
function arFar(q, p) { if (q.id === 'statue') return Math.hypot(p.x - ArenaArt.SX, (p.y - ArenaArt.SY) * 1.7) / 2; const [x, y] = ArenaArt.doors[q.id]; return Math.hypot(x - p.x, (y - p.y) * 1.3); }
