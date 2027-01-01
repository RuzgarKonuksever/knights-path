#!/usr/bin/env bash
# where.sh LINE [css]: the browser names a line of dist/js/game.js (or dist/css/style.css with "css"): which file of src/ is that?
set -euo pipefail
[ $# -ge 1 ] || { sed -n '2p' "$0" | sed 's/^# //'; exit 2; }
cd "$(dirname "$0")/.."
[ "${2:-js}" = css ] && { dir=styles; file=dist/css/style.css; } || { dir=js; file=dist/js/game.js; }
awk -v want="$1" -v dir="$dir" 'match($0, /^\/\* [A-Za-z0-9_\/.-]+\.(js|css): /) { n = substr($0, 4, RLENGTH - 5); s = NR } NR == want { if (n == "") print "the frame around the files"; else print "src/" dir "/" n ":" (NR - s + 1); print substr($0, 1, 160); found = 1; exit } END { if (!found) print "there is no such line" }' "$file"
