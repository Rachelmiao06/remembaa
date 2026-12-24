#!/bin/zsh
# The installed web app and its reminders, against `node web-app/local.mjs 3231` started with TEST_PUSH_ORIGIN=http://127.0.0.1:3239.
# usage: scripts/browser-checks/run-web.sh http://127.0.0.1:3231
cd ${0:a:h}; mkdir -p out; export BASE=${1:?address}; bad=0; p=()
for f in install push reread touch; do perl -e 'alarm 120; exec @ARGV' node $f.mjs > out/$f.log 2>&1 & p+=$!; done
for i in $p; do wait $i || bad=1; done
for f in install push reread touch; do echo "$f: $(tail -1 out/$f.log)"; grep -E "FAIL|Error" out/$f.log | cut -c1-300; done; exit $bad
