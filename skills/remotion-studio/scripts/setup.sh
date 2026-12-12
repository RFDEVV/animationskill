#!/usr/bin/env bash
# Preflight check for remotion-studio. Usage: bash setup.sh [--install]
INSTALL=0; [ "$1" = "--install" ] && INSTALL=1
ok(){ echo "  [ok]   $1"; }
miss(){ echo "  [miss] $1  ->  $2"; MISSING=1; }
MISSING=0
echo "Checking tools..."
if command -v node >/dev/null; then
  V=$(node -v | sed 's/v//; s/\..*//'); [ "$V" -ge 18 ] && ok "node $(node -v)" || miss "node >= 18 (have $(node -v))" "install Node 20 LTS"
else miss "node" "install Node 20 LTS from nodejs.org"; fi
command -v npm >/dev/null && ok "npm" || miss "npm" "comes with Node"
command -v ffmpeg >/dev/null && ok "ffmpeg" || miss "ffmpeg" "apt install ffmpeg | brew install ffmpeg | winget install ffmpeg"
command -v ffprobe >/dev/null && ok "ffprobe" || miss "ffprobe" "comes with ffmpeg"
command -v python3 >/dev/null && ok "python3 $(python3 -V 2>&1 | cut -d' ' -f2)" || miss "python3" "install Python 3.9+"
command -v yt-dlp >/dev/null && ok "yt-dlp (reference downloads)" || miss "yt-dlp" "pip install -U yt-dlp"
for m in edge_tts PIL numpy; do
  python3 -c "import $m" 2>/dev/null && ok "python: $m" || miss "python: $m" "pip install $( [ $m = edge_tts ] && echo edge-tts || ([ $m = PIL ] && echo pillow || echo $m))"
done
python3 -c "import faster_whisper" 2>/dev/null && ok "python: faster-whisper (alignment)" || echo "  [opt]  faster-whisper  ->  pip install faster-whisper   (needed for non-TTS audio alignment)"
python3 -c "import skimage" 2>/dev/null && ok "python: scikit-image (SSIM)" || echo "  [opt]  scikit-image  ->  pip install scikit-image   (better compare score)"
node -e "require.resolve('playwright')" 2>/dev/null && ok "playwright (website capture)" || echo "  [opt]  playwright  ->  npm i playwright && npx playwright install chromium"
[ -n "$ELEVENLABS_API_KEY" ] && ok "ELEVENLABS_API_KEY set (optional)" || echo "  [opt]  ELEVENLABS_API_KEY not set (ElevenLabs is optional)"
if [ $INSTALL = 1 ]; then
  echo "Installing python packages..."
  pip install -U edge-tts pillow numpy yt-dlp scikit-image faster-whisper --break-system-packages 2>/dev/null || pip install -U edge-tts pillow numpy yt-dlp scikit-image faster-whisper
  echo "Installing playwright..."
  npm i --no-save playwright && npx playwright install chromium
fi
[ $MISSING = 1 ] && echo "Some required tools are missing. Re-run with --install for python/playwright parts." || echo "All required tools found."
