# remotion-studio

Skill AI untuk membuat video Remotion (React) secara otomatis: tiru video referensi, iklan/review website dari link, video dari skrip, suara TTS gratis bahasa Indonesia, dan subtitle karaoke yang sinkron dengan suara.

## Fitur
- **clone**: dari file video atau link TikTok/IG/YouTube -> analisis frame, warna, font, timing -> bangun ulang di Remotion -> bandingkan dengan referensi sampai mirip.
- **website**: kasih link -> otomatis screenshot (desktop + mobile), favicon, logo, warna, teks -> jadi video iklan atau review. Tampilan situs memakai screenshot asli, jadi sama persis.
- **script**: skrip/naskah -> scene, narasi, subtitle, render.
- **audio**: TTS gratis (Edge-TTS: perempuan `id-ID-GadisNeural`, laki-laki `id-ID-ArdiNeural`), ElevenLabs opsional (API key atau MCP), mix musik + ducking, SFX bawaan.
- **Subtitle**: transkripsi per kata, sinkron dengan narator, 3 gaya (karaoke, pop, glow), warna sesuai tema.
- **10 detik pertama** dibuat menarik (hook): flash, punch text, shake, progress bar, SFX.
- **Render**: 30 / 60 / 120 fps asli, rasio 9:16, 16:9, 1:1, 4:5, resolusi 480p sampai 2160p (4K).

## Instal
```bash
bash install.sh --claude          # Claude Code
bash install.sh --antigravity     # Antigravity
bash install.sh --opencode        # OpenCode
bash install.sh --hermes          # Hermes
bash install.sh --all             # semuanya
bash install.sh --path /folder/skill-kamu
# tambahkan --project untuk memasang di proyek saat ini, bukan global
```
Lokasi folder tiap agent bisa berbeda antar versi; kalau agent kamu tidak menemukan skill, pakai `--path` atau suruh: "Baca SKILL.md di folder remotion-studio lalu ikuti".

Lalu cek kebutuhan: `bash scripts/setup.sh` (tambah `--install` untuk memasang paket Python dan Playwright).

## Cara pakai (contoh prompt)
- "Buat video Remotion 9:16 60fps dari link TikTok ini, tiru sama persis: <link>"
- "Iklanin website https://contoh.com, 30 detik, suara perempuan, subtitle karaoke neon."
- "Ini skripnya ... buat video 16:9 1440p 60fps, suara laki-laki."
- "Render ulang di 4K 60fps dan 1080p 120fps."

## Render manual
```bash
bash scripts/render.sh out/final.mp4 --aspect 9:16 --res 1080p --fps 60
bash scripts/render.sh out/draft.mp4 --draft
bash scripts/render.sh out/semua --matrix "9:16@1080p@30,9:16@1080p@60,16:9@1080p@120"
```

## Catatan jujur
- "Sama persis" artinya diukur dan dicocokkan (layout, warna, font, timing, gerakan) lalu diverifikasi dengan `compare_frames.py`; footage live-action tidak bisa dibuat ulang lewat kode.
- 120 fps dirender asli, tetapi footage sumber 30 fps tetap isinya 30 fps. Render 120 fps sekitar 4x lebih lama.
- Pakai musik, footage, dan logo yang kamu punya hak-nya. Untuk situs milik orang lain, buat sebagai review/komentar dan jangan mengarang klaim.
- Edge-TTS butuh internet ke layanan Microsoft.

## Struktur
```
remotion-studio/
├── SKILL.md            # inti skill (routing mode, aturan, pipeline)
├── AGENTS.md           # pintu masuk untuk agent tanpa loader skill
├── install.sh
├── references/         # panduan per mode, hook, subtitle, audio, format, kompatibilitas
├── scripts/            # setup, download, analisis, capture website, TTS, align, mix, sfx, render, compare
├── templates/remotion-base/   # proyek Remotion siap pakai (Hook, Subtitles, Screenshot, CTA, ...)
└── examples/
```
