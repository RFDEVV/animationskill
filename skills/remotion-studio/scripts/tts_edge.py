#!/usr/bin/env python3
"""Free TTS with Edge-TTS + word-level captions.

Usage:
  python tts_edge.py --text-file script.txt --voice female --out public/audio/narration.mp3 --captions public/audio/captions.json
  python tts_edge.py --text "Halo semuanya" --voice id-ID-ArdiNeural --rate +10%
  python tts_edge.py --list-voices id
"""
import argparse, asyncio, json, re, subprocess, sys, os

VOICES = {"female": "id-ID-GadisNeural", "male": "id-ID-ArdiNeural",
          "en-female": "en-US-AriaNeural", "en-male": "en-US-GuyNeural"}

ONES = ["nol","satu","dua","tiga","empat","lima","enam","tujuh","delapan","sembilan","sepuluh","sebelas"]

def terbilang(n: int) -> str:
    if n < 12: return ONES[n]
    if n < 20: return terbilang(n-10) + " belas"
    if n < 100: return terbilang(n//10) + " puluh" + (" " + terbilang(n%10) if n%10 else "")
    if n < 200: return "seratus" + (" " + terbilang(n-100) if n>100 else "")
    if n < 1000: return terbilang(n//100) + " ratus" + (" " + terbilang(n%100) if n%100 else "")
    if n < 2000: return "seribu" + (" " + terbilang(n-1000) if n>1000 else "")
    if n < 10**6: return terbilang(n//1000) + " ribu" + (" " + terbilang(n%1000) if n%1000 else "")
    if n < 10**9: return terbilang(n//10**6) + " juta" + (" " + terbilang(n%10**6) if n%10**6 else "")
    return str(n)

def normalize_id(t: str) -> str:
    """Basic Indonesian text normalization for TTS (review the result)."""
    t = re.sub(r"Rp\.?\s?([\d.]+)", lambda m: terbilang(int(m.group(1).replace(".", ""))) + " rupiah", t)
    t = re.sub(r"(\d+)\s?%", lambda m: terbilang(int(m.group(1))) + " persen", t)
    t = re.sub(r"\b(\d+)x\b", lambda m: terbilang(int(m.group(1))) + " kali", t)
    t = re.sub(r"\b\d{1,3}(?:\.\d{3})+\b", lambda m: terbilang(int(m.group(0).replace(".", ""))), t)
    t = re.sub(r"\b\d+\b", lambda m: terbilang(int(m.group(0))) if int(m.group(0)) < 10**9 else m.group(0), t)
    t = re.sub(r"\b([a-z0-9-]+)\.(id|com|net|co\.id|app)\b", r"\1 titik \2", t, flags=re.I)
    return t

async def synth(text, voice, rate, pitch, volume, out_mp3):
    import edge_tts
    try:
        comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, volume=volume, boundary="WordBoundary")
    except TypeError:  # older edge-tts: word boundaries are the default
        comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, volume=volume)
    words, audio = [], bytearray()
    async for ch in comm.stream():
        if ch["type"] == "audio":
            audio.extend(ch["data"])
        elif ch["type"] == "WordBoundary":
            s = ch["offset"] / 10_000.0          # 100 ns units -> ms
            d = ch["duration"] / 10_000.0
            words.append({"text": ch["text"], "startMs": round(s), "endMs": round(s + d)})
    os.makedirs(os.path.dirname(out_mp3) or ".", exist_ok=True)
    with open(out_mp3, "wb") as f: f.write(audio)
    return words

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--text"); ap.add_argument("--text-file")
    ap.add_argument("--voice", default="female", help="female | male | en-female | en-male | full voice name")
    ap.add_argument("--rate", default="+0%"); ap.add_argument("--pitch", default="+0Hz"); ap.add_argument("--volume", default="+0%")
    ap.add_argument("--out", default="public/audio/narration.mp3")
    ap.add_argument("--captions", default="public/audio/captions.json")
    ap.add_argument("--no-normalize", action="store_true", help="skip Indonesian number/symbol normalization")
    ap.add_argument("--list-voices", metavar="LANG", help="list voices whose name contains LANG, e.g. id")
    a = ap.parse_args()

    try:
        import edge_tts
    except ImportError:
        sys.exit("edge-tts missing: pip install edge-tts")

    if a.list_voices:
        async def lv():
            for v in await edge_tts.list_voices():
                if a.list_voices.lower() in v["Locale"].lower() or a.list_voices.lower() in v["ShortName"].lower():
                    print(v["ShortName"], v["Gender"], v["Locale"])
        return asyncio.run(lv())

    text = a.text or (open(a.text_file, encoding="utf-8").read() if a.text_file else None)
    if not text: sys.exit("give --text or --text-file")
    text = re.sub(r"\[[^\]]*\]", " ", text)           # drop [HOOK]/[SCENE:..] markers
    text = re.sub(r"^#.*$", " ", text, flags=re.M)    # drop markdown headings
    text = re.sub(r"\s+", " ", text).strip()
    voice = VOICES.get(a.voice, a.voice)
    if voice.startswith("id-") and not a.no_normalize:
        text = normalize_id(text)
    print(f"voice={voice}\ntext={text[:160]}{'...' if len(text)>160 else ''}")

    words = asyncio.run(synth(text, voice, a.rate, a.pitch, a.volume, a.out))
    if not words:
        print("No WordBoundary events from the service; falling back to Whisper alignment...")
        here = os.path.dirname(os.path.abspath(__file__))
        subprocess.check_call([sys.executable, os.path.join(here, "transcribe_align.py"), a.out,
                               "--lang", voice[:2], "--script-text", text, "--out", a.captions])
        return
    os.makedirs(os.path.dirname(a.captions) or ".", exist_ok=True)
    json.dump(words, open(a.captions, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"audio -> {a.out}\ncaptions ({len(words)} words) -> {a.captions}")

if __name__ == "__main__":
    main()
