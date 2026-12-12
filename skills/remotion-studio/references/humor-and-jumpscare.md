# Humor, Pacing & Jumpscare / Shock-Cut Patterns

Comedic timing and unexpected pattern interrupts dramatically boost retention in product promos, tutorials, and explainers.

## 1. Comedic & Jumpscare Archetypes
Use `GagOverlay.tsx` (`gag: "jumpscare" | "record_scratch" | "meme_zoom" | "plot_twist"`) sparingly (1–2 per 60–90 s video) so it surprises rather than annoys:

| Effect | When to Trigger | Visual + Audio Beat |
|---|---|---|
| `jumpscare` | Right after a calm explanation or "what could go wrong?" line | 1-frame white/red flash -> sudden spring slam zoom (`1.0 -> 1.28`) + micro camera shake + custom SVG/icon pop + `jumpscare.wav` sting (`0.4s`), then snap straight back to smooth content! |
| `record_scratch` | When catching a common mistake ("Eh tunggu, jangan cara lama!") | Freeze/desaturate background (`saturate(0.3)`) + slight Dutch tilt (`-4deg`) + `scratch.wav` + big warning stamp pill. |
| `meme_zoom` | Punchline / relatable dev joke | Rapid `spring` punch-in (`1.22x`) on character/UI + deadpan caption pill (`"Kok bisa gitu?"` / `"Real no fake"`). |
| `plot_twist` | Surprising reveal (e.g., "Gratis, tanpa instal app!") | Color palette snap + chime + animated confetti/spark SVG burst. |

## 2. Rules
- Never exceed `0.6 s` for a jumpscare sting, and keep audio peak capped so it never clips (`volume <= 0.6`).
- Always return smoothly to the explanation/tutorial flow immediately after the punchline.
- Pair visual gags with crisp custom SVGs (`SvgIcon.tsx`) rather than generic low-res emojis.
