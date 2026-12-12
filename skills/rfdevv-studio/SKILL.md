---
name: rfdevv-studio
description: >-
  RFDEVV Studio Skills — All-in-one modular AI video, coding lyrics, 3D cartoon, Roblox 3D, and
  Minecraft animation studio by RFDEVV (rfdevv.com). Invoke with /rfdevv-studio to show the full
  command menu, check environment readiness, configure voiceover source (Free Edge-TTS, ElevenLabs
  MCP/API, or manual audio), or route to /remotion-studio, /lyricsenrai, /roblox3d, /roblox-story,
  /vintage2d, /vox-collage, /vox-dossier, /cartoon-3d-short, /captions, /minecraft-shorts,
  /minecraft-story, /tiru (clone + swap content), /autopost (caption, 10 hashtags, scheduled posting), or
  /media-intake (link or mp4/mp3 input for every skill).
---

# RFDEVV Studio Skills — Universal Video & Animation Hub

Created & curated by **RFDEVV** · [`rfdevv.com`](https://rfdevv.com)  
Combines **Remotion Studio Pro**, **LyricsEnrai Pro**, **Roblox Animation Free Skill**, and **Antigravity Animation Skills** into one modular, universal AI plugin.

---

## Welcome & Command Menu (Show on First Run / `/rfdevv-studio`)

When invoked with `/rfdevv-studio` (or right after installation), greet the user warmly in their language (`by RFDEVV · rfdevv.com`) and present the complete command table:

| Slash Command | Skill / Mode | What It Creates |
|---|---|---|
| **`/rfdevv-studio`** | Studio Hub & Menu | Shows all commands, runs `scripts/doctor.mjs`, or guides setup |
| **`/remotion-studio`** | Website Promo, Clone & Script Video | 9:16 / 16:9 / 1:1 / 4:5 videos (30/60/120fps) inside **realistic Phone, Laptop & PC mockups**, SVG icons, humor & jumpscares, word-synced karaoke captions |
| **`/lyricsenrai`** | 3D Coding Lyrics & TikTok Music Edit | **Mode A:** 3D Curved OLED VS Code + neon cursor + rain/hearts/broken-heart/cats/custom BG + pre-song custom intro · **Mode B:** Reference video cloner · **Mode C:** TikTok UI Metaphor (WhatsApp Chat, macOS 3D Glass, Search/Maps) + `music_edit.py` |
| **`/roblox3d`** | Roblox 3D Fast Short | Blocky 3D toy avatars (*"In this town..."*), 45+ SFX, yellow keyword captions (`Three.js`) |
| **`/roblox-story`** | Roblox 3D Town Story | Textured 3D town (`townStreet`, `tabletPlaza`, `volcano`), blinking lip-synced characters (`Three.js` + `Remotion`) |
| **`/vintage2d`** | 2D Vintage Cartoon | 2D ink-outline characters in a 3D world + synth soundtrack |
| **`/vox-collage`** | Vox Paper Collage | Cut-out paper collage, masking tape, film grain, maps & headlines |
| **`/vox-dossier`** | Vox Dark Dossier | Detective desk, typewriter redaction, crimson threads, gliding camera |
| **`/cartoon-3d-short`** | Cartoon 3D Story Short | High-detail `diorama` / `rail` / `court` / `palace` 3D story shorts (`three.js` + `Remotion`) |
| **`/captions`** | Green-Screen Captions | Standalone `#00FF00` / ProRes 4444 word-synced captions for CapCut / After Effects |
| **`/minecraft-shorts`** | Minecraft Shorts Script | Dual-language EN+ID Minecraft short scripts |
| **`/minecraft-story`** | Minecraft 3D Story | Code-driven voxel storytelling (`engines/minecraft`) |
| **`/tiru`** | Clone + Ganti Konten | Tiru video referensi (link / mp4) sama persis, lalu ganti nama, teks, logo, ikon, gambar, warna, lagu, suara, perangkat (`phone` / `tablet` / `laptop` / `desktop`) |
| **`/autopost`** | Caption, 10 Tagar & Posting Terjadwal | Caption sesuai isi video (galau, adios, hype, edukasi, humor), tepat 10 tagar (`#rfdevv #vibecode #fyp #viral` + tag konten), jam posting bebas, kirim ke TikTok / Instagram / YouTube / webhook (dry-run + konfirmasi dulu) |
| **`/media-intake`** | Input Link / MP4 / MP3 | Dipakai semua skill: tempel link video/lagu atau upload file, otomatis ambil audio, judul lagu, dan lirik ber-timing per kata |

---

## Global Studio Standards (Enforced Across All Skills)

0. **Universal Input (link or file):** every skill accepts a video/music **link** (TikTok, Instagram, YouTube, X, ...) or an uploaded `.mp4` / `.mp3`. Run `skills/media-intake/scripts/ingest.py "<link|file>" --out work/intake` first. It returns clean audio, the song title/artist, and word-timed lyrics (user lyrics, LRCLIB lookup, or Whisper) in `intake.json`. Never ask the user to download or convert files themselves unless access fails.

1. **Voiceover Selection Gate (Ask First When Unspecified):**
   - **Option 1 — Free Neural TTS (Edge-TTS):** Built-in Indonesian (`id-ID-GadisNeural` female / `id-ID-ArdiNeural` male) & English, zero cost.
   - **Option 2 — ElevenLabs (MCP or API Key):** Use connected ElevenLabs MCP tool or `ELEVENLABS_API_KEY`, then word-align.
   - **Option 3 — Manual Audio:** User uploads their own `.mp3`/`.wav` recording -> auto-transcribed & aligned.
2. **Authentic Device Hardware (`Phone` / `Laptop` / `PC`):** Use `remotion-studio/templates/remotion-base/src/components/DeviceMockup.tsx` so screens render with real bezels, Dynamic Island, buttons, hinged laptop keyboards, and monitor stands.
3. **Crisp SVG Icons & Smooth Spring Physics:** Use `SvgIcon.tsx` instead of generic OS emojis; drive all animations with `spring()` / smooth bezier curves.
4. **Humor & Jumpscare Pattern Interrupts:** Optional 0.4–0.65 s comedic gags (`GagOverlay.tsx`: `jumpscare`, `record_scratch`, `meme_zoom`, `plot_twist`) with matching SFX.
5. **High-Detail 3D & Cartoon Worlds (`3d-world-detail-rules.md`):** Never ship flat primitive boxes for 3D characters, houses, or cities. Require multi-part articulated rigs, blinking eyes, beveled trim, pitched roofs, lit windows, foliage, and 3-point lighting.

---

## Adding More Skills Later (Modular Extensibility)

To add a new skill to this repository:
1. Create `skills/<new-skill-name>/SKILL.md` with YAML frontmatter (`name` and `description` mentioning `/<new-skill-name>`).
2. Add optional `references/`, `scripts/`, `templates/`, or `engines/<new-engine>/`.
3. Add a row in `skills/rfdevv-studio/SKILL.md`, `README.md`, `README.id.md`, and `install.mjs`.
4. Run `node tests/validate_repo.mjs` to verify everything passes!
