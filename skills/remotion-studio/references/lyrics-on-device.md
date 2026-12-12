# Lyrics on a device (song video with synced lyrics)

Use when the user sends a song (link, mp3 or mp4) and wants lyrics that follow the music on a phone, tablet, laptop or PC screen.

1. **Intake** (link or file): `python ../media-intake/scripts/ingest.py "<link|file>" --out work/intake --clip 0:00-0:35 --lang id`
   Result: `audio.mp3`, `lyrics.lines.json`, `lyrics.words.json`. If the lyrics source is `whisper`, show a few lines to the user and fix spelling by passing their text with `--lyrics lyrics.txt`.
2. Copy `audio.mp3` to `public/audio/narration.mp3` (it is the song, not a voice) and the two json files to `public/audio/`. Turn the generic `subtitles` off (`"enabled": false`), lyrics are shown in the device.
3. `project.json` scene:
```json
{ "id": "lyr", "type": "lyrics", "startSec": 0, "durationSec": 35,
  "lines": "audio/lyrics.lines.json", "words": "audio/lyrics.words.json",
  "device": "tablet", "style": "plain", "title": "Judul Lagu", "artist": "Penyanyi" }
```
   `device`: `phone | tablet | laptop | desktop`. `style`: `plain` (big glowing karaoke lines) or `vscode` (lyrics as code, blinking cursor). Shift timing with `offsetMs` if the clip was trimmed.
4. Background: pick a theme (`neon`, `sunset`, `mint`, `gold`) or `meta.colors`; add a hook scene only if the user wants the first 10 seconds as a title card.
5. Render HD: `bash scripts/render.sh out/lyrics.mp4 --aspect 9:16 --res 1080p --fps 60` (use `--res 1440p` for sharper edges on laptop/PC frames).
6. Caption and schedule with `/autopost`.

For the 3D curved-OLED VS Code look with neon cursor and reactive backgrounds, use `/lyricsenrai` (Mode A) instead; it accepts the same intake output.

Credit the song artist in the caption. Lyrics come from the user, a lyrics lookup or transcription; never type them from memory.
