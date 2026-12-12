---
name: tiru
description: >-
  /tiru = "tiru" menu: recreate a reference video as closely as possible, then swap the content (name, brand, text, logo, icon, images,
  colours, song, voice, device) so the result looks the same but is about the user's own thing. Input is a video/TikTok/Reels/Shorts LINK
  or an uploaded .mp4/.mp3. Works for website promos, coding-lyric edits (hands over to /lyricsenrai), phone/tablet/laptop/PC mockup videos,
  kinetic-text and caption styles, and script videos. Use for "tiru video ini", "bikin sama persis tapi ganti nama/logo", "clone dan ganti konten",
  "template dari video ini".
---

# /tiru: clone the look, change the content

Reference in, same-looking video out, with the user's own name, logo, images, text, song and device.

## Menu (show when `/tiru` is used with no input)
1. **Tiru + ganti konten**: kirim link atau file video referensi, lalu sebutkan apa yang diganti (nama, teks, logo/ikon, gambar, warna, lagu/suara, perangkat).
2. **Tiru persis (tanpa ganti)**: replika gaya, layout, gerakan, timing.
3. **Jadikan template**: simpan hasil analisis sebagai `swap.json` + `project.json` yang bisa dipakai ulang untuk konten lain.
4. **Ganti perangkat**: ubah tampilan layar ke `phone` | `tablet` | `laptop` | `desktop`.

## Pipeline
```
1 intake     python ../media-intake/scripts/ingest.py "<link|file>" --out work/ref          (video, audio, lyrics)
2 analyze    python ../remotion-studio/scripts/analyze_video.py work/ref/source.mp4 --out work/ref/analysis
3 look       view contact_sheet.jpg and every scene frame; write work/storyboard.md (layout %, font, colours, motion, easing, transitions, audio)
4 template   python scripts/make_swap_template.py work/ref/analysis/analysis.json --out work/swap.json
5 ask        fill swap.json with the user (max 3 questions): what is replaced by what; ask for logo/icon/image files if needed
6 build      remotion-studio template (or /lyricsenrai engine for coding-lyric references); keep timing/layout from the reference
7 swap       python scripts/apply_swaps.py --project public/project.json --swap work/swap.json [--files src/**/*.ts ...] --fit-logo
8 verify     python ../remotion-studio/scripts/compare_frames.py work/ref/source.mp4 out/draft.mp4 --times ...   (layout, colours, timing, easing)
9 render     bash scripts/render.sh out/final.mp4 --aspect 9:16 --res 1080p --fps 60
```
`..` means the sibling skill folders in the same skills directory.

## Rules
- **Measure, do not guess**: positions, sizes, colours and timings come from `analysis.json` and extracted frames. Match fonts to the closest Google Font and say which.
- **Same structure, new content**: keep scene count, durations, easing curves, caption style, camera moves. Only swap what the user listed.
- **Lyric/music references**: song comes from the user's own request (link/file via media-intake). Lyrics are timed to the new song, never copied from the reference video.
- **Logos/icons**: use the user's files. If they give none, build a simple text wordmark and say so. Do not redraw someone else's brand logo.
- **Faces, voices, footage** in the reference cannot be recreated in code: leave a slot (`video` scene) for the user's own clip.
- **Rights**: replicate style and structure, replace third-party music/footage/branding with the user's own or licensed material; say this once.
- Device realism: use `DeviceMockup` (`phone|tablet|laptop|desktop`) with screenshots captured at 2x (`capture_website.mjs`) and render at 1080p or higher so edges and text stay sharp.
- Honest result: report what matches, what differs and why.

See `references/swap-schema.md` for the `swap.json` format.
