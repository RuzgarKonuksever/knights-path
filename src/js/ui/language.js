/* ui/language.js: names in Turkish, and lang(), which finds a word in the chosen language */
/* names from the game data (lands, bosses, items, trophies, words that pop up in battle) in Türkçe; a name missing here stays English */
const NAMES_TR = {
  'Misty Woods': 'Sisli Orman', 'Harvest Village': 'Hasat Köyü', 'Stone Keep': 'Taş Kale', 'Frozen Pass': 'Donmuş Geçit', 'Ice Caves': 'Buz Mağaraları',
  'Haunted Crypt': 'Perili Mahzen', 'Misty Swamp': 'Sisli Bataklık', 'Burning Forest': 'Yanan Orman', 'Volcano Forge': 'Volkan Ocağı', 'Shadow Castle': 'Gölge Kalesi',
  'Grumbold the Ogre': 'Dev Grumbold', 'The Dark Knight': 'Kara Şövalye', 'The Iron Golem': 'Demir Golem', 'The Ice Troll': 'Buz Trolü', 'The Giant Ice Spider': 'Dev Buz Örümceği',
  'The Necromancer': 'Ölü Çağıran', 'The Swamp Witch': 'Bataklık Cadısı', 'The Minotaur': 'Minotor', 'Ember the Dragon': 'Ejderha Köz', 'The Shadow King': 'Gölge Kral',
  'Boss': 'Büyük Düşman', 'Sir Knight': 'Şövalye',
  'Steel': 'Çelik', 'Blackened': 'Kararmış', 'Amethyst': 'Ametist', 'Gilded': 'Yaldızlı',
  'Crimson': 'Kızıl', 'Earth Brown': 'Toprak Kahve', 'Royal Purple': 'Kraliyet Moru', 'Rose Lilac': 'Gül Leylak', 'Forest Green': 'Orman Yeşili', 'Midnight Black': 'Gece Siyahı', 'Snow White': 'Kar Beyazı',
  'Just Kitty': 'Sade Kitty', 'Bell Collar': 'Zilli Tasma', 'Ribbon Bow': 'Kurdele', 'Knitted Scarf': 'Örgü Atkı', 'Tiny Crown': 'Minik Taç',
  'Bow 1': 'Yay 1', 'Bow 2': 'Yay 2', 'Bow 3': 'Yay 3', 'Bow 4': 'Yay 4',
  'Iron': 'Demir Kılıç', 'Gold': 'Altın Kılıç', 'Glowing Blue': 'Parlayan Mavi', 'Diamond': 'Elmas Kılıç',
  'Fire': 'Ateş', 'Storm': 'Fırtına', 'Shadow': 'Gölge', 'Frozen': 'Buz', 'Fire Bow': 'Ateş Yayı', 'Frozen Bow': 'Buz Yayı', 'Dragon': 'Ejderha',
  'Flame': 'Alev', 'Night Sky': 'Gece Göğü', 'Golden': 'Altın', 'Knight Helmet': 'Şövalye Miğferi', 'Tiny Cape': 'Minik Pelerin', 'Little Wings': 'Küçük Kanatlar',
  'Plain': 'Sade', 'Royal': 'Kraliyet', 'Night Sea': 'Gece Denizi', 'Strikes with golden light': 'Altın ışıkla vurur', 'Strikes out of the dark': 'Karanlıktan vurur',
  'Sets foes on fire': 'Düşmanı yakar', 'Shocks foes': 'Düşmanı çarpar', 'Makes you invisible': 'Seni görünmez yapar', 'Freezes foes': 'Düşmanı dondurur', 'Lightning': 'Yıldırım', 'Invisible': 'Görünmez', 'Ice': 'Buz',
  'Sturdy and true': 'Sağlam ve güvenilir', 'Stronger': 'Daha güçlü', 'Even stronger': 'Çok daha güçlü', 'The best blade': 'En iyi kılıç',
  'First Blood': 'İlk Zafer', 'Defeat your first foe.': 'İlk düşmanını yen.', 'Wolf Hunter': 'Kurt Avcısı', 'Defeat 30 wolves.': '30 kurt yen.',
  'Bandit Bane': 'Haydut Belası', 'Defeat 40 bandits or archers.': '40 haydut ya da okçu yen.', 'Ogre Slayer': 'Dev Avcısı', 'Defeat Grumbold the Ogre.': 'Dev Grumbold\'u yen.',
  'Knight vs Knight': 'Şövalyeye Karşı Şövalye', 'Defeat the Dark Knight.': 'Kara Şövalye\'yi yen.', 'Iron Breaker': 'Demir Kıran', 'Defeat the Iron Golem.': 'Demir Golem\'i yen.',
  'Dragon Slayer': 'Ejderha Avcısı', 'Defeat Ember the Dragon.': 'Ejderha Köz\'ü yen.', 'Shadow\'s End': 'Gölgenin Sonu', 'Defeat the Shadow King.': 'Gölge Kral\'ı yen.',
  'Untouchable': 'Dokunulmaz', 'Finish a level without losing a heart.': 'Bir bölümü hiç kalp kaybetmeden bitir.', 'Sharp Eye': 'Keskin Göz', 'Hit 25 arrows.': '25 kez okla vur.',
  'Shield Wall': 'Kalkan Duvarı', 'Block 40 attacks.': '40 saldırıyı kalkanla durdur.', 'No Potions Needed': 'İksire Gerek Yok',
  'Beat the dragon\'s land without drinking a potion.': 'Ejderhanın diyarını iksir içmeden geç.', 'Rich Traveler': 'Zengin Gezgin', 'Own 300 coins.': '300 altın biriktir.',
  'Kitty\'s Hero': 'Kitty\'nin Kahramanı', 'Finish the Northern Journey.': 'Kuzey Yolculuğu\'nu bitir.',
  'Sword': 'Kılıç', 'Bow': 'Yay', 'Parry!': 'Savuşturma!', 'Blocked!': 'Engellendi!', '+1 heart': '+1 kalp', '+5 arrows': '+5 ok', '+2 hearts': '+2 kalp'
};
/* the other parts of the game bring their own words */
for (const X of [TEXT_SHOP, TEXT_GIFT, TEXT_CLUB, typeof TEXT_MODES !== 'undefined' && TEXT_MODES, typeof TEXT_DUEL !== 'undefined' && TEXT_DUEL, typeof TEXT_TWO !== 'undefined' && TEXT_TWO, typeof TEXT_NET !== 'undefined' && TEXT_NET, typeof TEXT_ARENA !== 'undefined' && TEXT_ARENA, typeof TEXT_TRADE !== 'undefined' && TEXT_TRADE]) if (X) for (const l of ['en', 'tr']) for (const k in X[l]) if (!(k in TEXT[l])) TEXT[l][k] = X[l][k];
function lang(key, v) { const s = (TEXT[save.lang] || TEXT.en)[key]; return fmt(s != null ? s : TEXT.en[key] != null ? TEXT.en[key] : key, v); }
function langName(s) { return save.lang === 'tr' && NAMES_TR[s] != null ? NAMES_TR[s] : s; }
function upper(s) { return save.lang === 'tr' ? s.toLocaleUpperCase('tr') : s.toUpperCase(); }
