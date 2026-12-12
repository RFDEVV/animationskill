# Mode: website (promo ad or review video from a URL)

Input: a URL. Optional: tone (iklan / review / tutorial), duration (15/30/60 s), aspect, voice.

## 1. Capture (real pixels, so the site looks exactly the same)
```
node scripts/capture_website.mjs "https://example.com" public/site --sections 8 [--record]
```
First time: `npm i playwright && npx playwright install chromium` (setup.sh does this on request).
Outputs in `public/site/`: `hero.png`, `full.png`, `section-01..N.png` (desktop 1440x900), `mobile-hero.png`, `mobile-full.png` (390x844 @2x), `favicon.png`, `apple-touch-icon.png`, `og.png`, `logo-*.png` (when found), `scroll.webm` (with `--record`), and `site.json` (title, description, headings, CTA texts, theme color, background/primary colors, fonts).
Open the images and check them: cookie banners, popups, blank lazy-loaded areas. If a capture is bad, rerun with `--wait 4000` or `--hide ".cookie,.popup"`.

## 2. Plan (read `site.json`, never invent)
Pick a structure by duration:

**30 s promo (9:16):** hook 0-10 (problem or bold claim, glimpse of site) -> site reveal 10-16 (hero scroll) -> 3 feature callouts 16-25 (zoom to real sections with highlight box) -> proof/offer 25-28 -> CTA 28-30 (favicon/logo + URL).
**60 s review (16:9 or 9:16):** hook -> what it is -> 3-4 features shown on real screenshots -> pros/cons -> verdict -> CTA. Opinions must be labeled as the narrator's view and based on visible content. Do not fabricate ratings, prices or user counts.
**15 s teaser:** hook 0-5, one feature, CTA.

## 3. Build
- Use `screenshot` scenes: the template pans/zooms the captured image inside a browser-style frame with the favicon in the tab; no redraw, no distortion. For highlights use `"focus": [{"x":0.1,"y":0.3,"w":0.4,"h":0.15,"atSec":2}]` (fractions of the image) to zoom and outline.
- Use the favicon/logo in the intro badge and in the CTA. If the favicon is low resolution (< 128 px), place it small on a clean card instead of scaling it up.
- Theme colors: derive `accent` from `site.json` primary color and keep contrast with the video background; copy them into `meta.colors` in `project.json` (`accent`, `accent2`, `bg`) so the video matches the brand.
- Narration: write the script from site content; generate with `tts_edge.py` (or ElevenLabs if available); captions from word timestamps.
- Mobile aspect tip: use `mobile-full.png` inside a phone frame for 9:16 videos when the mobile site is the main subject; use desktop captures for 16:9.

## 4. Verify
Compare a rendered frame of each screenshot scene with the source PNG (visual check of side-by-side from `compare_frames.py --image`). The page content must be crisp and unaltered (only crop/zoom/pan).

## 5. Rights
Promoting the user's own site or a client site is fine. For third-party sites, make it a commentary/review, keep claims factual, and mention once that the owner's brand assets belong to them.
