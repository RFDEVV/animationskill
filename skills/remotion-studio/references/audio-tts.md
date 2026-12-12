# Audio: TTS, ElevenLabs, music, SFX

## Free TTS (default): Edge-TTS
```
pip install edge-tts
python scripts/tts_edge.py --text-file public/script.txt --voice female --out public/audio/narration.mp3 --captions public/audio/captions.json
python scripts/tts_edge.py --list-voices id
```
- Female Indonesian: `id-ID-GadisNeural`. Male: `id-ID-ArdiNeural`. English examples: `en-US-AriaNeural`, `en-US-GuyNeural`.
- `--rate +10%` speeds up, `--pitch +2Hz` raises, `--volume +0%`. Energetic ads: rate +8% to +15%.
- Edge-TTS needs internet access to Microsoft's service. If the network is blocked, tell the user and use the manual route.

### Text preparation (Indonesian)
Edge reads digits and symbols literally, so normalize first (the script does basic cases; review the result):
- "Rp 50.000" -> "lima puluh ribu rupiah"; "17:00" -> "pukul tujuh belas"; "2x" -> "dua kali"; "%" -> "persen"; URLs -> say "titik" ("tokokopi titik id").
- Write brand names phonetically if mispronounced ("Shopee" -> "Shopi").
- Use commas and periods to create breathing pauses; use `...` sparingly.

## ElevenLabs (optional)
Only when the user provided `ELEVENLABS_API_KEY` or an ElevenLabs MCP is connected. Otherwise stay on Edge-TTS and do not ask repeatedly.
- API route: `python scripts/tts_elevenlabs.py --voice-id <ID> --text-file script.txt` (returns mp3 + word captions). Model default `eleven_multilingual_v2`, supports Indonesian.
- MCP route: call the MCP's text-to-speech tool, save the mp3 into `public/audio/`, then `python scripts/transcribe_align.py public/audio/narration.mp3 --lang id --script script.txt`.
- Never print or store the API key in project files.

## Manual route
User provides recorded voice: place in `public/audio/narration.mp3`, run `transcribe_align.py`.

## Music, ducking, loudness
```
bash scripts/make_sfx.sh public/audio            # whoosh.wav, hit.wav, pop.wav, riser.wav
bash scripts/mix_audio.sh --narration public/audio/narration.mp3 --music public/audio/music.mp3 --out public/audio/mix.mp3
```
Mix: music about -22 dB under narration with sidechain ducking, final loudness -16 LUFS (social standard), true peak -1.5 dB. Use `mix.mp3` as the single audio track and keep `captions.json` timed to the narration (same start offset, so mix must not trim the start).

SFX placement is done in `project.json` (`audio.sfx[]`) and is fps independent.
