# How the code works

## The big picture

The game is one web page. Two canvases lie on it: `#game` for everything that is painted, and `#fx` above it for the clouds between two screens. Over them float the pages (menu, shop, settings ...), which are ordinary HTML in `src/pages`. There are no libraries and no framework. From the network come only the fonts, and the Firebase SDK once somebody goes online.

All script files are **joined into one function**: `(function () { "use strict"; ... })();`. So every file can use what is declared at the top of any other file, without imports, and no name of the game becomes a global one. The price is that a name may exist only once at the top level. `build.sh` watches over that.

## The build

`build.sh` reads the `order.txt` in `src/styles`, `src/js` and `src/pages`, joins the files in that order, and puts them into the frame `src/index.html`:

| made from | becomes |
|---|---|
| `src/styles/*` | `dist/css/style.css` |
| `src/js/*` | `dist/js/game.js` |
| `src/index.html` + `src/pages/*` | `dist/index.html` |
| all of it | `dist/offline/knights-path.html`, one file, for playing without a server and for the tests |

`index.html` asks for `css/style.css?v=...` and `js/game.js?v=...`; the letters behind `v=` are made from the content. A browser that still has an old file therefore never mixes it with a new one.

The build stops with a message when a file is missing, listed twice or not listed, when a file does not begin with its own name in a comment, or when `tests/check-script.pl` finds a name that is declared twice or a bracket that is never closed. When the browser reports a mistake in line 12345 of `game.js`, `bash tests/where.sh 12345` tells you the file and the line in `src/`.

### Why the order matters

- **Script**: while the page loads, the files run from top to bottom. What a file needs *at that moment* (a `const` in another `const`, for example) has to stand above it. *Inside* a function it may use everything, also from files below.
- Some large parts are **closures that run over several files**: the first file opens them, the last one closes them, and the ones in between see their private helpers. They have to stay in a row:
  `Snd` (`audio/`), `ArenaArt` (`art/arena/`), `Stands` (`art/colosseum/`), `Film` (`story/`, from `painting.js` to `player.js`) and `Net` (`online/net/`, from `basics.js` to `away.js`).
- **Styles**: of two rules with the same weight the later one wins. `shop.css` changes what `items.css` says, for example.
- **Pages**: what stands later lies on top.

## What is where in `src/js`

| Folder | What | The most important names |
|---|---|---|
| `core/` | the data of the game and the save | `LEVELS`, `SHOP`, `SWORDS`, `BOWS`, `MESSAGES`, `save`, `persist()`, `addCoins()`, `dayId()`, helpers like `clamp lerp rand pick rng` |
| `audio/` | every sound, made live with WebAudio | `Snd`; call sounds with `sfx('name', ...)`. The list of all sounds is at the top of `audio/basics.js` |
| `art/pixel/` | painting in whole pixels | `spr()` starts a figure, then `rect dot line poly oval disc`; `mkCanvas`, `mix`, `pixIcon`, the buffers `WB` |
| `art/lands/` | the ten lands | `THEMES`, `BUILD`, `buildTheme()`, `drawSceneBack()`, `drawSceneFront()` |
| `art/people/` | the knight and every human foe | `drawHuman()`, `drawKnight()`, `lookKit()`, `packLook()`, `PORTRAITS` |
| `art/beasts/`, `art/bosses/` | animals, foes, bosses | `drawWolf()`, `drawCat()`, `drawGolem()` ... |
| `art/effects/` | fire, lightning, shadow and ice on weapons, armor and people | names with `fx` and `plate` |
| `art/arena/`, `art/colosseum/` | the castle square and the place of the 1v1 | `ArenaArt`, `Stands`, `drawSitters()` |
| `game/` | a running fight | `G`, `newGame()`, `startLevel()`, `updateGame()`, `renderGame()`, `damageEnemy()`, `hurtHero()`; special effects begin with `pw` |
| `game/bosses/` | what the bosses do | `aiOgre()`, `aiGolem()` ... How to add one is described at the top of `game/waves.js` |
| `game/modes/` | Endless and the daily challenge | `startEndless()`, `startDaily()` |
| `story/` | the two films | `Film`, `startStory()`, `startEnding()` |
| `online/net/` | everything that talks to Firebase | `Net`, see [ONLINE.md](ONLINE.md) |
| `online/duel/` | the 1v1 | `startDuel()`, `openVersus()`; names begin with `dl`, watching with `dw` |
| `online/arena/` | the arena | `openArena()`, `updateArena()`, `renderArena()`; names begin with `ar` |
| `online/gifts.js` | the gift place: three free chests a day | `freeUsed()`, names with `gift` |
| `online/two/` | Endless for two | `startTwo()`; names begin with `two`, `G.two` is the friend and his line (see [Online](ONLINE.md)) |
| `online/trade/` | trading | names begin with `tr` |
| `ui/` | keys, fingers, menus, words | `Input`, `drawHUD()`, `TEXT`, `lang()`, `showScreen()` |
| `ui/shop/` | shop, chest, inventory | `openShop()`, `LOTS`, `openArmory()` |
| `main/` | the loop and the start | `frame()`, `drawFrame()`, `boot()` |

## Things you meet everywhere

- `state`: where the player is: `title menu levels shop armory trophies settings account mode story play paused result versus arena`. (`armory` is the inventory, `levels` the map.)
- `showScreen(id)` shows one page, `showScreen(null)` none: then only the canvas is to be seen.
- `save`: everything that is remembered on this device. After a change call `persist()`; it also tells the online part.
- `G`: the running fight, `null` when there is none. `T`: the clock in seconds.
- The drawing area is always `H` = 360 units high and `VW` wide (740 on a phone). A fight is seen through a camera that is `ZOOM` = 1.35 times closer. `safe.l` and `safe.r` keep the notch of a phone free.
- `sfx('name', ...)` plays a sound, and does nothing when it does not exist.
- `lang('key', { n: 3 })` finds a word in the chosen language.

## The main loop (`main/loop.js`)

`frame()` runs for every picture: it moves the game (`updateGame` in a fight, `updateArena` in the arena) and then calls `drawFrame()`, which paints what belongs to `state`: a film, the arena, the fight with its hearts and buttons, or the forest behind the menus. The clouds are painted last, on the second canvas.

A phone of the middle class has to keep 60 pictures a second. So everything that stands still is painted once into a canvas of its own; in every picture it is only copied, and only what moves is drawn.

## A fight

`newGame(L, o)` starts a fresh fight on a land. `L` is a row of `LEVELS` or something similar, `o` holds what is different from an ordinary land. That is how the modes and the 1v1 plug in:

| Field of `G` | What it does |
|---|---|
| `mode` | `'level'`, `'endless'`, `'daily'` or `'duel'` |
| `flow(dt)` | runs in every step instead of `updatePhase` (which knows waves and bosses) |
| `finish(win)`, `quit()`, `restart()`, `onPause()` | instead of the usual end, and of the buttons of the pause page |
| `hud(c)`, `focus(h, x)`, `waveText()` | other hearts, another camera, another text on the flag |
| `cut` | the knight does not listen to the controls (films, the start of a fight) |
| `noCoins`, `noTimer`, `noPotions`, `noShield`, `noFx`, `noHero`, `only` | switch parts of the game off |

Anything in `G.enemies` with a place and a size can be hit. A fighter of its own kind brings `takeHit(dmg, dir, src, x, y, o)` (instead of the normal damage), `update(e, dt)` (instead of a brain) and `draw(c, e)`: this is how the other knight of a 1v1 works.

`hurtHero(dmg, x, o)` is the way to hurt the knight: it knows shield, roll, armor and falling. `SWING` holds the numbers of every cut.

## How to ...

**change a price, a land, a foe**: the tables in `core/items.js`, `core/weapons.js`, `core/lands.js` and `ETYPES` in `game/new-game.js`.

**add or change a word**: the menus have their words in `ui/texts.js`, the knight and the cat in `core/messages.js`. Larger parts bring their own (`TEXT_DUEL`, `TEXT_ARENA`, `TEXT_SHOP` ...), and `ui/language.js` puts them all together. Every word is needed twice, under `en` and under `tr`. In HTML, `data-t="key"` fills an element, `data-ta="key"` its label.

**add a page**: a file in `src/pages` with `<section id="scr-name" class="screen page" data-screen hidden>`, its name in `src/pages/order.txt`, a function that sets `state` and calls `showScreen('scr-name')`, and the button that opens it in `boot()` (`main/start.js`).

**add a boss**: the five steps are at the top of `game/waves.js`.

**add a file**: begin it with one line that says what is in it, `/* game/horse.js: riding */`, and write `game/horse.js` into `src/js/order.txt`. One file, one topic, best 5 to 25 KB.

**take something out of the shop**: put it into `GONE` in `core/save.js`, then everybody who has it gets the price back once.

## Style

Two spaces, single quotes, short names, compact lines. Comments say *why* something is as it is, in plain English. Whatever is seen on the screen exists in English and in Turkish, in short and simple words.
