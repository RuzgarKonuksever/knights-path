/* ui/texts.js: every word of the menus in English and Turkish */

/* =====================================================================
   SCREENS — menus (title, main menu, world map, shop, armory, trophies,
   settings, pause, results) in two languages, story, cloud
   transition, resize, main loop and start-up
   ===================================================================== */

/* ---------- TEXT: every menu word in English and Türkçe. Change any text you like.
   {n}, {max}, {item} ... are filled in by the game. In-game speech is MESSAGES / MESSAGES_TR in core/messages.js ---------- */
const TEXT = {
  en: {
    start: 'Start', tagline: 'Ten lands. Ten foes. One brave knight.', rotate: 'Turn your phone sideways to play',
    menu: 'Main menu', play: 'Play', armory: 'Inventory', shop: 'Shop', trophies: 'Trophies', story: 'Story', settings: 'Settings', back: 'Back', coins: 'Coins',
    endless: 'Endless', daily: 'Daily', versus: '1v1', arena: 'Arena', account: 'Account', arenaLocked: 'The arena opens when you beat land 3.',
    accNote: 'Same knight on your phone and PC? Make an account', nickAsk: 'Your nickname', nickHint: 'Up to 14 letters. You can change it later.', nickTaken: '"{n}" belongs to another player. Write a different name.', nickNo: '"{n}" cannot be used as a name. Write a different one.', ok: 'OK', change: 'Change',
    accGuest: 'With an account your coins, gear and lands are the same on your phone and PC.', email: 'E-mail', pass: 'Password', passHint: '6 letters or more',
    signUp: 'New account', logIn: 'Log in', logOut: 'Log out', accIn: 'Your account', accSaved: 'Your knight is saved here. Log in with the same e-mail on your other device.', accWait: 'One moment...', accHello: 'Done! Your knight is saved to your account.', accFresh: 'Done! Your new account starts fresh.', accCopy: 'This knight belongs to an account. Log in to go on with it. A new account starts fresh.',
    accSure: 'Log out? Your knight stays safe in your account and comes back when you log in. This device starts fresh.', accBye: 'Logged out. Your knight is safe in your account.', accNotYet: 'You are still logged in: your last progress could not be saved to your account. Check your connection and try again.', gift: 'A present for you: {n} coins!', giftItem: 'A present for you: {item}!', giftBack: '{n} coins were taken back.', forgot: 'Forgot password?', forgotFirst: 'Write your e-mail above first.', forgotSent: 'If this e-mail has an account, a link is on its way. It comes from {m}. Look in the spam folder too.',
    errEmail: 'This e-mail does not look right.', errTaken: 'This e-mail already has an account. Press Log in.', errWeak: 'The password needs 6 letters or more.', errWrong: 'Wrong e-mail or password.', errMany: 'Too many tries. Wait a little.', errNet: 'No connection right now. Try again later.',
    nextLand: 'Land {n}: {name}', chooseQuest: 'Choose your quest', begin: 'Begin', mapLabel: 'Map of the lands.', locked: 'locked', stars: '{n} stars',
    tabPotion: 'Potions', tabSword: 'Swords', tabBow: 'Bows', tabArmor: 'Armor', tabCape: 'Capes', tabKitty: 'Kitty',
    slotSword: 'Sword', slotBow: 'Bow', slotArmor: 'Armor', strength: 'Strength +{n}%', power: 'Power +{n}%', slotCape: 'Cape', slotKitty: 'Kitty',
    potionName: 'Healing Potion', potionSub: 'Heals 2 hearts. Carrying {n}/{max}', bagFull: 'Bag full', buy: 'Buy', owned: 'Owned',
    bagNote: 'My bag holds only {max} potions.', poorPotion: 'Not enough coins yet. {need} more, please.', poorItem: 'Not enough coins for {item} yet. {need} more, please.',
    boughtPotion: 'A healing potion! Drink it in battle.', bought: 'Bought {item}!', toArmory: 'To the inventory',
    armoryView: 'Your knight and Kitty in their current look', potionCount: 'Potions {n}/{max}', equip: 'Equip', equipped: 'Equipped', equippedNote: '{item} equipped.',
   
    trophCount: '{n} of {total} earned', earned: 'Earned!', trophyEarned: 'Trophy earned',
    sound: 'Sound', controls: 'Controls', keys: 'Keys', language: 'Language', music: 'Music', sfxVol: 'Sound effects', vibration: 'Vibration', on: 'On', off: 'Off',
    joySize: 'Joystick size', btnSize: 'Button size', ctrlAlpha: 'Controls opacity', leftHanded: 'Left-handed', reset: 'Reset',
    paused: 'Paused', resume: 'Resume', restart: 'Restart', quitMenu: 'Quit to menu',
    victory: 'Victory!', levelDone: 'Level Complete!', defeated: 'Defeated', goalWon: 'Won the battle', goalHp: 'Half health left', goalPar: 'Under {s}s', secs: '{s}s',
    nextLevel: 'Next level', playAgain: 'Play again', tryAgain: 'Try again', contBoss: 'Continue from the Boss', contWave: 'Continue from Wave {w}', restartLevel: 'Restart level', mapBtn: 'Map',
    bestCombo: 'Best combo x{n}', record: '(record x{n})', newRecord: '(new record)',
    hudSword: 'Sword', hudBow: 'Bow', wave: 'Wave {w}/{n}',
    fxTip: 'This weapon has a special effect! Press its button, then hit your enemy. You can do it {n} times in a fight.', fxTipKeys: 'This weapon has a special effect! Press {key}, then hit your enemy. You can do it {n} times in a fight.',
    fxTipShade: 'This sword makes you invisible! Press its button. Your next hit does extra damage. You can do it {n} times in a fight.', fxTipShadeKeys: 'This sword makes you invisible! Press {key}. Your next hit does extra damage. You can do it {n} times in a fight.',
    k_left: 'Walk left', k_right: 'Walk right', k_jump: 'Jump', k_block: 'Shield', k_hit: 'Attack, bow', k_swap: 'Sword / bow', k_roll: 'Roll', k_potion: 'Potion', k_power: 'Weapon effect', k_pause: 'Pause',
    keysHow: 'Click a key, then press the new one.', keysPress: 'Press a key or a mouse button. Esc: cancel', keysArrows: 'The arrow keys always work too.',
    mouseL: 'Left click', mouseR: 'Right click', mouseM: 'Middle click', mouseX: 'Mouse {n}', keySpace: 'Space', keyShift: 'Shift', keyShiftR: 'Right Shift'
  },
  tr: {
    start: 'Başla', tagline: 'On diyar. On düşman. Tek bir cesur şövalye.', rotate: 'Oynamak için telefonunu yan çevir',
    menu: 'Ana menü', play: 'Oyna', armory: 'Envanter', shop: 'Dükkan', trophies: 'Kupalar', story: 'Hikaye', settings: 'Ayarlar', back: 'Geri', coins: 'Altın',
    endless: 'Sonsuz', daily: 'Günlük', versus: '1v1', arena: 'Arena', account: 'Hesap', arenaLocked: 'Arena, 3. diyarı geçince açılır.',
    accNote: 'Telefonda ve bilgisayarda aynı şövalye mi? Hesap aç', nickAsk: 'Takma adın', nickHint: 'En fazla 14 harf. Sonra değiştirebilirsin.', nickTaken: '"{n}" adı başka bir oyuncunun. Başka bir isim yaz.', nickNo: '"{n}" adı alınamaz. Başka bir isim yaz.', ok: 'Tamam', change: 'Değiştir',
    accGuest: 'Hesap açarsan altınların, eşyaların ve diyarların telefonda ve bilgisayarda aynı olur.', email: 'E-posta', pass: 'Şifre', passHint: 'En az 6 harf',
    signUp: 'Yeni hesap', logIn: 'Giriş yap', logOut: 'Çıkış yap', accIn: 'Hesabın', accSaved: 'Şövalyen burada kayıtlı. Diğer cihazında aynı e-postayla giriş yap.', accWait: 'Bir saniye...', accHello: 'Tamam! Şövalyen hesabına kaydedildi.', accFresh: 'Tamam! Yeni hesabın sıfırdan başlıyor.', accCopy: 'Bu şövalye bir hesaba ait. Onunla devam etmek için giriş yap. Yeni hesap sıfırdan başlar.',
    accSure: 'Çıkış yapılsın mı? Şövalyen hesabında güvende kalır, giriş yapınca geri gelir. Bu cihaz sıfırdan başlar.', accBye: 'Çıkış yapıldı. Şövalyen hesabında güvende.', accNotYet: 'Hâlâ giriş yapmış durumdasın: son ilerlemen hesabına kaydedilemedi. Bağlantını kontrol edip tekrar dene.', gift: 'Sana bir hediye: {n} altın!', giftItem: 'Sana bir hediye: {item}!', giftBack: '{n} altın geri alındı.', forgot: 'Şifreni mi unuttun?', forgotFirst: 'Önce yukarıya e-postanı yaz.', forgotSent: 'Bu e-postanın hesabı varsa bir bağlantı yola çıktı. {m} adresinden gelir. Spam klasörüne de bak.',
    errEmail: 'Bu e-posta doğru görünmüyor.', errTaken: 'Bu e-postanın zaten hesabı var. Giriş yap\'a bas.', errWeak: 'Şifre en az 6 harf olmalı.', errWrong: 'E-posta ya da şifre yanlış.', errMany: 'Çok fazla denedin. Biraz bekle.', errNet: 'Şu an bağlantı yok. Sonra tekrar dene.',
    nextLand: '{n}. diyar: {name}', chooseQuest: 'Görevini seç', begin: 'Başla', mapLabel: 'Diyarların haritası.', locked: 'kilitli', stars: '{n} yıldız',
    tabPotion: 'İksirler', tabSword: 'Kılıçlar', tabBow: 'Yaylar', tabArmor: 'Zırhlar', tabCape: 'Pelerinler', tabKitty: 'Kitty',
    slotSword: 'Kılıç', slotBow: 'Yay', slotArmor: 'Zırh', strength: 'Dayanıklılık +%{n}', power: 'Güç +%{n}', slotCape: 'Pelerin', slotKitty: 'Kitty',
    potionName: 'Şifa İksiri', potionSub: '2 kalp iyileştirir. Çantada {n}/{max}', bagFull: 'Çanta dolu', buy: 'Al', owned: 'Sende var',
    bagNote: 'Çantama sadece {max} iksir sığar.', poorPotion: 'Altının yetmiyor. {need} altın daha lazım.', poorItem: '{item} için altının yetmiyor. {need} altın daha lazım.',
    boughtPotion: 'Bir şifa iksiri! Savaşta iç.', bought: '{item} artık senin!', toArmory: 'Envantere git',
    armoryView: 'Şövalyen ve Kitty şimdiki görünüşleriyle', potionCount: 'İksir {n}/{max}', equip: 'Tak', equipped: 'Takılı', equippedNote: '{item} takıldı.',
   
    trophCount: 'Kazanılan: {n}/{total}', earned: 'Kazanıldı!', trophyEarned: 'Kupa kazandın',
    sound: 'Ses', controls: 'Kontroller', keys: 'Tuşlar', language: 'Dil', music: 'Müzik', sfxVol: 'Ses efektleri', vibration: 'Titreşim', on: 'Açık', off: 'Kapalı',
    joySize: 'Joystick boyutu', btnSize: 'Düğme boyutu', ctrlAlpha: 'Kontrol görünürlüğü', leftHanded: 'Solak modu', reset: 'Sıfırla',
    paused: 'Oyun durdu', resume: 'Devam et', restart: 'Baştan başla', quitMenu: 'Menüye dön',
    victory: 'Zafer!', levelDone: 'Bölüm Tamam!', defeated: 'Yenildin', goalWon: 'Savaşı kazandın', goalHp: 'Canın yarısı kaldı', goalPar: '{s} saniyenin altında', secs: '{s} sn',
    nextLevel: 'Sonraki bölüm', playAgain: 'Yeniden oyna', tryAgain: 'Tekrar dene', contBoss: 'Büyük düşmandan devam et', contWave: '{w}. dalgadan devam et', restartLevel: 'Bölüme baştan başla', mapBtn: 'Harita',
    bestCombo: 'En iyi kombo x{n}', record: '(rekor x{n})', newRecord: '(yeni rekor)',
    hudSword: 'Kılıç', hudBow: 'Yay', wave: 'Dalga {w}/{n}',
    fxTip: 'Bu silahın özel bir efekti var! Düğmesine bas, sonra düşmana vur. Bir dövüşte {n} kez yapabilirsin.', fxTipKeys: 'Bu silahın özel bir efekti var! {key} tuşuna bas, sonra düşmana vur. Bir dövüşte {n} kez yapabilirsin.',
    fxTipShade: 'Bu kılıç seni görünmez yapar! Düğmesine bas. Sonraki vuruşun daha güçlü olur. Bir dövüşte {n} kez yapabilirsin.', fxTipShadeKeys: 'Bu kılıç seni görünmez yapar! {key} tuşuna bas. Sonraki vuruşun daha güçlü olur. Bir dövüşte {n} kez yapabilirsin.',
    k_left: 'Sola yürü', k_right: 'Sağa yürü', k_jump: 'Zıpla', k_block: 'Kalkan', k_hit: 'Vur, yay', k_swap: 'Kılıç / yay', k_roll: 'Yuvarlan', k_potion: 'İksir', k_power: 'Silah efekti', k_pause: 'Durdur',
    keysHow: 'Bir tuşa tıkla, sonra yenisine bas.', keysPress: 'Bir tuşa ya da fare düğmesine bas. Esc: vazgeç', keysArrows: 'Ok tuşları her zaman çalışır.',
    mouseL: 'Sol tık', mouseR: 'Sağ tık', mouseM: 'Orta tık', mouseX: 'Fare {n}', keySpace: 'Boşluk', keyShift: 'Shift', keyShiftR: 'Sağ Shift'
  }
};
