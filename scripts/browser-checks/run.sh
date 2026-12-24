#!/bin/zsh
# Every browser walk-through against a running production build, in groups so the machine is not overloaded.
# usage: scripts/browser-checks/run.sh http://127.0.0.1:3221   (never the owner's own preview address)
cd ${0:a:h}; mkdir -p out; export BASE=${1:?address} CODE=768990016042
all=(entry data fix journeys search combo2 scan redesign panel v2 time a11y photo kinds amount change setup reread touch dose sticker bedtime); bad=0
r(){ perl -e 'alarm 120; exec @ARGV' node $1.mjs > out/$1.log 2>&1; local x=$?; echo -n "$1 $x · "; return $x }
for g in "entry data fix" "journeys search combo2" "scan redesign panel" "v2 time a11y" "photo kinds amount" "change setup" "reread touch dose" "sticker" "bedtime"; do p=(); for f in ${=g}; do r $f & p+=$!; done; for i in $p; do wait $i || bad=1; done; done; echo
for f in $all; do grep -HE "FAIL|[Tt]imeout|WIDE|violations" out/$f.log | cut -c1-300; done; exit $bad
