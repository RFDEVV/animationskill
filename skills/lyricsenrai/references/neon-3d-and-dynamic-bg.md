# Neon 3D Code, Glowing Cursor, Custom Intro & Dynamic Lyric Backgrounds

Upgrades in **LyricsEnrai Pro** (by RFDEVV · `rfdevv.com`):

## 1. Custom Pre-Song Opening Intro (`META.introCard`)
Show a clean animated intro card before the first lyric starts:
```js
introCard: {
  enabled: true,
  duration: 2.0,
  customName: 'RFDEVV',        // User's own name/handle/brand
  songTitle: 'About You',      // Song title
  subtitle: '1975 · coding edit'
}
```

## 2. Glowing Neon Cursor & Full 3D Animated Code (`engine.js`)
Enable in `META`:
```js
neonCursor: true,     // Longer glowing neon beam trail + bright RGB bloom
neonCodeGlow: 0.65,   // 0..1 extra emissive neon shimmer on active lyric lines
code3DDepth: 1.4,     // Amplifies Z-elevation & 3D parallax separation
```

## 3. Dynamic Mood & Lyric-Reactive Backgrounds (`templates/bg-fx.js`)
Set `META.bgFx` to trigger automatic or custom visual effects behind/on the glass screen:
- `rain_glass`: Realistic falling rain + water droplets sliding down the glass screen (`hujan air nembus layar`).
- `hearts`: BPM-synced floating glowing hearts (`hati / lope`).
- `broken_heart`: Animated neon heart cracking & shattering into shards (`hati pecah`) on heartbreak lyrics.
- `cats`: Animated cute cat silhouettes (`kucing`) peeking and blinking on beat.
- `custom`: User-supplied background image (`customBg: './assets/custom_bg.png'`).
- `autoTheme: true`: Automatically switches themes per lyric line (`hujan/rain` -> `rain_glass`, `cinta/love/hati` -> `hearts`, `pecah/patah/cry/broken` -> `broken_heart`, `kucing/cat` -> `cats`) or timed `cues: [{ t0: 12.0, t1: 18.0, theme: 'broken_heart' }]`.
