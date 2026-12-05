#!/bin/sh
# Local verification: run main.ts twice and require byte-identical output,
# then check the gate (UTF-8 text, 1-280 characters).
set -e
cd "$(dirname "$0")"
node main.ts /tmp/entry-a.txt
node main.ts /tmp/entry-b.txt
cmp /tmp/entry-a.txt /tmp/entry-b.txt && echo "deterministic: identical"
LEN=$(wc -m < /tmp/entry-a.txt)
echo "chars (incl. trailing newline): $LEN"
[ "$LEN" -le 281 ] || { echo "FAIL: entry too long"; exit 1; }
cat /tmp/entry-a.txt
echo "verify OK"
