# Knight's Path

A medieval pixel-art game for phones and PC. You are a knight with a sword, a bow and an orange cat called Kitty, and ten lands are waiting for you.

**[Play it here](https://ruzgarkonuksever.github.io/knights-path/)** (free, nothing to install; turn your phone sideways)

![A knight cuts down a wolf in Harvest Village at sunset](docs/images/fight.png)

## What is in it

- **Ten lands**, from the Misty Woods to the Shadow Castle. Each one has waves of foes and a boss with tricks of its own.
- **Endless**: how many waves can you survive? **Daily**: one special fight a day, the same for everyone.
- **1v1** against a friend. One makes a code of four letters, the other types it in, at the same table or on the other side of the world.
- **The arena**: a castle square full of other players. Walk about, chat, ask somebody for a fight, watch the fights of others from the seats of the colosseum (walk into the castle gate to see which ones are going on), do the tasks of the day, climb the leaderboard.
  Every three hours the golden plate on the statue has a few coins for you.
- **Trading and gifts** at two sign posts on the square: swap things with other players, and pick up three free chests every day, to open in the shop.
- **Friends**: find a player by name, see who is online or when they were last here, and write to them, also when they are away.
- **Kitty Fight**: two players let their cats fight in a little garden. Nobody plays, the better dressed cat wins.
- **The week's prize**: whoever beats the most players in a week gets 20 chests.
- **VIP** and an **ADMIN** page for the owner: presents, news, double coins, a sale, and golden rain over the arena.
- **Shop, chest and inventory** with swords, bows, armor and capes. Some of them burn, shock, freeze or make you invisible. Torn banners carry your name in the menu.
- A story without words, in two little films.
- English and Turkish.

There is not a single picture or sound file in the game: every picture is painted by code, and every sound and song is made live in the browser.

![Two knights fight in the colosseum while others watch](docs/images/duel.png)

## Controls

| | Phone | PC (all keys can be changed in the settings) |
|---|---|---|
| Walk | stick | A and D, or the arrows |
| Jump | stick up | W or Space |
| Shield | stick down | S |
| Roll | flick the stick to the side | Shift or L |
| Hit | sword button | left mouse button or J |
| Bow | drag the button to aim, let go to shoot | hold, point with the mouse, let go |
| Sword or bow | round button beside it | right mouse button or Q |
| Special effect of a weapon | its own button | F or R |
| Healing potion | bottle | E or H |
| Pause | top right | P or Escape |

Hold the hit button for a combo of three cuts. Hit while you run and you stab, hit in the air and you punch the ground.

## Build it

There is nothing to install: the game is plain JavaScript, and the build is one small script for Bash and Perl. On Windows both come with [Git for Windows](https://gitforwindows.org).

```
bash build.sh
```

makes the website in `dist/` out of the files in `src/`: `index.html`, `css/style.css` and `js/game.js`. It also makes `dist/offline/knights-path.html`, the whole game in one file. Open that one to play without a server. (Everything online, so the arena, 1v1 and accounts, only works on the website itself: the key for the database accepts no other address.)

## Folders

```
src/
  index.html      the frame of the page
  pages/          one file for each screen: title, menu, map, shop, arena, settings ...
  styles/         one style file for each area
  js/
    core/         the data of the game (lands, weapons, items, texts), the save, small helpers
    audio/        instruments, songs and sounds
    art/          everything that is painted: lands, people, animals, bosses, the arena, effects
    game/         a fight: the knight, foes, bosses, hits, waves, Endless and Daily
    story/        the two films
    online/       accounts, arena, 1v1, watching, chat, leaderboard
    ui/           keys and fingers, menus, map, shop, inventory, settings
    main/         the main loop and the start
firebase/         the rules of the online database
docs/             how the code works, what is stored online, how to test
tests/            test pages and scripts
build.sh          src/ -> dist/
publish.sh        puts a new version online
```

The files in `pages/`, `styles/` and `js/` are joined in the order of the `order.txt` in each of these folders. A new file has to be added there; the build tells you if you forget it.

![The castle square of the arena](docs/images/arena.png)

## Publish it

```
bash publish.sh "what changed"
```

builds the game, checks that it starts, saves the project to the branch `main` and puts the finished website on the branch `gh-pages`, which is what GitHub Pages shows. `bash publish.sh --check` does everything except publishing.

## Read more

- [How the code works](docs/ARCHITECTURE.md): the files, the main loop, how to add a word, an item, a boss or a page
- [Online](docs/ONLINE.md): what is stored where, the rules of the database, how two players find each other
- [Testing](docs/TESTING.md): the test pages, the test browser, what to check before a new version goes online
