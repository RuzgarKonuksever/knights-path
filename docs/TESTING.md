# Testing

Git Bash (part of [Git for Windows](https://gitforwindows.org)), PowerShell and Chrome are enough; nothing else has to be installed. `build.sh` already finds the most frequent mistakes (a missing file, a name twice, a bracket too many).

## The quick way

Run `bash build.sh` and open `dist/offline/knights-path.html` in a browser. With `#test` at the end of the address the most important test tool, `KP`, is there (see below). This works only on your own computer, never on the website.

## The test pages

```
bash tests/test-pages.sh
powershell -ExecutionPolicy Bypass -File tests/serve.ps1
```

The first command builds the game and puts it into `tests/www` with all test tools switched on. The second one starts a small web server for that folder and keeps running (use a second window). Then open `http://localhost:8765/`:

| Address | What it is |
|---|---|
| `http://localhost:8765/game.html` | the game in one file |
| `http://localhost:8765/site/` | the website as it goes online, in three files |
| `http://localhost:8765/frame.html?src=game.html&w=740&h=360` | the game in a frame of any size, with helpers (`frame-helpers.js`) |
| `http://localhost:8765/net-run.html` | about 30 groups of tests for everything online: type `await go()` into the console, or only some: `await go('smoke', 'relay')` |
| `http://localhost:8765/watch.html?who=ABC` | three players in one page: `await hook()`, `await go2('A', 'B')`, `await look('C', 'A')` |
| `http://localhost:8765/trade.html?who=AB` | two players who trade: `await dev('A')`, `give('A', ['sword:gold'])`, `await arena('A', 'B')`, `await door('A')` ... |
| `http://localhost:8765/two-versions.html` | one account on two devices with two versions of the game |

`net-run`, `watch`, `two-versions` and the others with several players use the **pretend database** (`?net=mock`): it lives in the browser, knows the same rules as the real one, and can break on purpose. A test page never reaches the real database by accident. `&u=A` and `&u=B` make two tabs into two devices, `&db=NAME` gives a test a database of its own, `&relay=1` forbids the direct line, `&lag=70` makes everything slower.

**The real database** accepts its key only from the real website. So the last check of anything online happens there, with a guest that is deleted afterwards (leave the arena first, then delete the guest).

## The test tools in the console

| Name | For |
|---|---|
| `KP` | the game: `KP.startLevel(0)`, `KP.startBoss()`, `KP.openShop('chest')`, `KP.toMenu()`, `KP.save`, `KP.G`, `KP.setLang('tr')`. **`KP.tick(5)` runs five seconds at once and paints one picture** |
| `DUEL` | the 1v1: `DUEL.start({ link: null, bot: { lvl: 2 }, foe: { uid: '', n: 'Osric', l: 'dragon,royal,ice,b2,none' }, from: 'arena' })`, `DUEL.auto(2)` plays for you |
| `KPA` | the arena: `KPA.enter()`, `KPA.page('tasks')`, `KPA.step(3)`, `KPA.AR` |
| `KPS` | the films: `KPS.intro(12)` and `KPS.ending(9)` stop at that second |
| `KPN` | the online part: `KPN.test` |
| `KPT` | trading: `KPT.open()`, `KPT.TR` |

## The test browser

Most checks can run by themselves in a Chrome without a window. Start it once (in a command window, cmd), with an empty folder of its own, so that it knows none of your accounts:

```
"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --remote-debugging-port=9333 --user-data-dir="%TEMP%\knights-path-test" --allow-browser-signin=false --disable-sync --disable-extensions about:blank
```

(Do not take Edge for this: it logs itself in with the Windows account.) `tests/browser/run.ps1` drives it: it opens pages, runs JavaScript, presses keys and takes pictures, step by step from a text file. The steps are described at the top of the script.

| Command | What it checks |
|---|---|
| `bash tests/start-check.sh` | does the finished website start, with its pages and two lands? Ten seconds; `publish.sh` does it before every release |
| `bash tests/two.sh` | Endless for two: three pairs of players at once; an invitation, bosses, late waves over a slow line, falling, being lifted up, and somebody leaves. Compared is whether both see the same |
| `bash tests/club.sh` | two players: the owner gives a present and VIP, they become friends and write, somebody tries to cheat, and the week's prize |
| `bash tests/log-out.sh` | logging out loses nothing and doubles nothing: several windows, two devices, closed pages, the version that is online beside the new one. Needs `old.html` (`bash tests/test-pages.sh PAGE_THAT_IS_ONLINE`) |
| `file shop-test.js` in `run.ps1` | shop, chest and inventory step by step |
| `file two-versions.js` on `two-versions.html` | coins and things of an account neither double nor vanish |
| `file trade-test.js` on `trade.html?who=AB` | a whole trade between two players |
| `file duel-fight.js` in two tabs | a whole fight in real time |
| `file hit-count.js` in two tabs | how many hits of one player reach the other one, also while he is frozen |
| `file both-powers.js` in two tabs | the power of the sword and, right after it, the one of the bow |
| `file speed.js` | how smoothly the game runs |

## Before a release

1. `bash publish.sh --check` builds the game, starts it once and looks for private things in the files (`tests/nothing-private.sh`).
2. Look at what you have changed on a small phone (640 x 360) and on a big monitor (1920 x 1080), in English and in Turkish, with fingers and with a mouse.
3. After a change in `online/`: all groups of `net-run.html`, and one fight between two real devices.
4. After a change of the save or of the shop: `two-versions.js`, because the old version is still open somewhere.

## Is it still the same game?

When files are only moved or split, nothing may change for the players. Two scripts compare the project with an older version that was one single html file:

```
git log --oneline -- index.html                 # the versions in one file
git show COMMIT:index.html > /tmp/old.html     # the last of them
bash tests/same-as-before.sh /tmp/old.html     # script, styles and pages, letter by letter
bash tests/same-pictures.sh /tmp/old.html      # about 60 pages and moments in the test browser, in two sizes: elements, styles, canvases, screenshots
```

For the pictures the game is made repeatable (`?fixed=1`, see `tests/www/switch.js`): the same dice, the same day, and time only moves when the test says so.
