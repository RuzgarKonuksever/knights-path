#!/usr/bin/env bash
# build.sh: makes the website out of src/. It needs nothing but Git Bash (bash, awk, perl) and takes about two seconds.
#
#   dist/index.html, dist/css/style.css, dist/js/game.js     the website (publish.sh puts exactly this online)
#   dist/offline/knights-path.html                           everything in one file: to play without a server, and for the tests
#
# In src/pages, src/styles and src/js the file order.txt says which files are joined, and in which order.
# The build stops with a clear message, and leaves the last good dist/ alone, when a file is missing, listed twice or not listed,
# when a file does not begin with its own name in a comment, or when tests/check-script.pl finds a mistake in the script
# (a name that is declared twice, a bracket that is never closed).
set -euo pipefail
cd "$(dirname "$0")"
stop() { echo "build.sh stopped: $*" >&2; exit 1; }

# the files of one folder in the order of its order.txt -> LIST
listed() {   # folder, ending, how the first line of a file begins
  local dir="src/$1" end="$2" open="$3" f names all wrong
  [ -f "$dir/order.txt" ] || stop "$dir/order.txt is missing"
  names=(); while IFS= read -r f; do names+=("$f"); done < <(sed 's/\r$//; s/#.*//; s/[[:space:]]*$//; /^$/d' "$dir/order.txt")
  [ ${#names[@]} -gt 0 ] || stop "$dir/order.txt is empty"
  LIST=()
  for f in "${names[@]}"; do [ -f "$dir/$f" ] || stop "$dir/$f is listed in order.txt, but there is no such file"; LIST+=("$dir/$f"); done
  wrong=$(printf '%s\n' "${names[@]}" | sort | uniq -d)
  [ -z "$wrong" ] || stop "listed twice in $dir/order.txt:" $wrong
  all=$(cd "$dir" && find . -type f ! -name order.txt | sed 's|^\./||' | sort)
  wrong=$(comm -23 <(echo "$all") <(printf '%s\n' "${names[@]}" | sort))
  [ -z "$wrong" ] || stop "not listed in $dir/order.txt:" $wrong
  # every file begins with one line that says what is in it, so the joined files can be read as well
  wrong=$(awk -v dir="$dir/" -v open="$open" 'FNR == 1 && index($0, open " " substr(FILENAME, length(dir) + 1) ": ") != 1 { print FILENAME }' "${LIST[@]}")
  [ -z "$wrong" ] || stop "the first line has to be \"$open NAME$end: what is in it\" in:" $wrong
}

CR=$'\r'; wrong=$(grep -rlU "$CR" src || true); [ -z "$wrong" ] || stop "Windows line ends in:" $wrong
rm -rf dist.new; trap 'rm -rf dist.new' EXIT
mkdir -p dist.new/css dist.new/js dist.new/offline

# awk 1 is like cat, but every file ends with a line end
listed styles .css '/*'
awk 1 "${LIST[@]}" > dist.new/css/style.css

listed js .js '/*'
{
  echo '(function () { "use strict";'   # one function around everything: no name of the game becomes a global one
  awk 1 "${LIST[@]}"
  echo
  echo '})();'
} > dist.new/js/game.js
perl tests/check-script.pl dist.new/js/game.js "${LIST[@]}" || stop "there is a mistake in the script (see above)"

listed pages .html '<!--'
# the addresses of style.css and game.js change with their content, so a browser never mixes old and new files
perl - src/index.html "${LIST[@]}" <<'PERL' || stop "the page could not be put together (see above)"
use strict; use warnings; use Digest::SHA 'sha256_hex';
sub slurp { open my $h, '<:raw', $_[0] or die "$_[0]: $!\n"; local $/; my $t = <$h>; $t =~ s/\n?\z/\n/; $t }
sub version { substr(sha256_hex($_[0]), 0, 10) }
sub spew { open my $h, '>:raw', $_[0] or die "$_[0]: $!\n"; print $h $_[1]; close $h or die "$_[0]: $!\n" }
my ($frame, @pages) = @ARGV; $frame = slurp($frame); my ($css, $js) = (slurp('dist.new/css/style.css'), slurp('dist.new/js/game.js'));
sub put { my ($t, $mark, $what) = @_; my $n = $t =~ s/^<!-- put here: $mark -->\n/$what/mg; die "src/index.html needs the line <!-- put here: $mark --> exactly once\n" unless $n && $n == 1; $t }
my $page = put($frame, 'pages', join '', map { slurp($_) } @pages);
die "a style sheet or a script must not contain its own end tag\n" if $css =~ m{</style}i || $js =~ m{</script}i;
spew('dist.new/index.html', put(put($page, 'styles', qq(<link rel="stylesheet" href="css/style.css?v=@{[ version($css) ]}">\n)), 'script', qq(<script src="js/game.js?v=@{[ version($js) ]}"></script>\n)));
spew('dist.new/offline/knights-path.html', put(put($page, 'styles', "<style>\n$css</style>\n"), 'script', "<script>\n$js</script>\n"));
PERL

rm -rf dist; mv dist.new dist
echo "built dist/: index.html $(wc -c < dist/index.html), css/style.css $(wc -c < dist/css/style.css), js/game.js $(wc -c < dist/js/game.js) bytes, and offline/knights-path.html"
