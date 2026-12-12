#!/usr/bin/env python3
"""Create a swap.json skeleton from analysis.json (remotion-studio/scripts/analyze_video.py output).
Usage: python make_swap_template.py work/ref/analysis/analysis.json --out work/swap.json
The agent then fills the empty values after looking at the frames and asking the user.
"""
import argparse, json, os
ap = argparse.ArgumentParser(); ap.add_argument("analysis"); ap.add_argument("--out", default="work/swap.json"); a = ap.parse_args()
an = json.load(open(a.analysis, encoding="utf-8"))
pal = []
for s in an.get("scenes", []):
    for c in s.get("palette", [])[:3]:
        if c not in pal: pal.append(c)
v = an.get("video", {})
swap = {
    "_note": "Fill values; delete unused keys. text: old -> new, colors: hex -> hex, assets: file paths, device: phone|tablet|laptop|desktop.",
    "_reference": {"aspect": v.get("aspect"), "fps": v.get("fps"), "durationSec": v.get("duration"), "scenes": len(an.get("scenes", []))},
    "text": {}, "colors": {c: "" for c in pal[:6]},
    "assets": {"logo": "", "favicon": "", "images": {}, "videos": {}},
    "device": "", "audio": {}, "meta": {},
}
os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
json.dump(swap, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(f"swap template -> {a.out}  ({len(pal)} palette colours found)")
