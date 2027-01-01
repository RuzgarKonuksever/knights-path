#!/usr/bin/env bash
# log-out.sh [SEEDS]: logging out must never lose or double anything. Eight parts side by side (browser/log-out), then SEEDS (default 6) random
# stories with pages that are closed in the middle. The test browser and the web server have to run, and tests/www needs game.html and
# old.html, the version that is online (docs/TESTING.md). About a minute.
set -euo pipefail
cd "$(dirname "$0")/.."; B=tests/browser; URL="${KP_URL:-http://localhost:8765}"; SEEDS="${1:-6}"
run() { powershell.exe -NoProfile -ExecutionPolicy Bypass -File $B/run.ps1 -steps "$(cygpath -m "$PWD/$1")" -tab "$2" | tr -d '\r'; }
for f in game.html old.html; do curl -s -f -o /dev/null "$URL/$f" || { echo "log-out.sh: the web server does not show $f: bash tests/test-pages.sh OLD" >&2; exit 1; }; done
ID=$RANDOM; rm -f $B/log-out-*.txt
start() { { echo "size 900 420 1"; echo "open $URL/log-out.html?db=$1$ID$3&v=$RANDOM"; echo "wait 300"; echo "file $2"; } > $B/log-out-$1.txt; echo "size 900 420 1" > $B/log-out-tab.txt; run $B/log-out-tab.txt "lo$4" > /dev/null; }
for k in 1 2 3 4 5 6 7 8; do start "part$k" "log-out/part$k.js" "" "$k"; done
for k in 1 2 3 4 5 6 7 8; do run $B/log-out-part$k.txt "lo$k" > $B/log-out-answer-part$k.txt & done; wait
for s in $(seq 1 "$SEEDS"); do start "seed$s" log-out/random.js "&seed=$RANDOM&n=40" "$(( (s - 1) % 8 + 1 ))"; done
for s in $(seq 1 "$SEEDS"); do run $B/log-out-seed$s.txt "lo$(( (s - 1) % 8 + 1 ))" > $B/log-out-answer-seed$s.txt & [ $((s % 4)) -ne 0 ] || wait; done; wait
good=$(cat $B/log-out-answer-*.txt | grep -c '^ok' || true); bad=$(cat $B/log-out-answer-*.txt | grep -v '^ok\|^errs *$\|^ \|^[0-9]* [0-9]* [0-9.]*\|^started\|^$' || true)
echo "log-out: $good checks fine"; [ -z "$bad" ] || { echo "$bad" | cut -c1-400; exit 1; }
