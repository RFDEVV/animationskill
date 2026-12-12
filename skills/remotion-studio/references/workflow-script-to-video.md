# Mode: script (video from a written script)

## Script format (Indonesian example, also works in English)
Plain text or Markdown. Optional scene markers help; without them the agent splits by paragraphs.
```
# JUDUL: 5 Kesalahan Saat Belajar Coding
[HOOK] Kamu belajar coding tiap hari tapi nggak maju-maju? Ini alasannya.
[SCENE: visual=screenshot images/vscode.png] Kesalahan pertama: cuma nonton tutorial.
[SCENE: visual=text] Kesalahan kedua: tidak bikin proyek sendiri.
[CTA] Follow untuk tips berikutnya.
```
Markers are optional: `[HOOK]`, `[SCENE: ...]`, `[CTA]`. `visual=` can be `text`, `screenshot <file>`, `video <file>`, `image <file>`.

## Steps
1. Parse the script into scenes. Estimate duration by words (Indonesian about 2.6 words/s at normal pace) only for planning; the real timing comes from TTS.
2. Rewrite the first 2-3 sentences into a hook if they are weak (ask the user before changing their wording; propose alternatives).
3. Generate narration + word captions (`tts_edge.py`, one call for the whole script, or per scene if scenes need independent timing).
4. Derive scene `startSec`/`durationSec` from caption times: each scene starts at its first word and ends at the next scene's first word (add 0.2 s padding). Write `project.json`.
5. Choose visuals: user-provided assets first, then template text/kinetic scenes. Do not use stock media from the web without telling the user the source and license.
6. Add SFX on each scene start (whoosh), music bed, and render a draft (`--draft`) to review pacing; then final render.
7. Sync check: still frames at 5 random word starts.

## Pacing rules
- No visual stays unchanged for more than 2.5 s in 9:16, 4 s in 16:9.
- Scene text is a short summary of the sentence (max 7 words), not the whole sentence; the full sentence is in subtitles.
