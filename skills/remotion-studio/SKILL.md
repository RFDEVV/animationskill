---
name: remotion-studio
description: >-
  Full Remotion (React) video studio by RFDEVV (rfdevv.com). Clone/recreate a video from a
  reference file or TikTok/Reels/Shorts link, make a promo or tutorial video from any website URL
  inside realistic Phone/Laptop/Desktop hardware mockups, build a video from a script with crisp
  SVG icons, optional humor & jumpscare pattern-interrupt gags, detailed 3D/cartoon scene rules,
  interactive voice selection (Free Edge-TTS, ElevenLabs MCP/API, or manual audio), word-synced
  karaoke subtitles, and 30/60/120 fps renders. Invoke with /remotion-studio or whenever the user
  asks to create/clone/promo/review a programmatic video.
---

# Remotion Studio Pro — by RFDEVV (`rfdevv.com`)

One modular studio skill, four core modes, authentic hardware frames (`phone` | `laptop` | `desktop`), SVG iconography, comedic/jumpscare timing, and a strict 3D/world detail standard.

## Mandatory Voiceover Intake Gate (Ask Before Generating Audio)

Whenever the video needs spoken narration and the user has **not** explicitly specified a voice source yet, ask once cleanly (using `ask_question` or a 1-line prompt) which audio source they want:
1. **Free Built-in TTS (Edge-TTS, Recommended)** — Indonesian (`id-ID-GadisNeural` female / `id-ID-ArdiNeural` male) or English, zero API cost.
2. **ElevenLabs (MCP or API Key)** — uses a connected ElevenLabs MCP tool or `ELEVENLABS_API_KEY` (`tts_elevenlabs.py`), aligned to exact word timestamps.
3. **Manual Audio Upload** — user supplies their own `.mp3`/`.wav` recording, aligned automatically with `transcribe_align.py`.

Also ask/check background audio preference: procedural copyright-free BGM (`scripts/make_bgm.py`), user MP3, or narration + SFX only.

## Pick the mode

| User says (examples) | Mode | Read first |
|---|---|---|
| "Tiru video ini persis" + file / TikTok / IG / YouTube link | `clone` | `references/workflow-clone-video.md` |
| "Iklanin / tutorial website ini" + URL | `website` | `references/workflow-website-promo.md`, `references/device-mockups.md` |
| "Buat video dari skrip ini" + script text | `script` | `references/workflow-script-to-video.md` |
| "Video lirik lagu ini" + link / mp3 / mp4 | `lyrics` | `references/lyrics-on-device.md`, `references/device-mockups.md` |
| Only voice, subtitles, SFX, or BGM edit | `audio` | `references/audio-tts.md`, `references/subtitles-sync.md` |

Always read `references/remotion-core-rules.md` once per session and `references/hook-first-10s.md` for every video > 10 s.
- If showing web UI on Phone, Laptop, or PC: read `references/device-mockups.md` and use `DeviceMockup.tsx` (`device: "phone" | "tablet" | "laptop" | "desktop"`).
- If adding comedy, meme beats, or sudden **jumpscares**: read `references/humor-and-jumpscare.md` and use `GagOverlay.tsx` + `jumpscare.wav` / `scratch.wav`.
- If rendering Three.js 3D characters, cities, houses, rooms, or cartoons: read `references/3d-world-detail-rules.md`.

## Non-negotiable defaults

1. **Hook (first 10 seconds):** pattern interrupt in < 1 s, bold claim by 3 s, real visual proof by 6 s, escalation/humor beat, open loop + riser by 10 s.
2. **Crisp SVG Icons over bare emojis:** Use `SvgIcon.tsx` for UI badges, audio/mute indicators, and feature callouts so icons render identically across Windows, macOS, and Linux.
3. **Authentic Device Hardware:** Use `DeviceMockup.tsx` (`phone`, `tablet`, `laptop`, `desktop`) with real Playwright captures (`capture_website.mjs`) — never plain flat boxes.
4. **Word-synced Subtitles:** Derived strictly from word timestamps (`captions.json`), positioned inside safe zones (`useSafeArea()`), high contrast.
5. **Verify before delivering:** Render key stills across hook, feature steps, gags, and CTA; inspect every image directly (`read_file`) before full MP4 render.
6. **Attribution & Honesty:** Credit the user/creator logo & brand when provided. Never fabricate site claims, prices, or user metrics.

## Shared pipeline

```
0. preflight   bash scripts/setup.sh            (checks node, ffmpeg, python, yt-dlp, edge-tts, playwright)
1. project     bash scripts/new_project.sh my-video
2. gather      capture_website.mjs / download_reference.sh / parse script
3. audio       Voice Choice -> tts_edge.py / ElevenLabs / transcribe_align.py + make_sfx.py + make_bgm.py
4. build       Author project.json + scenes (DeviceMockup, SvgIcon, GagOverlay, Subtitles)
5. check       npx remotion still ... at key frames -> view via read_file -> fix any overlap
6. render      npx remotion render ... --codec=h264 --crf=18 (1080p/1440p/4K at 30/60/120 fps)
```

---

## Input: link or file (all modes)

The user may send a **video/music link** (TikTok, Instagram, YouTube, X, ...) or an uploaded `.mp4` / `.mp3` instead of describing things. Always start with the shared intake step, never ask the user to download or convert anything first:

```
python <skills-dir>/media-intake/scripts/ingest.py "<link-or-file>" --out work/intake [--clip 0:30-1:05] [--lang id]
```

It produces `audio.mp3`, the song title/artist, and word-timed lyrics (`lyrics.words.json`, `lyrics.lines.json`) in `intake.json`. Use those files directly. To recreate a reference look with the user's own name/logo/text, hand over to `/tiru`; to caption and schedule the finished video, use `/autopost`.
