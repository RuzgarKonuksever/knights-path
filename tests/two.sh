#!/usr/bin/env bash
# two.sh [one|two|three]: Endless for two. Three pairs of tabs, one pair after the other (six at once are too much for a small computer): a friend is invited on the page of Endless, and both are played by the computer.
#   1  two bosses, straight from phone to phone     2  a late wave through the database, with a slow line     3  falling, being lifted up, and the leader leaves
# Checked is whether both see the same. Needs the test browser, the web server and tests/test-pages.sh (docs/TESTING.md). About three minutes, or one pair alone in a minute.
set -euo pipefail
cd "$(dirname "$0")/.."; B=tests/browser; URL="${KP_URL:-http://localhost:8765}"; R=$RANDOM; ONLY="${1:-}"; WANT() { [ -z "$ONLY" ] || [ "$ONLY" = "$1" ]; }; rm -f $B/two-out-*.txt
run() { printf '%s\n' "${@:2}" > "$B/two-$1.txt"; powershell.exe -NoProfile -ExecutionPolicy Bypass -File $B/run.ps1 -steps "$(cygpath -m "$PWD/$B/two-$1.txt")" -tab "two$1" 2> /dev/null | tr -d '\r' > "$B/two-out-$1.txt" || true; }
HEAD='js for (const k of Object.keys(localStorage)) if (/^(notes|kpmock_|knightspath_[AB](one|two|three)|Mert|Ece)/.test(k) && !k.includes(new URLSearchParams(location.search).get("db").replace(/^[a-z]+/, ""))) localStorage.removeItem(k); localStorage.removeItem("knightspath_save"); window.nap = (ms) => new Promise((r) => setTimeout(r, ms)); window.q = (id) => document.getElementById(id); window.until = async (f, ms) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await nap(60); return !!f(); }; window.ok = (what, good, more) => (good ? "ok   " : "FAIL ") + what + (good ? "" : " " + JSON.stringify(more)); KP.setLang("en"); 1'
me() { echo "js Object.assign(KP.save, { nick: '$1', coins: 100, unlocked: 10, tutorial: true, introSeen: true, bowTip: true, fxTip: true, moveTip: true }); KP.goMenu(); await KPN.ready(); await KPN.beat(); localStorage.setItem('$1$2', KPN.uid); KPN.nick()"; }
pair() {   # DB PARAMS SECONDS A-START A-END B-START B-END
  run "$1a" "size 740 360 1" "open $URL/game.html?net=mock&club=1&u=A&db=$1$R$2" "wait 900" "$HEAD" "$(me Mert $1$R)" \
    "js let u = ''; await until(() => (u = localStorage.getItem('Ece$1$R')), 15000); await KPN.friendAdd(u, 'Ece'); await nap(2500); await KPN.beat(); q('m-endless').click(); await nap(500); q('mode-two').click(); await nap(400); q('two-list').querySelector('button').click(); ok('$1: a friend is invited, and they play', await until(() => KP.G && KP.G.two, 15000), q('two-text').textContent)" \
    "file two-log.js" "js $4; 1" "wait ${3}000" "js { $5 }" errors &
  sleep 1.3
  run "$1b" "size 740 360 1" "open $URL/game.html?net=mock&club=1&u=B&db=$1$R$2" "wait 900" "$HEAD" "$(me Ece $1$R)" \
    'js for (let i = 0; i < 60 && !KPN.friends().length; i++) { await nap(300); await KPN.friendsNow(); } const f = KPN.friends()[0]; await KPN.friendAdd(f.uid, f.n); await until(() => !q("sure-ov").hidden, 20000); q("sure-yes").click(); await until(() => KP.G && KP.G.two, 15000); 1' \
    "file two-log.js" "js $6; 1" "wait ${3}000" "js { $7 }" errors &
  wait
}
SAME='const S = COMPARE(true); ok(S.text, S.good, S.text)'; NOERR='ok("no errors", !ERRS.length, ERRS)'
WANT one && pair one "" 40 'BOT(); GOD = true; BOSSES([5, 15])' "$SAME" 'BOT(); GOD = true' "$NOERR"
WANT two && pair two "&relay=1&lag=70" 36 'BOT(); GOD = true; JUMP(13)' "$SAME" 'BOT(); GOD = true' "$NOERR"
WANT three && pair three "" 2 'BOT(); GOD = true' 'await until(() => KP.G.two.R.dead, 15000); const d = KP.G.two.R.dead; const u = await until(() => !KP.G.two.R.dead, 30000); q("dl-yes").click(); await nap(1200); ok("the friend falls, is lifted up, and then I leave", d && u && KP.state === "result", [d, u, KP.state])' 'BOT()' \
  'const g = KP.G, h = g.hero; for (let i = 0; i < 20 && !h.dead; i++) { h.hp = 1; h.inv = 0; h.roll = null; KP.hurtHero(50, h.x + 10); await nap(150); } const d = h.dead, u = await until(() => !h.dead, 30000); const gone = await until(() => g.two.gone, 20000); GOD = true; for (let i = 0; i < 40 && g.wave < 3; i++) { h.hp = 100; KP.tick(3); for (const e of g.enemies) KP.damageEnemy(e, 400, 1, 0); await nap(5); } ok("down, up again, and alone to the next waves", d && u && gone && g.two.lead && g.wave >= 3, [d, u, gone, g.wave])'
cat $B/two-out-*.txt | grep "^ok\|^FAIL\|^JS ERROR\|^TIMEOUT\|^errors: [1-9]\|^page errors" || true
[ "$(cat $B/two-out-*.txt | grep -c '^ok')" -ge "$([ -z "$ONLY" ] && echo 8 || echo 2)" ] && ! cat $B/two-out-*.txt | grep -q '^FAIL\|^JS ERROR\|^TIMEOUT\|^errors: [1-9]\|^page errors' && echo "two: everything fine"
