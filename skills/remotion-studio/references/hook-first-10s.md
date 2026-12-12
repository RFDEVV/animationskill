# The first 10 seconds (mandatory)

Goal: nobody scrolls away. Build the opening as a beat sheet before coding. Times are seconds and are fps independent.

| Time | Beat | What the viewer sees/hears |
|---|---|---|
| 0.0-0.8 | Pattern interrupt | Flash/zoom punch, big shaking or scaling word, impact SFX or whoosh. Never a slow fade-in or logo first. |
| 0.8-3.0 | Hook line | One bold claim, question or shock number in large kinetic text. Narration starts by 0.3 s. |
| 3.0-6.0 | Proof / curiosity | Real visual evidence (site screenshot, product, before/after), fast zoom, highlighted keyword. |
| 6.0-8.5 | Escalation | Second hook line or surprising detail, color change, new motion direction. |
| 8.5-10.0 | Promise / open loop | "Tonton sampai habis, ada ..." or a teaser of the payoff; riser SFX into the main content. |

Rules:
- A visible change (cut, zoom, color swap, text swap) at least every 1.0-1.5 s.
- Max 6-8 words per on-screen line; one idea per line.
- Colors: high contrast, 2 accent colors max plus white/black. Use the theme in `src/lib/theme.ts`.
- Sound: whoosh on each text hit, impact on the first beat, music present but ducked under narration.
- Hook text must be true to the content. No clickbait the video cannot deliver.
- Subtitles are on from second 0.3 and use the same style as the rest.

Use the `hook` scene type (`src/components/Hook.tsx`): `lines` become beats automatically spread across `durationSec`. Customize variant with `"variant": "punch" | "glitch" | "countdown"`.

Indonesian hook formulas that work:
- Pertanyaan: "Kenapa [hal umum] ternyata salah?"
- Angka: "3 detik, [hasil mengejutkan]."
- Larangan: "JANGAN beli [x] sebelum nonton ini."
- Rahasia: "Rahasia [x] yang jarang dibahas."
- Taruhan: "Aku coba [x] selama 7 hari."
