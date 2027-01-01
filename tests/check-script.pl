#!/usr/bin/perl
# check-script.pl GAME.JS FILE...    looks for the mistakes that are easily made when many files share one function:
#   a name that is declared twice in the same place, a bracket that is never closed or does not fit, a text or comment without an end.
#   GAME.JS is the joined script, FILE... are the source files in it, in order: so a message can name the file and the line.
# check-script.pl --code GAME.JS     prints the script without its comments (for tests/same-as-before.sh)
# It is no full check of the language: it reads words, texts, comments and brackets, and that is enough to find those mistakes.
use strict; use warnings;
my $code_only = @ARGV && $ARGV[0] eq '--code' ? shift @ARGV : ''; my ($path, @files) = @ARGV;
open my $h, '<:raw', $path or die "check-script: cannot read $path\n"; my $s = do { local $/; <$h> }; close $h;

my @from; my @wrong; my $code = '';   # @from: [where a file begins, its name], from the first lines of the files
sub place { my ($at) = @_; my $f = $path; my $o = 0; for (@from) { last if $_->[0] > $at; ($o, $f) = @$_ } my $n = 1 + (substr($s, $o, $at - $o) =~ tr/\n//); return "$f:$n" }
sub finish { if (@wrong) { print STDERR "  $_\n" for @wrong[0 .. ($#wrong > 11 ? 11 : $#wrong)]; print STDERR '  ... and ' . (@wrong - 12) . " more\n" if @wrong > 12; exit 1 } }

my %want = map { my $f = $_; (my $n = $f) =~ s{^(?:.*/)?src/js/}{}; ($n => $f) } @files;
my %OPEN = (')' => '(', ']' => '[', '}' => '{'); my %BEFORE = map { $_ => 1 } qw(return typeof case in of delete void throw new else do yield await instanceof);
my @st = ({ ch => '', at => 0, names => {} });   # open brackets, each with the names declared in it
my $prev = ''; my $prev2 = '';                   # the last two things that were not blanks or comments: they tell a division from a pattern
sub name { my ($n, $at, $kind) = @_; my $f = $st[-1]; if ($f->{pattern}) { my $i = $#st; $i-- while $i > 0 && $st[$i]{pattern}; $f = $st[$i] }
  my $old = $f->{names}{$n}; if ($old && !($kind eq 'var' && $old->[1] eq 'var')) { push @wrong, "$n is declared twice: " . place($old->[0]) . ' and ' . place($at) } else { $f->{names}{$n} = [$at, $kind] } }
sub template {   # inside `...` up to its end or the next ${
  my ($at) = @_; $s =~ /\G(?:[^`\\\$]|\\.|\$(?!\{))*/gcs; if ($s =~ /\G`/gc) { $prev2 = $prev; $prev = 'x'; return }
  if ($s =~ /\G\$\{/gc) { push @st, { ch => '${', at => $at, names => {} }; $prev = '('; return } push @wrong, 'a text with ` has no end: ' . place($at); finish() }

pos($s) = 0; my $len = length $s; my $END = $s =~ /^\(function \(\) \{ "use strict";\n/ ? rindex($s, "\n})();") + 1 : 0;   # the end of the function around everything
while (pos($s) < $len) {
  my $at = pos $s; my $f = $st[-1];
  if ($s =~ /\G\s+/gc) { $code .= substr($s, $at, pos($s) - $at) if $code_only; next }
  if ($s =~ m{\G//[^\n]*}gc) { next }
  if ($s =~ m{\G/\*}gc) {
    if ($s !~ m{\G.*?\*/}gcs) { push @wrong, 'a comment has no end: ' . place($at); finish() }
    if (@files && substr($s, $at, 200) =~ m{^/\* ([\w./-]+): } && $want{$1} && ($at == 0 || substr($s, $at - 1, 1) eq "\n")) { push @from, [$at, delete $want{$1}] }
    next;
  }
  if ($s =~ /\G([A-Za-z_\$][\w\$]*)/gc) {
    my $w = $1; my $key = $prev eq '.' || ($prev ne '?' && $s =~ /\G\s*:(?!:)/ && $f->{ch} eq '{' && ($prev eq '{' || $prev eq ','));   # x.name or { name: ... }
    if (!$key) {
      if ($w eq 'const' || $w eq 'let' || $w eq 'var') { $f->{decl} = 'name'; $f->{kind} = $w }
      elsif (($f->{decl} || '') eq 'name') { if ($f->{pattern}) { name($w, $at, $f->{kind}); $f->{decl} = 'init' } else { name($w, $at, $f->{kind}); $f->{decl} = 'init' } }
      elsif (($w eq 'function' || $w eq 'class') && ($prev =~ /^[;{})]?$/ || ($prev eq 'async' && $prev2 =~ /^[;{})]?$/) || $prev eq 'x;')) {
        if ($s =~ /\G(\s*\*?\s*)([A-Za-z_\$][\w\$]*)/) { my ($gap, $n) = ($1, $2); name($n, $at + length($w) + length($gap), 'function') unless $w eq 'class' && $n eq 'extends' }
      }
    }
    $prev2 = $prev; $prev = $BEFORE{$w} ? 'return' : $w eq 'async' ? 'async' : 'x'; $prev = 'x' if $key;
  }
  elsif ($s =~ /\G(?:0[xob][\da-f_]+|(?:\d[\d_]*\.?[\d_]*|\.\d+)(?:e[+-]?\d+)?)n?/gci) { $prev2 = $prev; $prev = 'x' }
  elsif ($s =~ /\G(?:'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")/gcs) { $prev2 = $prev; $prev = 'x' }
  elsif ($s =~ /\G['"]/gc) { push @wrong, 'a text has no end: ' . place($at); finish() }
  elsif ($s =~ /\G`/gc) { template($at) }
  elsif ($s =~ m{\G/}gc) {
    if ($prev =~ /^(?:|[(,=:\[!&|?{};+*%~^<>-]|return)$/) { if ($s !~ m{\G(?:[^/\\\[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+/[a-z]*}gc) { push @wrong, 'a pattern /.../ has no end: ' . place($at); finish() } $prev2 = $prev; $prev = 'x' }
    else { $prev2 = $prev; $prev = '+' }
  }
  elsif ($s =~ /\G([(\[{])/gc) {
    my $c = $1; my $n = { ch => $c, at => $at, names => {} };
    if (($f->{decl} || '') eq 'name' && $c ne '(') { $n->{pattern} = 1; $n->{kind} = $f->{kind}; $n->{decl} = 'name'; }
    push @st, $n; $prev2 = $prev; $prev = $c;
  }
  elsif ($s =~ /\G([)\]}])/gc) {
    my $c = $1; if (@st > 1 && $c eq '}' && $f->{ch} eq '${') { pop @st; template($f->{at}); $code .= substr($s, $at, pos($s) - $at) if $code_only; next }
    if ($END && $at == $END && @st > 3) { push @wrong, "$_->{ch} at " . place($_->{at}) . " is never closed" for @st[3 .. $#st]; finish() }   # the end of the function around everything
    if ($c eq "}" && @st == 3 && $at != $END && $END > 0) { push @wrong, "$c at " . place($at) . " is one bracket too many"; finish() }
    if (@st < 2 || $f->{ch} ne $OPEN{$c}) { push @wrong, "$c at " . place($at) . (@st < 2 ? ' closes nothing' : " does not fit to $f->{ch} at " . place($f->{at})); finish() }
    pop @st; if ($f->{pattern}) { $st[-1]{decl} = 'init' } $prev2 = $prev; $prev = $c;
  }
  elsif ($s =~ /\G(.)/gcs) {
    my $c = $1;
    if ($c eq ';') { $f->{decl} = undef unless $f->{pattern} }
    elsif ($c eq ',') { $f->{decl} = 'name' if ($f->{decl} || '') eq 'init' }
    elsif ($c eq ':' && $f->{pattern}) { $f->{decl} = 'name' }
    elsif ($c eq '=' && $f->{pattern}) { $f->{decl} = 'init' }
    $prev2 = $prev; $prev = $c =~ /[\w.]/ ? $c : $c;
  }
  $code .= substr($s, $at, pos($s) - $at) if $code_only;
}
push @wrong, "$_->{ch} at " . place($_->{at}) . ' is never closed' for reverse @st[1 .. $#st];
if ($code_only) { finish(); $code =~ s/[ \t]+$//mg; $code =~ s/\n{2,}/\n/g; print $code; exit 0 }
push @wrong, "$want{$_} does not begin with a line of its own in the joined script: does the file above it end in the middle of a text or a comment?" for sort keys %want;
finish();
