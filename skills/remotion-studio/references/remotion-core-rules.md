# Remotion core rules (read once per session)

Remotion renders React components frame by frame in headless Chrome. Anything that depends on wall-clock time breaks renders.

## Must follow
- Drive all animation from `useCurrentFrame()` and `useVideoConfig()`. No CSS `transition`/`animation`, no `setTimeout`, no `requestAnimationFrame`, no `Date.now()`.
- Author timing in **seconds**, convert with `Math.round(sec * fps)`. Never hardcode frame counts. This keeps 30/60/120 fps identical.
- No `Math.random()`. Use `random("seed")` from `remotion` for deterministic randomness.
- Clamp interpolations: `interpolate(f, [a,b], [x,y], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })`.
- Use `spring({ frame, fps, config })` for natural motion; pass `fps` always.
- Local files go in `public/` and are referenced with `staticFile("images/a.png")`. Use `<Img>` (not `<img>`) and `<OffthreadVideo>` for video.
- Wrap scenes in `<Sequence from={frames} durationInFrames={frames}>`; inside, `useCurrentFrame()` is relative to the sequence start.
- Fonts: `@remotion/google-fonts/<FontName>` + `loadFont()`. Pick fonts with Latin Extended coverage for Indonesian text (all common ones work).
- Async loading (fetch JSON, measure text): use `delayRender()` / `continueRender()` or `calculateMetadata`.
- Audio: `<Audio src={staticFile(...)} volume={...} />` inside a `<Sequence>` to place it. If your Remotion version marks `Audio` deprecated, check the installed types in `node_modules/remotion` and use the suggested replacement (for example `Html5Audio`).
- All packages must share one exact version (`npm i --save-exact`). Mismatched `@remotion/*` versions fail.

## Performance
- Avoid huge blurs, many `box-shadow`s with large radius, and `filter` on full-frame layers at 4K/120 fps.
- Prefer `transform` and `opacity`. Pre-scale images to at most the target resolution (`ffmpeg`/`sharp`) before use.
- Use `--concurrency` equal to about half the CPU cores for 4K; lower it if Chrome runs out of memory.
- Check the Remotion docs (remotion.dev/docs) when an API is uncertain. Do not guess signatures; read `node_modules/remotion/dist/*.d.ts`.

## Useful commands
```
npx remotion studio                         # live preview
npx remotion still src/index.ts Main out/hook.png --frame=90 --props=out/props.json
npx remotion render src/index.ts Main out/v.mp4 --props=out/props.json --codec=h264 --crf=18
npx remotion compositions src/index.ts
```
