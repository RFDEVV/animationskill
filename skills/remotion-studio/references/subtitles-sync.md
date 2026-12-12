# Transcript + subtitles synced to the narrator

Captions are a first-class layer, always under the narration (bottom area), word-synced like karaoke.

## Data format (`public/audio/captions.json`)
```json
[ { "text": "Halo", "startMs": 120, "endMs": 480 }, { "text": "semuanya", "startMs": 480, "endMs": 1010 } ]
```
One entry per spoken word, times in milliseconds from the start of `narration.mp3`.

## Where the timestamps come from (best to fallback)
1. **Edge-TTS WordBoundary events** (`tts_edge.py`): exact because they come from the synthesizer.
2. **ElevenLabs `with-timestamps`** (`tts_elevenlabs.py`): character times grouped into words.
3. **Whisper alignment** (`transcribe_align.py`): for user-supplied audio, ElevenLabs MCP audio, or reference-video audio. Pass `--script script.txt` to replace misheard words with the correct script words while keeping Whisper's timing.

Never hand-type timestamps. If the audio changes, regenerate captions.

## Styles (`subtitles.style`)
- `karaoke`: page of up to N words, active word gets accent color + scale + pill background, spoken words stay white, upcoming words dim.
- `pop`: words pop in one by one with spring scale (TikTok look).
- `glow`: neon glow on the active word, good for dark themes.

Settings: `maxWordsPerPage` (3-5 for vertical, 6-8 for horizontal), `position` (`lower` | `center` | `upper`), `fontSize` (auto from frame size), uppercase on/off.

## Design checklist
- Font weight 800-900, stroke or shadow for readability on any background, max 2 lines.
- Keep inside safe area; on 9:16 sit at about 68-78% of the height, never on top of the TikTok UI.
- Active word color from the theme accent; do not use more than 2 highlight colors.
- Contrast check: view a still over the brightest and darkest scene.
- Sync check: render a still at the start of 3 random words and confirm the highlighted word is the spoken one (compare against `captions.json`).

## Offset fixes
If narration starts later in the timeline, wrap captions and audio in the same `<Sequence from=...>`; never shift only one. If sync drifts over time, the audio was re-encoded at a different sample rate; re-run alignment on the final audio file.
