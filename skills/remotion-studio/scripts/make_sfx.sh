#!/usr/bin/env bash
# Procedural sound effects, no downloads. Usage: bash make_sfx.sh [out-dir]
set -e
OUT="${1:-public/audio}"; mkdir -p "$OUT"
q="-hide_banner -loglevel error -y"
ffmpeg $q -f lavfi -i "anoisesrc=d=0.7:c=pink:a=0.6" -af "highpass=f=250,lowpass=f=7000,afade=t=in:d=0.3,afade=t=out:st=0.3:d=0.4,volume=2" "$OUT/whoosh.wav"
ffmpeg $q -f lavfi -i "aevalsrc='0.9*sin(2*PI*(140*t-120*t*t))*exp(-4*t)':d=0.7" -af "acompressor,volume=2" "$OUT/hit.wav"
ffmpeg $q -f lavfi -i "aevalsrc='0.6*sin(2*PI*(700+900*t)*t)*exp(-30*t)':d=0.15" "$OUT/pop.wav"
ffmpeg $q -f lavfi -i "aevalsrc='0.5*sin(2*PI*(180*t+260*t*t))':d=2" -af "afade=t=in:d=1.8,afade=t=out:st=1.85:d=0.15" "$OUT/riser.wav"
ls -1 "$OUT"/*.wav
