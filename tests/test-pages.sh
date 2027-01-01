#!/usr/bin/env bash
# test-pages.sh [OLD]
#
# Builds the game and puts it, with the test tools switched on (www/switch.js), where the test web server shows it:
#   http://localhost:8765/game.html      everything in one file (the test pages net-run, watch, frame ... load this one)
#   http://localhost:8765/site/          the website as it goes online, in three files
#   http://localhost:8765/old.html       only with OLD (a src/ folder or a page of the time before the split): the game as it was
# The folder is tests/www. KP_WWW=/another/folder puts all of it, and a copy of the test pages, into another one.
set -euo pipefail
OLD=""; if [ $# -ge 1 ]; then [ -e "$1" ] || { echo "test-pages.sh: there is no $1" >&2; exit 1; }; OLD="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; fi
cd "$(dirname "$0")/.."
bash build.sh
WWW="${KP_WWW:-tests/www}"; mkdir -p "$WWW/site"
[ "$WWW" = tests/www ] || cp tests/www/*.* "$WWW/"
rm -rf "$WWW/site"; mkdir -p "$WWW/site"; cp -r dist/css dist/js "$WWW/site/"
switch() {   # the page on stdin -> stdout, with the switch right in front of the script of the game
  SW="$1" perl -0pe 'my $n = s{^(?=<script>\n\(function \(\) \{ "use strict";|<script src="js/game\.js)}{<script src="$ENV{SW}"></script>\n}m; die "test-pages.sh: no script in the page\n" unless $n'; }
switch switch.js < dist/offline/knights-path.html > "$WWW/game.html"
switch ../switch.js < dist/index.html > "$WWW/site/index.html"
if [ -n "$OLD" ]; then perl tests/old-page.pl "$OLD" | switch switch.js > "$WWW/old.html"; fi
echo "test pages in $WWW: game.html, site/$([ -z "$OLD" ] || echo ', old.html')"
