#!/usr/bin/env bash
# Install the remotion-studio skill for your AI agent(s).
# Usage: bash install.sh --claude | --antigravity | --opencode | --hermes | --all | --path <dir>  [--project]
# --project installs into the current project instead of the global (home) folder.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; NAME="remotion-studio"
SCOPE=global; TARGETS=()
while [ $# -gt 0 ]; do case "$1" in
  --project) SCOPE=project; shift;;
  --claude) TARGETS+=(claude); shift;; --antigravity) TARGETS+=(antigravity); shift;;
  --opencode) TARGETS+=(opencode); shift;; --hermes) TARGETS+=(hermes); shift;;
  --all) TARGETS=(claude antigravity opencode hermes); shift;;
  --path) TARGETS+=("path:$2"); shift 2;;
  *) echo "unknown arg $1"; exit 1;; esac; done
[ ${#TARGETS[@]} -eq 0 ] && { sed -n '2,5p' "$0"; exit 1; }
dest_for(){
  case "$1" in
    claude)      [ $SCOPE = project ] && echo ".claude/skills" || echo "$HOME/.claude/skills";;
    antigravity) [ $SCOPE = project ] && echo ".agents/skills" || echo "$HOME/.gemini/config/skills";;
    opencode)    [ $SCOPE = project ] && echo ".opencode/skills" || echo "$HOME/.config/opencode/skills";;
    hermes)      [ $SCOPE = project ] && echo ".hermes/skills" || echo "$HOME/.hermes/skills";;
    path:*)      echo "${1#path:}";;
  esac; }
for t in "${TARGETS[@]}"; do
  D="$(dest_for "$t")"; mkdir -p "$D"; rm -rf "$D/$NAME"
  cp -R "$HERE" "$D/$NAME"; rm -rf "$D/$NAME/.git"
  echo "installed -> $D/$NAME   ($t)"
done
echo "Next: bash $NAME/scripts/setup.sh   (checks node, ffmpeg, python, yt-dlp, edge-tts)"
echo "If your agent has no skill loader, tell it: 'Read <path>/remotion-studio/SKILL.md and follow it.'"
