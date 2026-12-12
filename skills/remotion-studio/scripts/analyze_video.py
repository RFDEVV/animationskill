#!/usr/bin/env python3
"""Measure a reference video: size, fps, duration, scene cuts, keyframes, palette, contact sheet, audio, transcript.

Usage: python analyze_video.py ref/source.mp4 --out ref/analysis [--scene-threshold 0.25] [--every 0.5] [--no-transcribe]
"""
import argparse, json, os, re, subprocess, sys
from PIL import Image, ImageDraw

def run(cmd): return subprocess.run(cmd, capture_output=True, text=True)

def probe(path):
    r = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", path])
    j = json.loads(r.stdout); v = next(s for s in j["streams"] if s["codec_type"] == "video")
    num, den = (v.get("avg_frame_rate") or "30/1").split("/")
    fps = float(num) / float(den or 1)
    has_audio = any(s["codec_type"] == "audio" for s in j["streams"])
    return {"width": v["width"], "height": v["height"], "fps": round(fps, 3),
            "duration": float(j["format"]["duration"]), "hasAudio": has_audio,
            "aspect": f'{v["width"]}:{v["height"]}'}

def scene_cuts(path, thr):
    r = run(["ffmpeg", "-hide_banner", "-i", path, "-vf", f"select='gt(scene,{thr})',showinfo", "-an", "-f", "null", "-"])
    return [round(float(m), 3) for m in re.findall(r"pts_time:([\d.]+)", r.stderr)]

def grab(path, t, out, width=540):
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(t), "-i", path, "-frames:v", "1", "-vf", f"scale={width}:-2", out])

def palette(img_path, n=5):
    im = Image.open(img_path).convert("RGB").resize((96, 96))
    q = im.quantize(colors=n, method=Image.MEDIANCUT)
    pal = q.getpalette()[: n * 3]; counts = sorted(q.getcolors(), reverse=True)
    return ["#%02x%02x%02x" % tuple(pal[i*3:i*3+3]) for _, i in counts]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("--out", default="ref/analysis")
    ap.add_argument("--scene-threshold", type=float, default=0.25)
    ap.add_argument("--every", type=float, default=0.5); ap.add_argument("--no-transcribe", action="store_true")
    ap.add_argument("--lang", default="id")
    a = ap.parse_args()
    fr = os.path.join(a.out, "frames"); os.makedirs(fr, exist_ok=True)
    info = probe(a.video); dur = info["duration"]
    cuts = [0.0] + [c for c in scene_cuts(a.video, a.scene_threshold) if c > 0.2]
    scenes = [{"index": i, "startSec": s, "endSec": (cuts[i+1] if i+1 < len(cuts) else round(dur, 3))} for i, s in enumerate(cuts)]
    times = sorted(set([round(s["startSec"] + 0.05, 3) for s in scenes] + [round(k * a.every, 3) for k in range(int(dur / a.every) + 1) if k * a.every < dur]))
    files = []
    for t in times:
        p = os.path.join(fr, f"f_{t:08.3f}.jpg"); grab(a.video, t, p); files.append((t, p))
    for s in scenes:
        mid = (s["startSec"] + s["endSec"]) / 2
        p = os.path.join(fr, f"scene{s['index']:02d}_mid.jpg"); grab(a.video, mid, p)
        s["midFrame"] = p; s["palette"] = palette(p)
    # contact sheet
    th = 220; tw = int(th * info["width"] / info["height"]); cols = 8; rows = (len(files) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw, rows * (th + 14)), "black"); d = ImageDraw.Draw(sheet)
    for i, (t, p) in enumerate(files):
        im = Image.open(p).resize((tw, th)); x, y = (i % cols) * tw, (i // cols) * (th + 14)
        sheet.paste(im, (x, y + 14)); d.text((x + 3, y + 1), f"{t:.2f}s", fill="white")
    sheet.save(os.path.join(a.out, "contact_sheet.jpg"), quality=85)
    result = {"video": info, "sceneCuts": cuts, "scenes": scenes, "frames": [p for _, p in files]}
    if info["hasAudio"]:
        wav = os.path.join(a.out, "audio.wav")
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", a.video, "-vn", "-ac", "1", "-ar", "16000", wav])
        result["audio"] = wav
        if not a.no_transcribe:
            here = os.path.dirname(os.path.abspath(__file__))
            r = run([sys.executable, os.path.join(here, "transcribe_align.py"), wav, "--lang", a.lang, "--out", os.path.join(a.out, "transcript.json")])
            result["transcript"] = os.path.join(a.out, "transcript.json") if r.returncode == 0 else f"skipped: {r.stderr.strip()[-120:]}"
    json.dump(result, open(os.path.join(a.out, "analysis.json"), "w"), indent=1)
    print(f"{info['width']}x{info['height']} @ {info['fps']}fps, {dur:.2f}s, {len(scenes)} scenes")
    print(f"contact sheet: {os.path.join(a.out, 'contact_sheet.jpg')}\nreport: {os.path.join(a.out, 'analysis.json')}")

if __name__ == "__main__":
    main()
