# Mode: clone (recreate a reference video as close as possible)

Input: a local video, or a link (TikTok, Instagram, YouTube, X, Facebook, etc.).

## 1. Acquire
```
bash scripts/download_reference.sh "<url>" ref/          # uses yt-dlp
```
If the download fails (private, login, region), ask the user to upload the file. Do not try to bypass access controls.

## 2. Analyze (measure, do not guess)
```
python scripts/analyze_video.py ref/source.mp4 --out ref/analysis
```
Produces `analysis.json` (size, fps, duration, scene cuts, palette per scene), `frames/` (keyframes at every cut plus every 0.5 s), `contact_sheet.jpg`, `audio.wav`, and a transcript with word times if faster-whisper is installed.
Then **look at the frames** (view the contact sheet, then individual frames for each scene). Record:
- Layout: where text/media sit as % of the frame; safe areas; aspect ratio.
- Typography: font family guess (match to a Google Font), weight, size relative to frame height, case, letter spacing, stroke/shadow, colors (use palette values, not eyeballing).
- Motion: entrance type, direction, easing (linear / ease-out / spring/overshoot), duration, stagger; camera zoom or shake; transitions between scenes (cut, slide, zoom, glitch, flash).
- Timing: scene start/end in seconds from `analysis.json`; text change times from the transcript.
- Audio: voice (gender, pace), music mood and BPM, SFX positions. Reuse the original audio only if the user owns it; otherwise regenerate narration with TTS and use licensed/own music.

## 3. Storyboard table (write it to `ref/storyboard.md`)
| # | start-end (s) | visual | text (exact) | font/size/color | motion in/out | transition | audio |
Fill every row from measurements before coding. Confirm unclear rows with the user (max 3 questions).

## 4. Rebuild
- Match the reference **aspect and fps** first (keep the reference's `fps` as default; the user can ask for 60/120).
- Start from `templates/remotion-base`; add or tweak scene components. Put every number (positions, sizes, colors, timings) in `project.json` or component props, not scattered literals.
- Live-action or UGC footage in the reference cannot be generated: create a `video` scene slot with a placeholder and tell the user which clip to supply, or reuse a user-owned clip.

## 5. Verify loop (this is what makes it "same")
```
python scripts/compare_frames.py ref/source.mp4 out/draft.mp4 --times 0.3,1.5,3,5,8 --out out/compare
```
It writes side-by-side images and a similarity score per time (SSIM when scikit-image is installed, otherwise mean absolute difference). View the images. Fix the biggest differences first: position/size, then color, then font, then motion timing. Repeat until layout, colors and timing match closely (aim for SSIM >= 0.85 on graphic frames; footage frames will score lower, which is expected). Also compare 3 mid-transition frames to check easing.

## 6. Deliver
Report: what matches, what differs and why (footage, fonts, music rights), and the render command used.
