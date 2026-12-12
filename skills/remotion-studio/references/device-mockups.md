# Realistic Device Mockups (Phone, Laptop, PC)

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
