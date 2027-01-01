#!/usr/bin/env bash
# same-pictures.sh OLD [phone|monitor|all] [pages|shop|lands|fights|online|films|all]
#
# Does the website look exactly like the game of the time before the split? Both are opened in the test browser with the same dice and
# the same clock (tests/www/switch.js) and brought to about 60 pages and moments one after the other (tests/browser/scenes.js).
# Compared are: every painted element with its place and all its styles, every pixel of the canvases, and the two screenshots.
# OLD: see same-as-before.sh. The test browser and the web server have to run (docs/TESTING.md).
#   KP_WWW, KP_URL   folder and address of the web server, when it is not tests/www on http://localhost:8765
# The pictures are in tests/browser/shots (old-..., new-...). One size and one group take about half a minute, everything about six.
set -euo pipefail
[ $# -ge 1 ] || { sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'; exit 2; }
OLD="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; SIZES="${2:-all}"; WHICH="${3:-all}"
cd "$(dirname "$0")/.."
URL="${KP_URL:-http://localhost:8765}"; TAB="${KP_TAB:-pictures}"; B=tests/browser
[ "$SIZES" = all ] && SIZES="phone monitor"; [ "$WHICH" = all ] && WHICH="pages shop lands fights online films"
curl -s -o /dev/null http://127.0.0.1:9333/json/version || { echo "same-pictures.sh: the test browser does not run (docs/TESTING.md)" >&2; exit 1; }
LOCK="$B/lock-$TAB"; mkdir "$LOCK" 2>/dev/null || { echo "same-pictures.sh: another comparison is using the browser tab \"$TAB\" (if not, delete the folder $LOCK)" >&2; exit 1; }
trap 'rmdir "$LOCK"' EXIT
bash tests/test-pages.sh "$OLD"
curl -s -f -o /dev/null "$URL/old.html" || { echo "same-pictures.sh: the web server does not show $URL/old.html (docs/TESTING.md)" >&2; exit 1; }

names() {   # the scenes of a group, in the order in which they are set up (see browser/scenes.js)
  case "$1" in
    pages)  echo title clouds-closing clouds-closed clouds-opening menu menu-tr nickname map map-far endless daily trophies account settings-sound settings-controls settings-keys settings-language pause won lost;;
    shop)   echo shop-chest shop-potion shop-sword shop-bow shop-armor shop-cape shop-kitty shop-tr chest-legendary chest-second chest-coins chest-running inventory inventory-look inventory-second;;
    lands)  echo land-1 land-2 land-3 land-4 land-5 land-6 land-7 land-8 land-9 land-10;;
    fights) echo boss-1 boss-3 boss-7 boss-10 endless-run daily-run duel-cats duel-start duel-fight duel-later;;
    online) echo 1v1 1v1-code arena arena-chat arena-tasks arena-leaders arena-gifts arena-trade arena-trade-offer;;
    films)  echo film-1 film-2 film-3 film-4 film-end-1 film-end-2 film-end-3;;
  esac
}
run() { powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$B/$1" "${@:2}" | tr -d '\r'; }
win() { cygpath -m "$PWD/$1"; }

play() {   # old|new: sets up all scenes of the group and writes down what is to be seen -> result-TAB-old.txt, result-TAB-new.txt
  local address=site/index.html n; [ "$1" = new ] || address=old.html
  {
    echo "size $dim"; echo "open $URL/$address?net=mock&fixed=1&u=P&db=picture-$1-$TAB"; echo "wait 300"; echo "file scenes.js"; echo "js await SC.start()"
    [ "$group" = pages ] || echo "js KP.goMenu(); 1"
    for n in $list; do echo "js await SC.go('$n')"; echo "js SC.sum()"; echo "pic $1-$size-$n"; done
    echo errors
  } > $B/steps-$TAB.txt
  run run.ps1 -steps "$(win $B/steps-$TAB.txt)" -tab "$TAB" > $B/result-$TAB-$1.txt
}
compare() {   # one line for each scene -> table: name|same or DIFFERENT (elements, styles, canvases)|same or other (screenshot),  or  name|skip
  table=$(awk '
    FNR == 1 { file++ }
    / skip$/ { skip[file, $1] = 1; next }
    $1 == "sum" { last = $0 }
    $1 == "pic" { n = $2; sub(/^(old|new)-[a-z]+-/, "", n); sum[file, n] = last; pic[file, n] = $3; if (file == 1) name[++k] = n }
    END { for (i = 1; i <= k; i++) { n = name[i]; if (skip[2, n]) print n "|skip"
      else print n "|" (sum[1, n] != "" && sum[1, n] == sum[2, n] ? "same" : "DIFFERENT") "|" (pic[1, n] != "" && pic[1, n] == pic[2, n] ? "same" : "other") } }' $B/result-$TAB-old.txt $B/result-$TAB-new.txt)
  wrong=$(grep -H "ERROR\|TIMEOUT\|errors: [1-9]" $B/result-$TAB-*.txt || true)
  differ=$(awk -F'|' '$2 == "DIFFERENT" { printf " %s", $1 }' <<< "$table"); skipped=$(awk -F'|' '$2 == "skip" { printf " %s", $1 }' <<< "$table")
  [ "$(wc -l <<< "$table")" -eq "$(wc -w <<< "$list")" ] || differ="$differ (not every scene has run)"
}

bad=0; total=0
for size in $SIZES; do
  [ "$size" = phone ] && dim="740 360 1.5 touch" || dim="1920 1080 1"
  for group in $WHICH; do
    list=$(names "$group"); [ -n "$list" ] || { echo "same-pictures.sh: there is no group $group" >&2; exit 1; }
    # (when the computer is busy the browser paints a canvas a hair differently once in a while, so whatever differs is looked at a second time)
    for try in 1 2; do play old; play new; compare; [ -n "$differ$wrong" ] || break; done
    [ -z "$wrong" ] || { echo "$wrong"; bad=$((bad + 1)); }
    n=$(grep -c '|same|\||DIFFERENT|' <<< "$table" || true); equal=$(grep -c '|same|same$' <<< "$table" || true); total=$((total + n)); note=""
    # screenshots that are not equal to the last bit: how far are they apart?
    awk -F'|' -v d="$(win $B/shots)" -v z="$size" '$3 == "other" { print $1 "|" d "/old-" z "-" $1 ".png|" d "/new-" z "-" $1 ".png" }' <<< "$table" > $B/compare-$TAB.txt
    if [ -s $B/compare-$TAB.txt ]; then
      apart=$(run compare.ps1 -list "$(win $B/compare-$TAB.txt)")   # name, pixels that differ, pixels that differ clearly, the largest difference, all pixels
      far=$(awk '$2 == "size" || $3 > $5 / 1000 { printf " %s", $1 }' <<< "$apart"); [ -z "$far" ] || differ="$differ, the screenshot of$far"
      note="; in the other $((n - equal)) the browser has painted soft edges a hair differently (clearly different: at most $(awk '$3 > x { x = $3 } END { print x + 0 }' <<< "$apart") of $(awk 'NR == 1 { print $5 }' <<< "$apart") pixels)"
    fi
    if [ -n "$differ" ]; then echo "$size $group: DIFFERENT:$differ"; bad=$((bad + 1))
    else echo "$size $group: $n scenes the same (elements, styles, canvases)$([ -z "$skipped" ] || echo ", not here:$skipped"); $equal screenshots equal to the last bit$note"; fi
  done
done
[ $bad = 0 ] || { echo "There are differences."; exit 1; }
echo "$total scenes, no difference."
