#!/bin/sh
# usage: tools/browser.sh node my-script.mjs   (waits for a free browser slot; two at a time on this machine)
n=$(( $$ % 2 )); exec flock "/tmp/nt-browser-$n.lock" timeout 300 "$@"
