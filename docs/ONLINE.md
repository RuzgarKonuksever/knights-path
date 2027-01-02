# Online

Everything online runs on one [Firebase](https://firebase.google.com) project with its free plan: *Authentication* knows who somebody is, the *Realtime Database* carries everything else. There is no server of our own. `src/js/online/net/` (the object `Net`) is the only place that talks to Firebase; the arena, the 1v1 and the account page only talk to `Net`.

The game never needs the network. The Firebase SDK is loaded when somebody opens something online for the first time, and without a connection the game simply goes on offline.

## Who is who

- Everybody who goes online gets a **guest** login, without being asked for anything.
- An **account** (e-mail and password) is only for people who want the same knight on two devices. The guest becomes the account; nothing gets lost.
- **Logging out** takes the knight off the device: first the last progress goes up to the account, then the device starts empty. Without a connection he stays logged in. So nobody can log out, keep a copy and make a second account out of it. The details (several windows, older versions of the game, a page that is closed halfway) are at the top of `net/whose-progress.js`.
- A nickname has 1 to 14 letters. Names and chat go through a filter for bad words (`net/word-filter.js`), links, addresses and phone numbers are taken out.

## What is stored where

The rules are in [`firebase/database.rules.json`](../firebase/database.rules.json). They are not published by a script: after a change, paste them by hand into the Firebase console (Realtime Database, Rules). The pretend database of the tests (`net/mock.js`) has the same rules in JavaScript; change both.

| Place | What | Who may read and write |
|---|---|---|
| `saves/{uid}` | `{ d, r, t }`: the save of an account as text, its revision number, the time | only the owner |
| `name/{key}` | whose name this is: the `uid`. The key of a name is small letters without dots, spaces and signs (`nameKey` in `net/name-key.js`), so "Mauro" and "m.a uro" are the same name | read: everybody online; write: whoever takes a free name, and its owner |
| `nick/{uid}` | `{ n, k, a }`: how a player is called, the key of it, and whether he has an account. Every other place that carries a name takes only this one | read: everybody online; write: the owner |
| `board/{uid}` | `{ n, k, m, md, mb, s, wk, pw, l, t, f, h }`: a row of the leaderboard: name, players beaten, coins ever earned (`mb` of them when the day `md` began), sword, this week's wins, look, whom he has beaten last, `h` a guest who has become somebody else | read: everybody online; write: the owner, but see below |
| `foe/{uid}/{other}` | `{ t, d, n, y, u }`: `other` tells that he fights `uid`: when, how many times that day (20 at most), `y` he has lost, `u` used up | the two of them |
| `arena/{r1..r9}/p/{uid}` | `{ n, x, y, dx, dy, f, l, k, b, t }`: who is on the square, where, walking which way, busy or not. Goes away by itself when the connection ends | read: everybody online; write: the owner |
| `arena/{room}/chat/{id}` | `{ u, n, m, t }`: one line of the chat | read: everybody online; write and delete: the writer |
| `adm` | `{ vip: { uid: true }, ban: { uid: true } (off the leaderboard), gold, sale, news: { id, m, t }, rain: { id, t } }`: who is VIP, double coins, 20 % off, the news, when golden rain falls | read: everybody online; write: only the owner of the game |
| `seen/{uid}` | `{ n, t }`: the name and when he was here last, renewed every two minutes. Whoever gave a sign in the last 200 seconds is online. Together with `board` the list for finding players by name, so nobody has to be online to be found | read: everybody online; write: the owner |
| `gift/{uid}/{id}` | `{ k, n, t }`: something the owner has sent and that waits for a player (`sword:fire`, `chest`, `potion`, `coins:500`). The player reads "You bought it!" | written by the owner of the game, read and taken out by the player |
| `friend/{uid}/{other}` | `{ n, s, t, m, r }`: `s` is `ask` (he asks me), `sent` (I asked him) or `ok`; `m` when he wrote last, `r` up to when I have read | the list belongs to `uid`; the other one may only ask, say yes, take himself off, and note that he has written |
| `msg/{uid}_{uid}/{id}` | `{ u, o, m, t }`: one line between two friends, the smaller id first. Each side keeps its last 30 | the two of them; writing only when they are friends |
| `rain/{id}/{coin}` | who was first at a coin of the golden rain | read: everybody online; each coin can be written once |
| `inv/{to}/{from}` | `{ n, c, l, t, a }`: a question from one player to another. `c` is the code of a room, `*` means "may I watch?", `a` is the answer (or the kind of question: `tr` a trade, `kf` the cats, `en` Endless for two) | the two of them |
| `duel/{code}` | `{ h, g, t, s, m }`: a room for two. `h` and `g` are host and guest, `s` helps to find a direct line, `m` carries messages when there is none | everybody online who knows the code may read; host and guest write |
| `duel/{eight letters}` | where a trade is decided: each of the two writes the two offers they say yes to. The trade is done when both are there and equal | the same rules |

Texts in the database are short: a look is `armor,cape,sword,bow,kitty` (`packLook`), a code has four letters. `s` on the leaderboard is the rank of the sword times 1,000,000 plus the players beaten, `wk` the number of the week times 100,000 plus the players beaten in it, so that one number sorts the list. `pw` is the same for the last week he fought in before this one: that is how the winner of last week is found on Monday (`weekPrize` in `net/club.js`).

**Names** (`net/my-name.js`): a name belongs to one player. An account keeps it for good, the name of a guest is free again when he was not here for two weeks. ADMIN and VIP are nobody's name, Mauro is the owner's. `named()` runs before anything with a name goes out; whoever finds his name taken is called "Knight 1234" and is asked for a new one.

**The leaderboard** (`net/leaderboard.js`) does not believe what a page says. `k` and `wk` grow by one, and only together with a `foe` entry the other player has written himself; it is used up in the same moment. When he has not admitted that he lost (`y`), it counts after a minute. `m` grows by 5000 a day at most. The owner can take somebody off (`adm/ban`).

## The owner, VIP and presents (`net/club.js`)

`OWNER` in `net/club.js` and the same id in the rules is the account of the owner. The page only shows the ADMIN button to it; what it may do is decided by the rules, so a changed page can do nothing more. **After a change of the rules, publish them first and the website afterwards**: an old page does not mind new rules, but the new page needs them.

`N.beat()` is one short visit every two minutes: what the owner has switched, presents, friends, and the sign that I am here. In the arena the page listens to `adm` all the time. The members' things (`club` in `core/items.js`) are never in `save.owned`; they are there as long as somebody is a member, and `N.fair()` takes them off everybody else who claims to wear them. A present, the 1500 coins for a new VIP and the week's prize each leave a mark in `save.gifts`, so nothing is given twice, whatever device asks.

## Endless for two (`online/two/`, `net/call.js`)

The line is the one of a 1v1. Both play the whole fight: their own knight, all foes, all arrows. The one who has invited **leads**: on his side foes appear, decide and die, and 25 times a second he says where each one is and what it is doing. On the other side the same code moves them, and `twoPull` puts right what has drifted apart. Nobody is hurt by what the other one's screen says: whether a blow or an arrow hits my knight is decided on my own. My blows at a foe go to the leader (`hit`, `pw`), who takes its health. Whoever falls can be lifted up by his friend, or gets up when the wave is done; the fight is over when both are down. When the leader leaves, the other one leads from that moment on.

Friends are called with `Net.callFriend(uid)`; `Net.onCall` rings at the other side. So that a call arrives at once, whoever has friends keeps his line while he looks at the game: this counts towards the 100 people below.

## The limits of the free plan

100 people at the same time, and 10 GB of downloads a month. Therefore:

- somebody who only plays alone is not connected at all, and a connection is given back a few seconds after the last use;
- the arena sends a step only when somebody turns, not all the time, and a room holds 12 people;
- in a fight the two phones talk **directly** to each other (WebRTC). Only when that is not possible do the messages go through the database, and then 8 times a second at most.

## How a 1v1 works

1. The host makes a room `duel/{code}`. A friend types the code in, or an invitation in the arena (`inv/...`) carries it.
2. Both exchange the data for a direct line in `s`. Whatever happens, `m` stays open as a second way, so a broken line does not end a fight.
3. Everybody runs their own knight and tells the other side how it stands. Who strikes reports the hit, **who is hit decides what it does** (shield, roll, armor), and nothing that comes over the line is taken on trust: only numbers, and only what the other one's gear can really do.
4. After eight seconds of silence the fight is over.

Nobody is protected after a hit: every cut that touches counts. What keeps a fight fair is the combo (`game/hero-sword.js`): after three cuts, the third a strong one, he has to rest for a moment. Whoever is hit counts the other one's cuts as well (`dlHisPace`), so neither an old page nor a changed one can strike without end.

Whoever **watches** gets a picture of the fight 8 times a second from one of the two fighters; one message serves all watchers, and nothing is sent when nobody watches.

## The save of an account

The save is merged, never simply overwritten: `merge(cloud, device, base)` in `net/account-save.js` compares both with what they had in common when they last met. Ten coins earned on the phone and five spent on the PC are both counted, once. The first time (no base) the better of both counts. A new field of the save has to be added in `read()` and in `merge()`.

**Trades** follow two rules, so that nothing exists twice and nothing gets lost: what somebody gives away is taken out of the bag and written down in `save.trades` *before* they say yes, and the answer is decided in one place, the room with eight letters. A page that is closed in the wrong moment asks there again when it is opened the next time. See `online/trade/books.js` and `exchange.js`.

Older versions of the game may still be open on another device, so whatever `read()` changes or pays back must leave a mark in the save. Otherwise it happens again at every meeting. `tests/www/two-versions.html` is there to try that out.

## What `Net` offers

```
Net.ready()                     -> true when online. Loads the SDK, logs a guest in, never throws
Net.reach()                     -> does the server answer right now?
Net.uid, Net.email, Net.state   'off' | 'loading' | 'on' | 'error'
Net.signUp(mail, pass), Net.logIn(mail, pass), Net.forgot(mail)   -> { ok, err }     err: email taken weak wrong many net
Net.logOut(), Net.sync()        Net.onSaved = fn: the save has changed because of the other device

Net.arenaJoin(me, on)           -> a room, or null.   on: { join, move, leave, chat, invite }
  room.move(), busy(), say(text), invite(uid, offer), watch(uid), leave()        with an offer it is no fight but a trade
Net.duelHost()                  -> { code, link, cancel() }        Net.duelJoin(code) -> { ok, link, err }
Net.show(link)                  others may watch my fight
Net.deal                        where a trade is decided: id, say, off, wait, booked, told

link: { role 'h' | 'g', kind 'p2p' | 'relay', peer, rtt, send(type, data), state(data), on(type, fn), close() }
  send()   arrives, and in the right order            state()   the newest one wins, may get lost, call it as often as you like

Net.stats(row), Net.top('k' | 'm' | 's', n), Net.best()            the leaderboard, and the best player of the week
```

## If you want your own copy of the game to go online

Make a Firebase project, switch on *Anonymous* and *E-mail/Password* under Authentication, create a Realtime Database, paste the rules, and put your own web configuration into `src/js/online/firebase-config.js`. This configuration is no secret, every visitor of a website can see it; the rules protect the data. Do restrict the key to the address of your website in the Google Cloud console.
