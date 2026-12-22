#!/bin/sh
# Setter stillbildene til én eller flere videoer sammen til kontaktark. Bruk: sh ark.sh ut.png 02 03 …
ut=$1; shift; cd "$(dirname "$0")/.."; i=0; inn=""; rad=""
for n in "$@"; do ffmpeg -v error -y -pattern_type glob -i "video-$n/out/still-*.png" -vf "scale=280:-1,tile=7x2:color=gray" -frames:v 1 "${TMPDIR:-/tmp}/rad-$n.png"; inn="$inn -i ${TMPDIR:-/tmp}/rad-$n.png"; i=$((i+1)); done
if [ $i -gt 1 ]; then ffmpeg -v error -y $inn -filter_complex "vstack=$i" "$ut"; else cp "${TMPDIR:-/tmp}/rad-$1.png" "$ut"; fi
