#!/usr/bin/env bash
# same-as-before.sh OLD [--comments-may-differ]
#
# Is the game still the one it was before its files were split up? OLD is either
#   - the src/ folder of the time when the game was joined from numbered parts (00-page.html ... 51-screens.js), or
#   - a finished page of that time (one html file, for example:  git show COMMIT:index.html > /tmp/old.html).
# Compared are, byte for byte: the script, the styles and the page markup (always without the first line of each file, which is new),
# the tags in the head, and whether dist/ is made of exactly these files.
# With --comments-may-differ it is also good enough when only comments are different.
set -euo pipefail
[ $# -ge 1 ] || { sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'; exit 2; }
OLD="$1"; [ -e "$OLD" ] || { echo "same-as-before.sh: there is no $OLD" >&2; exit 1; }
[ -d "$OLD" ] && OLD="$(cd "$OLD" && pwd)" || OLD="$(cd "$(dirname "$OLD")" && pwd)/$(basename "$OLD")"
cd "$(dirname "$0")/.."
[ -f dist/js/game.js ] || bash build.sh
perl - "$OLD" "${2:-}" <<'PERL'
use strict; use warnings; use Digest::SHA 'sha256_hex'; use File::Temp 'tempfile';
my ($OLD, $mode) = @ARGV; my $soft = $mode eq '--comments-may-differ'; my ($bad, $only_comments) = (0, 0);
sub slurp { open my $h, '<:raw', $_[0] or die "same-as-before: cannot read $_[0]: $!\n"; local $/; my $t = <$h>; defined $t ? $t : '' }
sub num { my $n = reverse $_[0]; $n =~ s/(\d{3})(?=\d)/$1 /g; scalar reverse $n }

# ----- the old page, taken apart
my $old = do { open my $h, "-|:raw", "perl", "tests/old-page.pl", $OLD or die; local $/; <$h> }; exit 1 if !defined $old || !length $old;
my ($front, $script) = $old =~ m{\A(.*?)^<script>\n\(function \(\) \{ "use strict";\n(.*)^\}\)\(\);\n</script>\n}ms or die "same-as-before: $OLD does not look like a page or a src/ folder of the old game\n";
my $css = ''; $front =~ s{^<style>\n(.*?)^</style>\n}{ $css .= $1; '' }gmse;
my $at = index($front, '<canvas id="game"'); my ($head, $body) = (substr($front, 0, $at), substr($front, $at));

# ----- the new files, in the order of their order.txt, without their first lines
sub listed { my $dir = shift; my $o = slurp("src/$dir/order.txt"); $o =~ s/#.*//mg; grep { length } map { s/^\s+|\s+$//gr } split /\n/, $o }
sub joined { my ($dir, $first) = @_; join '', map { my $t = slurp("src/$dir/$_"); $t =~ s/\A[^\n]*\n// unless $first; $t } listed($dir) }
my $frame = slurp('src/index.html'); my ($canvases) = $frame =~ m{<body>\n(.*?)<!-- put here: pages -->}s; my ($newhead) = $frame =~ m{<head>\n(.*?)</head>}s;

sub code { my ($t, $kind) = @_;   # without comments
  if ($kind eq 'js') { my ($h, $f) = tempfile(UNLINK => 1); binmode $h; print $h $t; close $h; my $c = qx(perl tests/check-script.pl --code "$f"); die "same-as-before: the script could not be read\n" if $?; return $c }
  $kind eq 'css' ? $t =~ s{/\*.*?\*/}{}gs : $t =~ s{<!--.*?-->}{}gs; $t =~ s/[ \t]+$//mg; $t =~ s/\n{2,}/\n/g; $t }
sub same { my ($what, $x, $y, $kind) = @_;
  if ($x eq $y) { printf "  same    %-34s %s bytes, byte for byte    sha256 %s\n", $what, num(length $x), substr(sha256_hex($x), 0, 16); return }
  my $c = $kind && code($x, $kind) eq code($y, $kind); if ($c) { $only_comments++; printf "  %s %-34s the same, apart from comments\n", $soft ? 'same   ' : 'DIFFERS', $what; $bad++ unless $soft }
  else { $bad++; printf "  DIFFERS %-34s old %s bytes, new %s bytes\n", $what, num(length $x), num(length $y) }
  my @x = split /^/, $x; my @y = split /^/, $y; my $i = 0; $i++ while $i < @x && $i < @y && $x[$i] eq $y[$i];
  printf "          first difference in line %d:\n            old: %s\n            new: %s\n", $i + 1, map { my $l = defined $_->[$i] ? $_->[$i] : '(the end)'; chomp $l; substr($l, 0, 150) } \@x, \@y unless $c && $soft }

print "Compared with $OLD\n";
same('the script (src/js)', $script, joined('js') . "\n", 'js');
same('the styles (src/styles)', $css, joined('styles'), 'css');
same('the pages (src/pages, canvases)', $body, $canvases . joined('pages'), 'html');
my $tags = sub { my @t = $_[0] =~ m{(<title>.*?</title>|<(?:meta|link)\b[^>]*>)}gs; @t }; my @o = $tags->($head); my @n = $tags->($newhead); my (%o, %n); $o{$_}++ for @o; $n{$_}++ for @n;
my @less = grep { !$n{$_} } sort keys %o; my @more = grep { !$o{$_} } sort keys %n;
if (@less || @more) { $bad++; print "  DIFFERS the tags in the head\n", map({ "            only old: $_\n" } @less), map({ "            only new: $_\n" } @more) } else { printf "  same    %-34s %d different tags, now all inside <head>\n", 'the head of the page', scalar keys %n }

# ----- dist/ is made of these files and of nothing else
my ($djs, $dcss, $dpage, $doff) = map { slurp("dist/$_") } 'js/game.js', 'css/style.css', 'index.html', 'offline/knights-path.html'; my ($js1, $css1) = ("(function () { \"use strict\";\n" . joined('js', 1) . "\n})();\n", joined('styles', 1));
my $site = $frame; my $off = $frame; my $pages = joined('pages', 1); my ($vj, $vc) = map { substr(sha256_hex($_), 0, 10) } $djs, $dcss;
for ([\$site, qq(<link rel="stylesheet" href="css/style.css?v=$vc">\n), qq(<script src="js/game.js?v=$vj"></script>\n)], [\$off, "<style>\n$css1</style>\n", "<script>\n$js1</script>\n"]) { my ($t, $c, $j) = @$_; my %put = (pages => $pages, styles => $c, script => $j); $$t =~ s/^<!-- put here: (\w+) -->\n/$put{$1}/mg }
my @w = grep { $_ } ($djs ne $js1 && 'js/game.js'), ($dcss ne $css1 && 'css/style.css'), ($dpage ne $site && 'index.html'), ($doff ne $off && 'offline/knights-path.html');
if (@w) { $bad++; print "  DIFFERS dist/ is not made of these files: @w (run build.sh first)\n" } else { printf "  same    %-34s index.html, css/style.css?v=%s, js/game.js?v=%s and the offline page\n", 'dist/ is made of these files', $vc, $vj }
print $bad ? "NOT the same as before.\n" : $only_comments ? "The game is the same as before; only comments are different.\n" : "The game is the same as before, byte for byte.\n"; exit($bad ? 1 : 0);
PERL
