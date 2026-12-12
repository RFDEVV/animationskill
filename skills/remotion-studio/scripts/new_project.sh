#!/usr/bin/env bash
# Usage: bash new_project.sh <project-dir>
set -e
[ -z "$1" ] && { echo "Usage: new_project.sh <project-dir>"; exit 1; }
HERE="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$1"
[ -e "$DEST" ] && { echo "$DEST already exists"; exit 1; }
mkdir -p "$DEST"
cp -R "$HERE/templates/remotion-base/." "$DEST/"
mkdir -p "$DEST/scripts" && cp "$HERE"/scripts/*.sh "$HERE"/scripts/*.py "$HERE"/scripts/*.mjs "$DEST/scripts/" 2>/dev/null || true
cd "$DEST"
npm install --save-exact react@18.3.1 react-dom@18.3.1 remotion@latest @remotion/cli@latest @remotion/media-utils@latest @remotion/google-fonts@latest
npm install --save-dev typescript @types/react@18 @types/react-dom@18
echo "Project ready in $DEST. Next: edit public/project.json, then: npx remotion studio"
