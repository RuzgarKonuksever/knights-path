#!/usr/bin/env bash
# nothing-private.sh: the repository is public. This looks through every file that would be published for things that do not belong there:
# folders of a private computer, e-mail addresses, keys and passwords, very large files. publish.sh stops when it finds something.
# Ids of players' accounts are only mentioned: they open nothing, but nobody else needs to know them.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -d .git ]; then git ls-files -co --exclude-standard -z; else find . -type f ! -path './dist/*' ! -path './.git/*' ! -path './tests/browser/shots/*' ! -path './tests/browser/*.txt' ! -path './tests/www/site/*' -print0; fi | perl -0ne '
  BEGIN { @bad = (["a folder of a private computer", qr{\b[A-Za-z]:[\\/]+(?:Users|Project|home)\b|/[a-z]/(?:Users|Project)\b|/home/\w+/}],
      ["an e-mail address", qr{(?<![\w.+-])(?!noreply\@)[A-Za-z0-9][\w.+-]*\@(?!(?i:example)\.(?:com|org)\b)(?!users\.noreply\.github\.com\b)[A-Za-z0-9-]+\.[A-Za-z][\w.-]+}], ["a key or a password", qr{\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_\w+|-----BEGIN [A-Z ]*PRIVATE KEY|"private_key"|\bAKIA[0-9A-Z]{16}\b}], ["a Google key outside of firebase-config.js", qr{\bAIza[\w-]{30,}}]);
    $n = 0; $files = 0 }
  chomp; $f = $_; $f =~ s{^\./}{}; next if $f =~ m{^tests/nothing-private\.sh$}; $files++; if (-s $f > 2_000_000) { print "  $f: ", int((-s $f) / 1000), " KB, too large for the repository\n"; $n++ } next if $f =~ /\.(?:png|jpg|gif|ico)$/;
  { local $/ = "\n"; open $h, "<:raw", $f or next; while ($l = <$h>) {
    for (@bad) { my ($what, $re) = @$_; next if $what =~ /Google/ && $f =~ m{online/firebase-config\.js$}; next if $what =~ /e-mail/ && $f =~ m{^tests/www/net-\w+\.js$}; if ($l =~ /($re)/) { print "  $f:$.: $what: $1\n"; $n++ } }
    if ($f =~ m{^src/} && $l =~ /\x27((?=[A-Za-z]*\d)(?=[A-Z0-9]*[a-z])(?=[a-z0-9]*[A-Z])[A-Za-z0-9]{28})\x27/) { print "  (only a note) $f:$.: the id of an account: $1\n" } } close $h }
  END { if ($n) { print "$n places have to be looked at before this can be published.\n"; exit 1 } print "nothing private in $files files\n" }'
