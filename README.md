# RFDEVV Studio Skills

**English** · [Bahasa Indonesia](README.id.md)

[![check](https://github.com/RFDEVV/animationskill/actions/workflows/check.yml/badge.svg)](https://github.com/RFDEVV/animationskill/actions/workflows/check.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Universal, modular AI Video, Coding Lyrics, and 3D Animation Studio Plugin — created and curated by **RFDEVV** ([rfdevv.com](https://rfdevv.com)).  
Works across **Google Antigravity**, **Claude Code**, **Codex**, **OpenCode**, **Hermes**, **Cursor**, and any `AGENTS.md`-compatible agent.

---

## 1-Prompt Install in Any AI Coding Agent

Paste the repository link into your AI agent chat and ask:

> *"Install this skill/plugin from GitHub and show me the command menu: https://github.com/RFDEVV/animationskill"*

<details>
<summary>🤖 <b>AI Agent Auto-Install Protocol</b> (Read automatically by Antigravity / Claude Code / Codex / OpenCode / Hermes)</summary>

1. **Google Antigravity (Windows PowerShell):**
   ```powershell
   if (Test-Path "$HOME\.gemini\config\plugins\rfdevv-studio-skills") { git -C "$HOME\.gemini\config\plugins\rfdevv-studio-skills" pull } else { git clone https://github.com/RFDEVV/animationskill.git "$HOME\.gemini\config\plugins\rfdevv-studio-skills" }
   node "$HOME\.gemini\config\plugins\rfdevv-studio-skills\scripts\doctor.mjs"
   ```
   **macOS / Linux:**
   ```bash
   if [ -d "$HOME/.gemini/config/plugins/rfdevv-studio-skills" ]; then git -C "$HOME/.gemini/config/plugins/rfdevv-studio-skills" pull; else git clone https://github.com/RFDEVV/animationskill.git ~/.gemini/config/plugins/rfdevv-studio-skills; fi
   node ~/.gemini/config/plugins/rfdevv-studio-skills/scripts/doctor.mjs
   ```
2. **Claude Code / Codex / OpenCode / Hermes / Cursor / All:**
   ```bash
   git clone --depth 1 https://github.com/RFDEVV/animationskill.git /tmp/rfdevv-studio && node /tmp/rfdevv-studio/install.mjs --target all && rm -rf /tmp/rfdevv-studio
   ```
3. **MANDATORY ON INSTALL:** Immediately after installing, greet the user (`by RFDEVV · rfdevv.com`), display the full **Command Menu** table below, ask which **Voice Source** they prefer when creating narrated videos (**Free Edge-TTS**, **ElevenLabs MCP / API**, or **Manual Audio**), and link `[RFDEVV Studio Skills](customization://rfdevv-studio-skills)`.

</details>

---

## Complete Command Menu

| Command | Mode / Style | Key Features |
|---|---|---|
| **`/rfdevv-studio`** | Master Studio Hub | Shows command menu, voiceover setup, and runs `scripts/doctor.mjs` |
| **`/remotion-studio`** | Website Promo, Clone & Script Video | Realistic **Phone / Laptop / PC** hardware mockups (`DeviceMockup.tsx`), crisp **SVG icons** (`SvgIcon.tsx`), **humor & jumpscare** overlays (`GagOverlay.tsx`), karaoke subtitles, 30/60/120fps |
| **`/lyricsenrai`** | 3D VS Code Lyrics & TikTok Music Edit | **Mode A:** 3D Curved OLED VS Code + glowing **neon cursor & 3D code depth** + **custom intro title/name** + **dynamic backgrounds** (`rain_glass` rain on screen, `hearts`, `broken_heart`, `cats`, `custom`, `autoTheme`) · **Mode B:** Reference cloner · **Mode C:** TikTok UI Metaphor (WhatsApp Chat, macOS 3D Glass, Search/Maps) + `music_edit.py` |
| **`/roblox3d`** | Roblox 3D Fast Short | Blocky 3D toy avatars (*"In this town..."*), 45+ SFX, yellow captions |
| **`/roblox-story`** | Roblox 3D Town Story | Textured 3D town (`townStreet`, `tabletPlaza`, `volcano`), lip-synced characters |
| **`/vintage2d`** | 2D Vintage Cartoon | 2D ink-outline characters in a 3D painted world + synth music |
| **`/vox-collage`** | Vox Paper Collage | Cut-out collage, masking tape, film grain, maps & headlines |
| **`/vox-dossier`** | Vox Dark Dossier | Detective desk, typewriter redaction, crimson strings |
| **`/cartoon-3d-short`** | Cartoon 3D Story Short | High-detail `diorama`, `rail`, `court`, `palace` 3D shorts (`three.js` + `Remotion`) |
| **`/captions`** | Green-Screen Captions | Standalone `#00FF00` / ProRes 4444 word-synced captions |
| **`/minecraft-shorts`** | Minecraft Shorts Script | Dual-language EN+ID Minecraft short scripts |
| **`/minecraft-story`** | Minecraft 3D Story | Code-driven voxel storytelling (`engines/minecraft`) |
| **`/tiru`** | Clone + Ganti Konten | Tiru video referensi (link / mp4) sama persis, lalu ganti nama, teks, logo, ikon, gambar, warna, lagu, suara, perangkat (`phone` / `tablet` / `laptop` / `desktop`) |
| **`/autopost`** | Caption, 10 Tagar & Posting Terjadwal | Caption sesuai isi video (galau, adios, hype, edukasi, humor), tepat 10 tagar (`#rfdevv #vibecode #fyp #viral` + tag konten), jam posting bebas, kirim ke TikTok / Instagram / YouTube / webhook (dry-run + konfirmasi dulu) |
| **`/media-intake`** | Input Link / MP4 / MP3 | Dipakai semua skill: tempel link video/lagu atau upload file, otomatis ambil audio, judul lagu, dan lirik ber-timing per kata |

---

## Voiceover Options (Ask or Choose Anytime)
1. **Free Built-in Neural TTS (`Edge-TTS`)** — Indonesian (`id-ID-GadisNeural` / `id-ID-ArdiNeural`) & English, zero cost.
2. **ElevenLabs (MCP or API Key)** — Set `ELEVENLABS_API_KEY` or connect ElevenLabs MCP (`tts_elevenlabs.py` + word alignment).
3. **Manual Audio** — Upload your own `.mp3` / `.wav` recording; `transcribe_align.py` auto-generates word timestamps.

---

## Credits & License
- Curated and upgraded by **RFDEVV** · [`rfdevv.com`](https://rfdevv.com)
- MIT License — see [`LICENSE`](LICENSE) and [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) (crediting `enraidev`, `fahniazz`, `Mr omi`, `Lumenstick Studio`, `three.js`, and `Remotion`).
