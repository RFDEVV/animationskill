# Formats, FPS and resolutions

`resolution` names the **short side** of the frame (like 1080p), so it works for every aspect ratio.

| Preset | 16:9 | 9:16 | 1:1 | 4:5 |
|---|---|---|---|---|
| 480p | 854x480 | 480x854 | 480x480 | 480x600 |
| 720p | 1280x720 | 720x1280 | 720x720 | 720x900 |
| 1080p | 1920x1080 | 1080x1920 | 1080x1080 | 1080x1350 |
| 1440p | 2560x1440 | 1440x2560 | 1440x1440 | 1440x1800 |
| 2160p (4K) | 3840x2160 | 2160x3840 | 2160x2160 | 2160x2700 |

All dimensions are even numbers (required by H.264).

## FPS
- **30**: default for social, smallest files, fastest render.
- **60**: smoother UI scrolls and kinetic text; supported by TikTok/IG/YouTube.
- **120**: true 120 fps output (every frame computed natively). Use for smooth-motion showcases, slow-motion edits, high-refresh displays. Cost: about 4x render time and larger files. Platforms may downsample it.
- 4K at 60/120 fps can exceed H.264 level limits in some players. If playback fails, render H.265 (`--codec=h265`) or ProRes (`--codec=prores`), or drop to 1440p.
- Reference videos at 30 fps cannot gain real detail at 120 fps; only the generated motion becomes smoother.

## Recommended presets by goal
| Goal | Aspect | Res | FPS |
|---|---|---|---|
| TikTok / Reels / Shorts | 9:16 | 1080p | 30 or 60 |
| YouTube | 16:9 | 1080p or 1440p | 30 or 60 |
| Feed post | 4:5 | 1080p | 30 |
| Premium showcase | 16:9 | 2160p | 60 |
| Quick draft | any | 720p | 30 |

## Safe zones (9:16)
Keep key text inside: top 12% free, bottom 22% free (platform UI), right 12% free on TikTok. The template exposes this as `useSafeArea()` in `src/lib/formats.ts`.
