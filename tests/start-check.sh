#!/usr/bin/env bash
# start-check.sh: does the finished website in dist/ start? A quick look with the test browser, about ten seconds (publish.sh does it before every release).
# It opens dist/index.html straight from the disk, so no web server is needed. Without a test browser (docs/TESTING.md) nothing is checked.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f dist/index.html ] || { echo "start-check.sh: there is no dist/index.html, run build.sh first" >&2; exit 1; }
if ! curl -s -o /dev/null --max-time 3 http://127.0.0.1:9333/json/version; then echo "start check left out: the test browser does not run (docs/TESTING.md)"; exit 0; fi
B=tests/browser; page="file:///$(cygpath -m "$PWD/dist/index.html" | sed 's/ /%20/g')#test"
printf '%s\n' "size 740 360 1" "open about:blank" "open $page" "file start-check.js" errors > $B/steps-start.txt
answer=$(powershell.exe -NoProfile -ExecutionPolicy Bypass -File $B/run.ps1 -steps "$(cygpath -m "$PWD/$B/steps-start.txt")" -tab "${KP_TAB:-start}" | tr -d '\r')
if grep -q '^ok' <<< "$answer" && grep -q '^errors: 0' <<< "$answer"; then echo "start check $(grep '^ok' <<< "$answer")"; else echo "start check failed:"; echo "$answer"; exit 1; fi
