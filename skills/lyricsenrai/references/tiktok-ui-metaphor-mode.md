# Mode C: TikTok UI Metaphor & 3D Glass Music Edits

Inspired by viral TikTok lyric edit styles (`@sairipedia` & `@saptakusuma03`): instead of plain centered text, every lyric line is delivered inside a **clean, tactile digital UI metaphor** or **3D glass card** over an atmospheric scene, paired with beat-edited music (`scripts/music_edit.py`).

## 1. Music Editing (`scripts/music_edit.py`)
Before building visuals, slice and stylize the song clip to match the intended vibe:
```bash
python scripts/music_edit.py --input song.mp3 --start 42 --duration 32 --preset slowed_reverb
# Presets: original | slowed_reverb | nightcore | sped_up | bass_boost | lofi | random_theme
```

## 2. Visual Archetypes (Mix or Match to Song Mood)
| Archetype | Visual Grammar | Best For |
|---|---|---|
| **WhatsApp / Chat + Voice Note** | Clean chat header (`online` -> `typing...`), incoming/outgoing green & white message bubbles synced to words, and animated green voice-note waveform bubble during vocal runs | Conversational / confession / relatable pop songs |
| **macOS 3D Glass Spotlight & Notes** | 3D-tilted frosted glass window floating over atmospheric scenery (sunset, ocean, stars, snow), yellow keyword highlight, Spotlight search bar typing lyrics with glowing cursor, Apple Music / dock icons | Nostalgic, aesthetic, indie / R&B edits |
| **Search Bar, Maps & News Cutout** | Rapid creative metaphor cuts: Google/browser search bar typing, GPS map zooming onto a pinned location with lyric label, social story/status card, stylized news headline highlight | Storytelling / upbeat / fast-paced edits |

## 3. Rules (Anti-Slop)
- Never jam everything into one frame: **one clear focal UI metaphor per 2–4 second lyric phrase**.
- Keep typography razor crisp, use smooth spring/cubic curves (never linear or mechanical zoom-pumping on every beat), and keep safe zones clear.
- Combine seamlessly with `remotion-studio`'s `DeviceMockup.tsx` (`phone` | `laptop` | `desktop`) and `SvgIcon.tsx` when rendering in Remotion!
