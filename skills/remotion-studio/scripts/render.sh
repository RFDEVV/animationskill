#!/usr/bin/env bash
# Render the Main composition. Run inside the Remotion project.
# Usage:
#   bash scripts/render.sh out/final.mp4 [--aspect 9:16|16:9|1:1|4:5] [--res 480p|720p|1080p|1440p|2160p] [--fps 30|60|120]
#                          [--crf 18] [--codec h264|h265|prores] [--concurrency N] [--draft]
#   bash scripts/render.sh out/dir --matrix "9:16@1080p@30,16:9@1080p@60"
set -e
OUT="$1"; shift || true
[ -z "$OUT" ] && { sed -n '2,8p' "$0"; exit 1; }
ASPECT=""; RES=""; FPS=""; CRF=18; CODEC=h264; CONC=""; MATRIX=""
while [ $# -gt 0 ]; do case "$1" in
  --aspect) ASPECT="$2"; shift 2;; --res) RES="$2"; shift 2;; --fps) FPS="$2"; shift 2;;
  --crf) CRF="$2"; shift 2;; --codec) CODEC="$2"; shift 2;; --concurrency) CONC="--concurrency=$2"; shift 2;;
  --draft) RES=720p; FPS=30; CRF=28; shift;; --matrix) MATRIX="$2"; shift 2;;
  *) echo "unknown arg $1"; exit 1;; esac; done
mkdir -p out
render_one(){ # aspect res fps file
  local A="$1" R="$2" F="$3" FILE="$4" P="out/props-$$.json" ARGS=""
  printf '{' > "$P"; local first=1
  [ -n "$A" ] && { printf '"aspect":"%s"' "$A" >> "$P"; first=0; }
  [ -n "$R" ] && { [ $first = 0 ] && printf ',' >> "$P"; printf '"resolution":"%s"' "$R" >> "$P"; first=0; }
  [ -n "$F" ] && { [ $first = 0 ] && printf ',' >> "$P"; printf '"fps":%s' "$F" >> "$P"; }
  printf '}' >> "$P"
  [ "$CODEC" = prores ] && ARGS="--codec=prores" || ARGS="--codec=$CODEC --crf=$CRF"
  echo ">> render $FILE  (aspect=${A:-default} res=${R:-default} fps=${F:-default})"
  npx remotion render src/index.ts Main "$FILE" --props="$P" $ARGS $CONC
  rm -f "$P"
}
if [ -n "$MATRIX" ]; then
  mkdir -p "$OUT"
  IFS=',' read -ra ITEMS <<< "$MATRIX"
  for it in "${ITEMS[@]}"; do IFS='@' read -r a r f <<< "$it"
    render_one "$a" "$r" "$f" "$OUT/video-${a/:/x}-$r-${f}fps.mp4"; done
else
  render_one "$ASPECT" "$RES" "$FPS" "$OUT"
fi
