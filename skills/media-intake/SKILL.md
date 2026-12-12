---
name: media-intake
description: >-
  Universal input step for EVERY RFDEVV skill (/remotion-studio, /lyricsenrai, /tiru, /vidioapi, /captions, /roblox3d, ...).
  Accepts a video/music LINK (TikTok, Instagram, YouTube, X, Facebook, SoundCloud, ...) or an uploaded .mp4/.mov/.mkv/.webm/.mp3/.wav/.m4a
  and automatically produces: downloaded video, clean audio (mp3 + 16 kHz wav), song title/artist guess, word-timed lyrics or transcript
  (LRC lookup, user lyrics, or Whisper), and an `intake.json` manifest. Use whenever the user sends a link or a media file, says
  "ambil lagunya dari video ini", "pakai lagu dari link ini", "lirik ngikutin lagu", or before any skill needs audio, lyrics or a reference clip.
---

# media-intake: one entry for links and files

All studio skills start here. The user may send **a link**, **an .mp4/.mov**, or **an .mp3/.wav**; the result is always the same folder layout and `intake.json`.

```
python <SKILL_DIR>/scripts/ingest.py "<url-or-file>" --out work/intake [options]
```

Options: `--clip 0:30-1:05` (cut a segment, e.g. the 35 s part TikTok users want) · `--audio-only` · `--lang id|en|auto` · `--lyrics auto|none|<file.lrc|file.txt>` · `--title "Judul" --artist "Penyanyi"` (override the guess) · `--whisper-model small|medium|large-v3` · `--no-transcribe`.

## What it writes

| File | Meaning |
|---|---|
| `source.mp4` | downloaded or copied video (absent for audio-only input) |
| `audio.mp3`, `audio16k.wav` | clean music/voice track (wav is for alignment) |
| `info.json` | raw yt-dlp metadata when the input was a link |
| `lyrics.lines.json` | `[{text,startMs,endMs}]` timed lyric lines (LRC or Whisper) |
| `lyrics.words.json` | `[{text,startMs,endMs}]` word timing (same format as `captions.json`, ready for the Remotion `Subtitles` component and LyricsEnrai) |
| `intake.json` | manifest: paths, duration, `song {title, artist, source}`, `lyrics {source: user|lrclib|whisper|none}` |

## How lyrics are resolved (in order)
1. A `--lyrics` file from the user (`.lrc` has timing; `.txt` is plain and is aligned by Whisper).
2. Online lookup in the free LRCLIB database by artist + title + duration (synced lyrics when available).
3. Whisper transcription of the audio with word timestamps (works for Indonesian and English; accuracy drops on heavy effects or rap).
If a lookup finds plain lyrics only, they are aligned to the audio with Whisper so the words follow the real singing.

Never type lyrics from memory. Lyrics come from the user, a lookup, or transcription, then are used only as timed on-screen text for the user's own video. Song rights belong to the artist; for monetised or ad use the user needs a licence or a platform-cleared sound.

## Agent rules
- If the user sends a link with no instruction, run intake first, then tell them what was found (song, artist, duration, lyrics source) and ask which skill/menu to use.
- If a download fails (private/login/region/robots), ask for the file instead. Do not bypass access controls.
- If the guessed song is wrong, rerun with `--title/--artist` or let the user paste lyrics.
- Pass the produced `audio.mp3` and `lyrics.words.json` to the next skill instead of re-processing.
- Requirements: `ffmpeg`, `yt-dlp` (links), `faster-whisper` (transcribe). Check with `node scripts/doctor.mjs` at the repo root.
