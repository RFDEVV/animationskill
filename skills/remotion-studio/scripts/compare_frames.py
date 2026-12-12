#!/usr/bin/env python3
"""Compare a reference video (or image) with the rendered video at given times; writes side-by-side images + scores.

Usage:
  python compare_frames.py ref/source.mp4 out/draft.mp4 --times 0.3,1.5,3 --out out/compare
  python compare_frames.py site/full_crop.png out/frame.png --image
"""
import argparse, os, subprocess
import numpy as np
from PIL import Image, ImageDraw

def frame(video, t, size):
    tmp = f"/tmp/_cmp_{os.getpid()}.png"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(t), "-i", video, "-frames:v", "1", tmp], check=True)
    return Image.open(tmp).convert("RGB").resize(size)

def score(a, b):
    A, B = np.asarray(a, dtype=np.float32), np.asarray(b, dtype=np.float32)
    mae = float(np.abs(A - B).mean() / 255.0)
    try:
        from skimage.metrics import structural_similarity as ssim
        return {"ssim": round(float(ssim(np.asarray(a.convert("L")), np.asarray(b.convert("L")))), 4), "mae": round(mae, 4)}
    except Exception:
        return {"similarity": round(1 - mae, 4), "mae": round(mae, 4)}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ref"); ap.add_argument("out_video")
    ap.add_argument("--times", default="0.5,2,4"); ap.add_argument("--out", default="out/compare")
    ap.add_argument("--image", action="store_true", help="inputs are images, not videos")
    ap.add_argument("--width", type=int, default=540)
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    if a.image:
        r = Image.open(a.ref).convert("RGB"); h = round(a.width * r.height / r.width)
        pairs = [("image", r.resize((a.width, h)), Image.open(a.out_video).convert("RGB").resize((a.width, h)))]
    else:
        ref0 = frame(a.ref, 0, (64, 64)); probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", a.ref], capture_output=True, text=True).stdout.strip().split(",")
        w, h = int(probe[0]), int(probe[1]); size = (a.width, round(a.width * h / w / 2) * 2)
        pairs = [(t, frame(a.ref, float(t), size), frame(a.out_video, float(t), size)) for t in a.times.split(",")]
    for t, r, o in pairs:
        s = score(r, o)
        diff = Image.fromarray(np.clip(np.abs(np.asarray(r, dtype=np.int16) - np.asarray(o, dtype=np.int16)) * 3, 0, 255).astype("uint8"))
        sheet = Image.new("RGB", (r.width * 3, r.height + 16), "black"); d = ImageDraw.Draw(sheet)
        for i, (im, label) in enumerate([(r, "reference"), (o, "mine"), (diff, "difference x3")]):
            sheet.paste(im, (i * r.width, 16)); d.text((i * r.width + 4, 2), label, fill="white")
        path = os.path.join(a.out, f"cmp_{t}.png"); sheet.save(path); print(f"t={t}: {s} -> {path}")

if __name__ == "__main__":
    main()
