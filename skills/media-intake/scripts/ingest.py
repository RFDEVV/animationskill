#!/usr/bin/env python3
"""Universal media intake: link or file -> video, audio, song guess, timed lyrics, intake.json."""
import argparse, difflib, json, os, re, shutil, subprocess, sys, urllib.parse, urllib.request

AUDIO_EXT = {".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac", ".opus"}
VIDEO_EXT = {".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"}

def run(cmd, check=True):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if check and r.returncode != 0:
        sys.exit(f"command failed: {' '.join(cmd[:4])}...\n{r.stderr[-600:]}")
    return r

def parse_ts(v):
    parts = [float(x) for x in v.split(":")]
    sec = 0.0
    for p in parts: sec = sec * 60 + p
    return sec

def parse_clip(s):
    if not s: return None
    a, b = s.split("-", 1)
    return parse_ts(a), parse_ts(b)

def probe_duration(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path])
    return float(r.stdout.strip())

def has_video(path):
    r = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_type", "-of", "csv=p=0", path], check=False)
    return "video" in r.stdout

# ---------- song guess ----------
def guess_song(info, title, artist):
    if title or artist:
        return {"title": title, "artist": artist, "source": "user"}
    t = (info.get("track") or "").strip(); a = (info.get("artist") or info.get("creator") or "").strip()
    if t: return {"title": t, "artist": a, "source": "metadata"}
    raw = (info.get("title") or "").strip()
    raw = re.sub(r"\(.*?\)|\[.*?\]|official|lyrics?|lirik|video|audio|mv", "", raw, flags=re.I).strip(" -|")
    if " - " in raw:
        a2, t2 = raw.split(" - ", 1); return {"title": t2.strip(), "artist": a2.strip(), "source": "video-title"}
    return {"title": raw, "artist": (info.get("uploader") or "").strip(), "source": "video-title"} if raw else {"title": "", "artist": "", "source": "unknown"}

# ---------- lyrics ----------
LRC_RE = re.compile(r"\[(\d+):(\d+(?:\.\d+)?)\]")

def parse_lrc(text):
    lines = []
    for raw in text.splitlines():
        stamps = LRC_RE.findall(raw)
        body = LRC_RE.sub("", raw).strip()
        if not stamps or not body: continue
        for m, s in stamps:
            lines.append({"text": body, "startMs": round((int(m) * 60 + float(s)) * 1000)})
    lines.sort(key=lambda x: x["startMs"])
    for i, l in enumerate(lines):
        l["endMs"] = lines[i + 1]["startMs"] if i + 1 < len(lines) else l["startMs"] + 4000
    return lines

def lrclib_lookup(title, artist, duration):
    if not title: return None
    q = urllib.parse.urlencode({"track_name": title, "artist_name": artist, "duration": round(duration)})
    hdr = {"User-Agent": "rfdevv-studio-skills/2.1 (media-intake)"}
    try:
        data = json.load(urllib.request.urlopen(urllib.request.Request(f"https://lrclib.net/api/get?{q}", headers=hdr), timeout=15))
    except Exception:
        try:
            q2 = urllib.parse.urlencode({"q": f"{artist} {title}".strip()})
            res = json.load(urllib.request.urlopen(urllib.request.Request(f"https://lrclib.net/api/search?{q2}", headers=hdr), timeout=15))
            res = [r for r in res if abs((r.get("duration") or 0) - duration) < 8] or res
            data = res[0] if res else None
        except Exception:
            return None
    return data

def whisper_words(wav, lang, model_name):
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        print("faster-whisper missing (pip install faster-whisper); skipping transcription", file=sys.stderr); return []
    m = WhisperModel(model_name, compute_type="int8")
    segs, _ = m.transcribe(wav, language=None if lang == "auto" else lang[:2], word_timestamps=True, vad_filter=False)
    return [{"text": w.word.strip(), "startMs": round(w.start * 1000), "endMs": round(w.end * 1000)}
            for s in segs for w in (s.words or []) if w.word.strip()]

def norm(w): return re.sub(r"[^\w]", "", w.lower())

def apply_script(words, script_text):
    toks = script_text.split()
    a = [norm(w["text"]) for w in words]; b = [norm(t) for t in toks]
    out = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1): out.append({**words[i1 + k], "text": toks[j1 + k]})
        elif tag == "replace":
            n, m = i2 - i1, j2 - j1
            if n == m:
                for k in range(n): out.append({**words[i1 + k], "text": toks[j1 + k]})
            else:
                s, e = words[i1]["startMs"], words[i2 - 1]["endMs"]; st = (e - s) / m
                for k in range(m): out.append({"text": toks[j1 + k], "startMs": round(s + k * st), "endMs": round(s + (k + 1) * st)})
    return out

def words_from_lines(lines):
    """No word timing available: spread each line's words evenly over the line."""
    out = []
    for l in lines:
        ws = l["text"].split(); step = (l["endMs"] - l["startMs"]) / max(1, len(ws))
        for i, w in enumerate(ws):
            out.append({"text": w, "startMs": round(l["startMs"] + i * step), "endMs": round(l["startMs"] + (i + 1) * step)})
    return out

def lines_from_words(words, gap=700, max_words=8):
    lines, cur = [], []
    for i, w in enumerate(words):
        if cur and (w["startMs"] - cur[-1]["endMs"] > gap or len(cur) >= max_words):
            lines.append(cur); cur = []
        cur.append(w)
    if cur: lines.append(cur)
    return [{"text": " ".join(x["text"] for x in l), "startMs": l[0]["startMs"], "endMs": l[-1]["endMs"]} for l in lines]

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("source", help="URL or local file")
    ap.add_argument("--out", default="work/intake")
    ap.add_argument("--clip"); ap.add_argument("--audio-only", action="store_true")
    ap.add_argument("--lang", default="auto"); ap.add_argument("--lyrics", default="auto")
    ap.add_argument("--title", default=""); ap.add_argument("--artist", default="")
    ap.add_argument("--whisper-model", default="small"); ap.add_argument("--no-transcribe", action="store_true")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    info, video, kind = {}, None, "file"

    if re.match(r"^https?://", a.source):
        kind = "url"
        if not shutil.which("yt-dlp"): sys.exit("yt-dlp missing: pip install -U yt-dlp")
        fmt = ["-x", "--audio-format", "mp3"] if a.audio_only else ["-f", "bv*+ba/b", "--merge-output-format", "mp4"]
        tmpl = os.path.join(a.out, "dl.%(ext)s")
        run(["yt-dlp", "--no-playlist", "--write-info-json", "-o", tmpl] + fmt + [a.source])
        for f in os.listdir(a.out):
            if f.endswith(".info.json"):
                info = json.load(open(os.path.join(a.out, f), encoding="utf-8")); shutil.move(os.path.join(a.out, f), os.path.join(a.out, "info.json"))
        media = next((os.path.join(a.out, f) for f in sorted(os.listdir(a.out)) if f.startswith("dl.")), None)
        if not media: sys.exit("download produced no media file")
    else:
        if not os.path.exists(a.source): sys.exit(f"file not found: {a.source}")
        media = a.source

    ext = os.path.splitext(media)[1].lower()
    clip = parse_clip(a.clip)
    cut = ["-ss", str(clip[0]), "-to", str(clip[1])] if clip else []
    if ext in VIDEO_EXT and has_video(media) and not a.audio_only:
        video = os.path.join(a.out, "source.mp4")
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *cut, "-i", media, "-c:v", "libx264", "-crf", "16", "-c:a", "aac", "-pix_fmt", "yuv420p", video]
            if clip else ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", media, "-c", "copy", video] if ext == ".mp4" else
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", media, "-c:v", "libx264", "-crf", "16", "-c:a", "aac", "-pix_fmt", "yuv420p", video])
    audio_src = video or media
    mp3 = os.path.join(a.out, "audio.mp3"); wav = os.path.join(a.out, "audio16k.wav")
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *([] if video else cut), "-i", audio_src, "-vn", "-c:a", "libmp3lame", "-q:a", "2", mp3])
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", mp3, "-ac", "1", "-ar", "16000", wav])
    duration = probe_duration(mp3)
    song = guess_song(info, a.title, a.artist)

    lines, words, lsrc = [], [], "none"
    if a.lyrics != "none":
        user_file = a.lyrics if a.lyrics != "auto" and os.path.exists(a.lyrics) else None
        plain = None
        if user_file:
            txt = open(user_file, encoding="utf-8").read()
            lines = parse_lrc(txt); lsrc = "user"
            if not lines: plain, lsrc = txt, "user"
        else:
            hit = lrclib_lookup(song["title"], song["artist"], duration)
            if hit:
                if hit.get("syncedLyrics"): lines = parse_lrc(hit["syncedLyrics"]); lsrc = "lrclib"
                elif hit.get("plainLyrics"): plain, lsrc = hit["plainLyrics"], "lrclib"
        if not a.no_transcribe and (plain or not lines):
            w = whisper_words(wav, a.lang, a.whisper_model)
            if w:
                words = apply_script(w, re.sub(r"\s+", " ", plain)) if plain else w
                lines = lines_from_words(words)
                if lsrc == "none": lsrc = "whisper"
        if lines and not words: words = words_from_lines(lines)
        if lines and lsrc in ("user", "lrclib") and not a.no_transcribe:
            w = whisper_words(wav, a.lang, a.whisper_model)   # refine word timing inside known lines
            if w and len(w) >= len(words) * 0.5:
                words = apply_script(w, " ".join(l["text"] for l in lines)) or words
    json.dump(lines, open(os.path.join(a.out, "lyrics.lines.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(words, open(os.path.join(a.out, "lyrics.words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    manifest = {"input": {"type": kind, "source": a.source, "clip": a.clip}, "video": video, "audio": mp3, "audio16k": wav,
                "durationSec": round(duration, 3), "song": song, "lyrics": {"source": lsrc, "lines": len(lines), "words": len(words)},
                "files": {"lines": os.path.join(a.out, "lyrics.lines.json"), "words": os.path.join(a.out, "lyrics.words.json")},
                "meta": {k: info.get(k) for k in ("title", "uploader", "description", "track", "artist", "webpage_url", "thumbnail") if info.get(k)}}
    json.dump(manifest, open(os.path.join(a.out, "intake.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({k: manifest[k] for k in ("durationSec", "song", "lyrics")}, ensure_ascii=False))
    print(f"intake -> {os.path.join(a.out, 'intake.json')}")

if __name__ == "__main__":
    main()
