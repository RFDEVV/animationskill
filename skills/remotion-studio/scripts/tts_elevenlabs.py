#!/usr/bin/env python3
"""Optional ElevenLabs TTS with word-level captions (uses the with-timestamps endpoint).
Needs env ELEVENLABS_API_KEY. Never write the key into files.

Usage:
  python tts_elevenlabs.py --voice-id <VOICE_ID> --text-file script.txt --out public/audio/narration.mp3 --captions public/audio/captions.json
"""
import argparse, base64, json, os, re, sys, urllib.request, urllib.error

def words_from_chars(chars, starts, ends):
    words, cur, s, e = [], "", None, None
    for ch, st, en in zip(chars, starts, ends):
        if ch.isspace():
            if cur: words.append({"text": cur, "startMs": round(s*1000), "endMs": round(e*1000)}); cur, s = "", None
            continue
        if s is None: s = st
        cur += ch; e = en
    if cur: words.append({"text": cur, "startMs": round(s*1000), "endMs": round(e*1000)})
    return words

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice-id", required=True)
    ap.add_argument("--text"); ap.add_argument("--text-file")
    ap.add_argument("--model", default="eleven_multilingual_v2")
    ap.add_argument("--stability", type=float, default=0.45); ap.add_argument("--similarity", type=float, default=0.8)
    ap.add_argument("--out", default="public/audio/narration.mp3")
    ap.add_argument("--captions", default="public/audio/captions.json")
    a = ap.parse_args()
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key: sys.exit("ELEVENLABS_API_KEY is not set. Use tts_edge.py (free) or set the key in your environment.")
    text = a.text or (open(a.text_file, encoding="utf-8").read() if a.text_file else None)
    if not text: sys.exit("give --text or --text-file")
    text = re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]|^#.*$", " ", text, flags=re.M)).strip()
    body = json.dumps({"text": text, "model_id": a.model,
                       "voice_settings": {"stability": a.stability, "similarity_boost": a.similarity}}).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{a.voice_id}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        data = json.load(urllib.request.urlopen(req, timeout=180))
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs error {e.code}: {e.read().decode()[:300]}")
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    open(a.out, "wb").write(base64.b64decode(data["audio_base64"]))
    al = data.get("normalized_alignment") or data["alignment"]
    words = words_from_chars(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"])
    os.makedirs(os.path.dirname(a.captions) or ".", exist_ok=True)
    json.dump(words, open(a.captions, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"audio -> {a.out}\ncaptions ({len(words)} words) -> {a.captions}")

if __name__ == "__main__":
    main()
