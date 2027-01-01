#!/usr/bin/perl
# old-page.pl OLD    prints the page of the time when the whole game was one html file (for same-as-before.sh and same-pictures.sh).
#   OLD is such a page, or the src/ folder with the numbered parts it was joined from: then they are joined exactly as the build of that time did it.
use strict; use warnings; binmode STDOUT;
my $old = shift // die "old-page.pl needs a page or a src/ folder\n";
sub slurp { open my $h, '<:raw', $_[0] or die "old-page: cannot read $_[0]: $!\n"; local $/; my $t = <$h>; defined $t ? $t : '' }
if (!-d $old) { print slurp($old); exit }
opendir my $d, $old or die "old-page: $old: $!\n"; my @f = sort grep { -f "$old/$_" } readdir $d;
print "<!doctype html>\n", qq(<html lang="en"><head><meta charset="utf-8">\n);
print qq(<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">\n);
print qq(<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">\n);
print qq(<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Knight&#39;s Path">\n);
print qq(<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M14 1h1v2L8 10l1 1-1 1-1-1-2 2 1 1-1 1-3-3 1-1 1 1 2-2-1-1 1-1 1 1z' fill='%23c9cfd2' stroke='%233a3024' stroke-width='.6'/%3E%3C/svg%3E">\n);
print "</head><body>\n", (map { slurp("$old/$_") } grep { /^0.*\.html$/ } @f), "<script>\n(function () { \"use strict\";\n";
print slurp("$old/$_"), "\n" for '05-firebase-config.js', '10-config.js', '20-audio.js', (grep { /^3.*\.js$/ } @f), (grep { /^4.*\.js$/ } @f), (grep { /^5.*\.js$/ } @f);
print "})();\n</script>\n</body></html>\n";
