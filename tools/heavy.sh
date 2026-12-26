#!/bin/sh
# usage: tools/heavy.sh <command>   (one long CPU job at a time: film rendering, voice making, big simulations)
exec flock /tmp/nt-heavy.lock nice -n 5 "$@"
