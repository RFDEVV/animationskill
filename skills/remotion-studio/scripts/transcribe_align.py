#!/usr/bin/env python3
"""Word-level transcript from any audio/video (Whisper). Optionally fix spelling with the real script.

Usage:
  python transcribe_align.py audio.mp3 --lang id --out public/audio/captions.json
  python transcribe_align.py audio.mp3 --lang id --script script.txt      # keep Whisper timing, use script words
Needs: pip install faster-whisper
"""
import argparse, difflib, json, os, re, sys

def norm(w): return re.sub(r"[^\w]", "", w.lower())

def apply_script(words, script):
    toks = script.split()
    a = [norm(w["text"]) for w in words]; b = [norm(t) for t in toks]
    out = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1): out.append({**words[i1+k], "text": toks[j1+k]})
        elif tag == "replace":
            n, m = i2 - i1, j2 - j1
            if n == m:
                for k in range(n): out.append({**words[i1+k], "text": toks[j1+k]})
            else:  # spread script words across the time span of the recognized words
                s, e = words[i1]["startMs"], words[i2-1]["endMs"]; step = (e - s) / m
                for k in range(m): out.append({"text": toks[j1+k], "startMs": round(s+k*step), "endMs": round(s+(k+1)*step)})
        elif tag == "insert" and out:
            s = out[-1]["endMs"]
            for k in range(j2 - j1): out.append({"text": toks[j1+k], "startMs": s, "endMs": s})
        # 'delete' = recognized noise, dropped
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio"); ap.add_argument("--lang", default="id")
    ap.add_argument("--model", default="small", help="tiny|base|small|medium|large-v3")
    ap.add_argument("--script"); ap.add_argument("--script-text")
    ap.add_argument("--out", default="public/audio/captions.json")
    a = ap.parse_args()
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("faster-whisper missing: pip install faster-whisper")
    model = WhisperModel(a.model, compute_type="int8")
    segs, _ = model.transcribe(a.audio, language=a.lang[:2], word_timestamps=True, vad_filter=True)
    words = [{"text": w.word.strip(), "startMs": round(w.start*1000), "endMs": round(w.end*1000)}
             for s in segs for w in (s.words or []) if w.word.strip()]
    script = a.script_text or (open(a.script, encoding="utf-8").read() if a.script else None)
    if script:
        script = re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]|^#.*$", " ", script, flags=re.M)).strip()
        words = apply_script(words, script)
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    json.dump(words, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(words)} words -> {a.out}")

if __name__ == "__main__":
    main()
