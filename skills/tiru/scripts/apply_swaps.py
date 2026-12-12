#!/usr/bin/env python3
"""Apply swap.json to a Remotion project.json (and optional text files).
Usage: python apply_swaps.py --project public/project.json --swap work/swap.json [--files src/a.ts src/b.tsx] [--fit-logo] [--dry-run]
"""
import argparse, json, os, re, shutil, sys

def walk(o, fn):
    if isinstance(o, dict): return {k: walk(v, fn) for k, v in o.items()}
    if isinstance(o, list): return [walk(v, fn) for v in o]
    if isinstance(o, str): return fn(o)
    return o

def fit_square(src, dst, size=512, pad=0.12):
    try:
        from PIL import Image
    except ImportError:
        shutil.copy(src, dst); return dst
    im = Image.open(src).convert("RGBA"); box = int(size * (1 - 2 * pad)); im.thumbnail((box, box))
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0)); canvas.paste(im, ((size - im.width) // 2, (size - im.height) // 2), im)
    canvas.save(dst); return dst

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", default="public/project.json"); ap.add_argument("--swap", required=True)
    ap.add_argument("--files", nargs="*", default=[]); ap.add_argument("--fit-logo", action="store_true"); ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    swap = json.load(open(a.swap, encoding="utf-8")); proj = json.load(open(a.project, encoding="utf-8"))
    pub = os.path.join(os.path.dirname(os.path.abspath(a.project)))
    hits = {}

    def sub_text(s):
        for k, v in (swap.get("text") or {}).items():
            if not v and v != "": continue
            if k.startswith("re:"):
                s2, n = re.subn(k[3:], v, s)
            else:
                n = s.count(k); s2 = s.replace(k, v)
            if n: hits[k] = hits.get(k, 0) + n; s = s2
        for k, v in (swap.get("colors") or {}).items():
            if not v: continue
            s2, n = re.subn(re.escape(k), v, s, flags=re.I)
            if n: hits[k] = hits.get(k, 0) + n; s = s2
        return s

    def place(src, sub):
        if not src: return None
        if not os.path.exists(src): print(f"warning: missing asset {src}", file=sys.stderr); return None
        os.makedirs(os.path.join(pub, sub), exist_ok=True)
        name = os.path.basename(src); dst = os.path.join(pub, sub, name)
        shutil.copy(src, dst); return f"{sub}/{name}"

    proj = walk(proj, sub_text)
    assets = swap.get("assets") or {}
    logo = place(assets.get("logo"), "images"); fav = place(assets.get("favicon"), "images")
    if a.fit_logo:
        for key, rel in (("logo", logo), ("favicon", fav)):
            if rel and not rel.lower().endswith(".svg"):
                p = os.path.join(pub, rel); fit_square(p, p)
    for sc in proj.get("scenes", []):
        if logo and "logo" in sc: sc["logo"] = logo; hits["assets.logo"] = hits.get("assets.logo", 0) + 1
        if fav and "favicon" in sc: sc["favicon"] = fav; hits["assets.favicon"] = hits.get("assets.favicon", 0) + 1
        im = (assets.get("images") or {}).get(sc.get("id"))
        if im and (r := place(im, "images")): sc["image"] = r; hits[f"image:{sc['id']}"] = 1
        vd = (assets.get("videos") or {}).get(sc.get("id"))
        if vd and (r := place(vd, "video")): sc["src"] = r; hits[f"video:{sc['id']}"] = 1
        if swap.get("device") and sc.get("type") == "screenshot":
            sc["device"] = swap["device"]; hits["device"] = hits.get("device", 0) + 1
    for k, v in (swap.get("audio") or {}).items():
        if v:
            r = place(v, "audio")
            if r: proj.setdefault("audio", {})[k] = r; hits[f"audio.{k}"] = 1
    proj.setdefault("meta", {}).update({k: v for k, v in (swap.get("meta") or {}).items() if v not in ("", None)})

    for f in a.files:
        txt = open(f, encoding="utf-8").read(); new = sub_text(txt)
        if new != txt and not a.dry_run: open(f, "w", encoding="utf-8").write(new)

    wanted = list((swap.get("text") or {}).keys()) + [k for k, v in (swap.get("colors") or {}).items() if v]
    for k in wanted:
        if k not in hits: print(f"warning: no match for '{k}'", file=sys.stderr)
    if not a.dry_run:
        shutil.copy(a.project, a.project + ".bak"); json.dump(proj, open(a.project, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(("DRY RUN " if a.dry_run else "") + f"applied: {json.dumps(hits, ensure_ascii=False)}")

if __name__ == "__main__":
    main()
