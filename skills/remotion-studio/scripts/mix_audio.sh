#!/usr/bin/env bash
# Mix narration + music with ducking and loudness normalization.
# Usage: bash mix_audio.sh --narration n.mp3 --music m.mp3 --out mix.mp3 [--music-gain 0.35]
NARR=""; MUS=""; OUT="mix.mp3"; GAIN="0.35"
while [ $# -gt 0 ]; do case "$1" in
  --narration) NARR="$2"; shift 2;; --music) MUS="$2"; shift 2;;
  --out) OUT="$2"; shift 2;; --music-gain) GAIN="$2"; shift 2;;
  *) echo "unknown arg $1"; exit 1;; esac; done
[ -z "$NARR" ] && { echo "need --narration"; exit 1; }
if [ -z "$MUS" ]; then
  ffmpeg -hide_banner -loglevel error -y -i "$NARR" -af "loudnorm=I=-16:TP=-1.5:LRA=11" "$OUT"
else
  ffmpeg -hide_banner -loglevel error -y -i "$NARR" -stream_loop -1 -i "$MUS" -filter_complex \
  "[0:a]asplit=2[n1][n2];[1:a]volume=${GAIN}[m];[m][n1]sidechaincompress=threshold=0.04:ratio=10:attack=15:release=350[duck];[n2][duck]amix=inputs=2:duration=first:dropout_transition=0[mix];[mix]loudnorm=I=-16:TP=-1.5:LRA=11[a]" \
  -map "[a]" "$OUT"
fi
echo "wrote $OUT"
