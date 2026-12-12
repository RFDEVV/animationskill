#!/usr/bin/env bash
# Usage: bash download_reference.sh <url> [out-dir]   (needs yt-dlp)
set -e
URL="$1"; OUT="${2:-ref}"
[ -z "$URL" ] && { echo "Usage: download_reference.sh <url> [out-dir]"; exit 1; }
command -v yt-dlp >/dev/null || { echo "yt-dlp missing: pip install -U yt-dlp"; exit 1; }
mkdir -p "$OUT"
yt-dlp -f "bv*+ba/b" --merge-output-format mp4 --write-info-json --no-playlist \
  -o "$OUT/source.%(ext)s" "$URL"
echo "Saved to $OUT/source.mp4 (+ source.info.json with title, description, music, uploader)"
