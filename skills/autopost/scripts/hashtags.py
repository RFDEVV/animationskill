#!/usr/bin/env python3
"""Build exactly N hashtags: fixed tags first, then niche tags, then keywords from the video text.
Usage: python hashtags.py --text transcript.txt|lyrics.lines.json|"free text" --niche lyrics --count 10 [--must rfdevv vibecode fyp viral]
"""
import argparse, json, os, re
from collections import Counter

POOLS = {
    "coding": ["coding", "programmer", "ngoding", "developer", "javascript", "python", "code", "tech"],
    "lyrics": ["lirik", "lyrics", "lagu", "musik", "songlyrics", "storywa", "liriklagu", "music"],
    "sad": ["galau", "sad", "sadvibes", "sadstory", "galaubrutal", "patahhati", "storysad"],
    "roblox": ["roblox", "robloxindonesia", "robloxedit", "gaming", "robloxstory"],
    "minecraft": ["minecraft", "minecraftindonesia", "minecraftstory", "gaming", "voxel"],
    "website": ["website", "webdesign", "ui", "uiux", "promo", "bisnisonline", "umkm", "digitalmarketing"],
    "general": ["edit", "videoedit", "kontenkreator", "reels", "shorts", "trending"],
}
STOP = set("""yang dan di ke dari ini itu untuk dengan pada adalah juga atau saya aku kamu kita kami mereka dia ada tidak bisa akan sudah
 lagi aja nya the and for with that this you are was have not but from your all can will our out just like get one more what when
 baris satu dua tiga sama kalau karena jadi biar sih deh dong kok yah lah pun saja hanya masih sangat banget gak nggak udah""".split())

def load_text(v):
    if os.path.exists(v):
        raw = open(v, encoding="utf-8").read()
        try:
            data = json.loads(raw)
            if isinstance(data, list): return " ".join(str(x.get("text", x)) if isinstance(x, dict) else str(x) for x in data)
            if isinstance(data, dict): return json.dumps(data, ensure_ascii=False)
        except Exception: pass
        return raw
    return v

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--text", default=""); ap.add_argument("--niche", default="general", help=",".join(POOLS) + " (comma list ok)")
    ap.add_argument("--count", type=int, default=10)
    ap.add_argument("--must", nargs="*", default=["rfdevv", "vibecode", "fyp", "viral"])
    a = ap.parse_args()
    tags = []
    def add(t):
        t = re.sub(r"[^0-9A-Za-z_]", "", t.lower())
        if t and len(t) >= 3 and t not in tags and len(tags) < a.count: tags.append(t)
    for t in a.must: add(t)
    niches = [n.strip() for n in a.niche.split(",") if n.strip() in POOLS]
    budget = max(0, a.count - len(tags) - 2)          # keep at least 2 slots for keywords from the video
    i = 0
    while budget > 0 and niches and i < 8:
        for n in niches:
            if budget <= 0: break
            if i < len(POOLS[n]):
                before = len(tags); add(POOLS[n][i]); budget -= (len(tags) - before)
        i += 1
    words = [w for w in re.findall(r"[A-Za-z]{4,}", load_text(a.text).lower()) if w not in STOP]
    for w, _ in Counter(words).most_common(30): add(w)
    for t in POOLS["general"]: add(t)
    out = ["#" + t for t in tags]
    print(json.dumps({"hashtags": out, "text": " ".join(out)}, ensure_ascii=False))

if __name__ == "__main__":
    main()
