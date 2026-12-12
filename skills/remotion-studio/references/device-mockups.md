# Realistic Device Mockups (Phone, Tablet, Laptop, PC)

Never render websites inside plain flat boxes or raw browser bars alone. Use `DeviceMockup.tsx` (`device: "phone" | "laptop" | "desktop"`) so hardware looks authentic and tactile in 1080p–4K.

## Device Selection Guide
| Target Aspect | Recommended Device | Best For |
|---|---|---|
| `9:16` Vertical | `phone` (or zoomed `laptop` cutaway) | Mobile web apps, TikTok/Reels promos, app tutorials |
| `16:9` Landscape | `laptop` or `desktop` (or side-by-side `phone` + `laptop`) | SaaS dashboards, dev tools, full web walkthroughs |
| `1:1` / `4:5` | `phone` or `laptop` | Social feed carousels and feature callouts |

## Hardware Details Enforced by `DeviceMockup.tsx`
- **Phone (`device="phone"`):** Rounded multi-layer titanium bezel, metallic inner rim, Dynamic Island / speaker slit + front camera lens, tactile side power & volume buttons, subtle diagonal glass specular sheen, bottom home indicator bar, and real favicon + HTTPS lock SVG in the address bar.
- **Laptop (`device="laptop"`):** Brushed aluminum display lid with thin dark bezel, centered webcam dot with subtle green active LED, realistic hinged lower chassis with recessed chiclet keyboard rows, centered glass trackpad, front thumb-notch cutout, and grounded desk shadow.
- **Desktop PC (`device="desktop"`):** Studio monitor frame with minimal chin, centered webcam dot, brushed aluminum neck column, beveled rectangular stand base, and ambient screen glow on the desk surface.

## Camera & Motion Rules
- Use smooth `spring()` entrances (`damping: 14, stiffness: 135`) and gentle 3D perspective tilt (`perspective(1400px) rotateY(...) rotateX(...)`) only during entrances or emphasis beats — keep text inside the screen sharp and legible while reading!
- Always use real Playwright-captured screenshots (`capture_website.mjs`) inside the screen viewport; never redraw or fake UI text.

## Tablet and HD capture
- `device: "tablet"` renders an aluminium iPad-style body with front camera, status bar and glass reflection.
- `capture_website.mjs` now saves `tablet-hero.png` / `tablet-full.png` (820x1180 @2x), `mobile-*` (390x844 @2x) and `hero-hd.png` (1440x900 @2x). Use the matching capture for each device so text stays sharp: phone -> `mobile-full.png`, tablet -> `tablet-full.png`, laptop/desktop -> `hero-hd.png` / `full.png`.
- For a real, crisp look render at 1080p or higher; at 480p/720p small UI text becomes soft.
- Lyrics on a device: see `lyrics-on-device.md` (`type: "lyrics"` scene).
