# swap.json

```json
{
  "text":   { "Toko Kopi": "Warung Rasa", "tokokopi.id": "warungrasa.id", "re:Diskon \\d+%": "Diskon 30%" },
  "colors": { "#00f0ff": "#22c55e", "#ff2d95": "#f59e0b" },
  "assets": {
    "logo": "assets/my-logo.png",
    "favicon": "assets/my-icon.png",
    "images": { "site": "assets/my-screenshot.png" },
    "videos": { "clip1": "assets/my-clip.mp4" }
  },
  "device": "tablet",
  "audio": { "narration": "work/intake/audio.mp3", "captions": "work/intake/lyrics.words.json", "music": null },
  "meta": { "theme": "neon", "aspect": "9:16", "fps": 60 }
}
```

- `text`: exact string -> replacement; prefix a key with `re:` for a regex. Applied to every string in `project.json` (and in `--files`).
- `colors`: hex -> hex, case-insensitive, applied everywhere including `meta.colors`.
- `assets.logo` / `assets.favicon`: copied into `public/images/` and set on every scene field named `logo` / `favicon`. `--fit-logo` pads them to a clean square PNG.
- `assets.images.<sceneId>`: replaces `image` on that scene. `assets.videos.<sceneId>`: replaces `src`.
- `device`: sets `device` on every `screenshot` scene (`phone | tablet | laptop | desktop`).
- `audio`: replaces narration/captions/music paths (files are copied into `public/audio/`).
- `meta`: shallow-merged into `project.meta`.
Keys that match nothing are reported so nothing is silently skipped.
