#!/usr/bin/env python3
"""Queue and publish finished videos to YouTube, TikTok, Instagram Reels or a webhook.
Dry-run by default. Real posting needs --live. See references/platform-setup.md.

  python autopost.py add --video out/final.mp4 --platforms tiktok,instagram,youtube --post post.json --at "2026-12-13 19:30" --tz Asia/Jakarta --confirmed
  python autopost.py list | remove <id> | check | auth youtube --client-secret client_secret.json
  python autopost.py run [--live] [--now <id>] | daemon [--live] [--interval 60]
"""
import argparse, json, mimetypes, os, sys, time, urllib.error, urllib.parse, urllib.request, uuid
from datetime import datetime
from zoneinfo import ZoneInfo

HOME = os.path.join(os.path.expanduser("~"), ".rfdevv")
QUEUE = os.environ.get("AUTOPOST_QUEUE", "autopost/queue.json")

# ---------------- helpers ----------------
def load_queue():
    return json.load(open(QUEUE, encoding="utf-8")) if os.path.exists(QUEUE) else []

def save_queue(q):
    os.makedirs(os.path.dirname(QUEUE) or ".", exist_ok=True)
    json.dump(q, open(QUEUE, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

def build_text(post):
    return (post.get("caption", "").strip() + "\n\n" + " ".join(post.get("hashtags", []))).strip()

def http(method, url, headers=None, data=None, timeout=300):
    req = urllib.request.Request(url, data=data, method=method, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read().decode("utf-8", "replace")
            return r.status, (json.loads(body) if body.strip().startswith(("{", "[")) else body)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")[:600]

def secret(env, file, key):
    if os.environ.get(env): return os.environ[env]
    p = os.path.join(HOME, file)
    if os.path.exists(p): return json.load(open(p)).get(key)
    return None

def chunk_plan(size, chunk=10 * 1024 * 1024):
    """TikTok chunking: equal chunks, the last one absorbs the remainder."""
    if size <= chunk: return [(0, size - 1)]
    n = size // chunk; ranges = []
    for i in range(n):
        start = i * chunk; end = size - 1 if i == n - 1 else start + chunk - 1
        ranges.append((start, end))
    return ranges

# ---------------- adapters ----------------
def post_youtube(item, live):
    post = item["post"]; title = (post.get("title") or post.get("caption", "")[:90] or "Video")[:100]
    desc = build_text(post) + ("\n\n#Shorts" if "#shorts" not in build_text(post).lower() else "")
    if not live: return f"[dry-run] YouTube upload '{title}' ({os.path.basename(item['video'])})"
    try:
        from googleapiclient.discovery import build
        from googleapiclient.http import MediaFileUpload
        from google.oauth2.credentials import Credentials
    except ImportError:
        raise RuntimeError("pip install google-api-python-client google-auth-oauthlib")
    tok = os.path.join(HOME, "youtube_token.json")
    if not os.path.exists(tok): raise RuntimeError("run: autopost.py auth youtube --client-secret client_secret.json")
    yt = build("youtube", "v3", credentials=Credentials.from_authorized_user_file(tok))
    body = {"snippet": {"title": title, "description": desc, "tags": [t.lstrip("#") for t in post.get("hashtags", [])][:15], "categoryId": "10" if "music" in desc.lower() else "22"},
            "status": {"privacyStatus": item.get("privacy", "public"), "selfDeclaredMadeForKids": False}}
    req = yt.videos().insert(part="snippet,status", body=body, media_body=MediaFileUpload(item["video"], chunksize=-1, resumable=True))
    resp = None
    while resp is None: _, resp = req.next_chunk()
    return f"YouTube ok: https://youtube.com/watch?v={resp['id']}"

def post_tiktok(item, live):
    mode = item.get("tiktok_mode", "inbox"); text = build_text(item["post"])[:2200]
    size = os.path.getsize(item["video"]); ranges = chunk_plan(size)
    if not live: return f"[dry-run] TikTok {mode} ({size/1e6:.1f} MB, {len(ranges)} chunk(s))"
    tok = secret("TIKTOK_ACCESS_TOKEN", "tiktok.json", "access_token")
    if not tok: raise RuntimeError("set TIKTOK_ACCESS_TOKEN (see platform-setup.md)")
    hdr = {"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8"}
    src = {"source": "FILE_UPLOAD", "video_size": size, "chunk_size": ranges[0][1] - ranges[0][0] + 1 if len(ranges) == 1 else 10 * 1024 * 1024, "total_chunk_count": len(ranges)}
    if mode == "direct":
        url = "https://open.tiktokapis.com/v2/post/publish/video/init/"
        body = {"post_info": {"title": text, "privacy_level": item.get("tiktok_privacy", "SELF_ONLY"), "disable_comment": False}, "source_info": src}
    else:
        url = "https://open.tiktokapis.com/v2/post/publish/inbox/video/init/"; body = {"source_info": src}
    code, r = http("POST", url, hdr, json.dumps(body).encode())
    if code != 200 or not isinstance(r, dict) or r.get("error", {}).get("code") not in (None, "ok"):
        raise RuntimeError(f"TikTok init failed {code}: {r}")
    up = r["data"]["upload_url"]; pid = r["data"]["publish_id"]
    with open(item["video"], "rb") as f:
        for a, b in ranges:
            f.seek(a); chunk = f.read(b - a + 1)
            c, rr = http("PUT", up, {"Content-Type": "video/mp4", "Content-Range": f"bytes {a}-{b}/{size}", "Content-Length": str(len(chunk))}, chunk)
            if c not in (200, 201, 206): raise RuntimeError(f"TikTok upload failed {c}: {rr}")
    return f"TikTok {mode} ok (publish_id {pid}). " + ("Open TikTok > inbox to finish the post." if mode == "inbox" else "")

def post_instagram(item, live):
    url = item.get("video_url")
    if not live: return f"[dry-run] Instagram Reel from {url or 'MISSING --video-url'}"
    if not url: raise RuntimeError("Instagram needs a public --video-url")
    uid, tok = secret("IG_USER_ID", "instagram.json", "user_id"), secret("IG_ACCESS_TOKEN", "instagram.json", "access_token")
    if not (uid and tok): raise RuntimeError("set IG_USER_ID and IG_ACCESS_TOKEN")
    g = f"https://graph.facebook.com/{os.environ.get('IG_GRAPH_VERSION', 'v21.0')}"
    q = urllib.parse.urlencode({"media_type": "REELS", "video_url": url, "caption": build_text(item["post"]), "share_to_feed": "true", "access_token": tok})
    c, r = http("POST", f"{g}/{uid}/media?{q}")
    if c != 200: raise RuntimeError(f"IG container failed {c}: {r}")
    cid = r["id"]
    for _ in range(60):
        c, r = http("GET", f"{g}/{cid}?fields=status_code&access_token={tok}")
        if isinstance(r, dict) and r.get("status_code") == "FINISHED": break
        if isinstance(r, dict) and r.get("status_code") == "ERROR": raise RuntimeError(f"IG processing error: {r}")
        time.sleep(5)
    c, r = http("POST", f"{g}/{uid}/media_publish?" + urllib.parse.urlencode({"creation_id": cid, "access_token": tok}))
    if c != 200: raise RuntimeError(f"IG publish failed {c}: {r}")
    return f"Instagram ok (media id {r.get('id')})"

def post_webhook(item, live):
    u = os.environ.get("AUTOPOST_WEBHOOK_URL")
    payload = {"platforms": item["platforms"], "caption": item["post"].get("caption"), "hashtags": item["post"].get("hashtags"), "title": item["post"].get("title"),
               "scheduledAt": item["at"], "video_url": item.get("video_url"), "video_file": os.path.abspath(item["video"])}
    if not live: return f"[dry-run] webhook {u or 'MISSING AUTOPOST_WEBHOOK_URL'}"
    if not u: raise RuntimeError("set AUTOPOST_WEBHOOK_URL")
    h = {"Content-Type": "application/json"}
    if os.environ.get("AUTOPOST_WEBHOOK_TOKEN"): h["Authorization"] = "Bearer " + os.environ["AUTOPOST_WEBHOOK_TOKEN"]
    c, r = http("POST", u, h, json.dumps(payload).encode())
    if c >= 300: raise RuntimeError(f"webhook failed {c}: {r}")
    return f"webhook ok ({c})"

ADAPTERS = {"youtube": post_youtube, "tiktok": post_tiktok, "instagram": post_instagram, "webhook": post_webhook}

# ---------------- commands ----------------
def cmd_add(a):
    if not a.confirmed: sys.exit("Refusing to queue: show the final caption, 10 hashtags, platforms and time to the user first, then re-run with --confirmed.")
    if not os.path.exists(a.video): sys.exit(f"video not found: {a.video}")
    post = json.load(open(a.post, encoding="utf-8")) if a.post else {"caption": a.caption or "", "hashtags": []}
    tz = ZoneInfo(a.tz)
    when = datetime.now(tz) if a.at in (None, "now") else datetime.strptime(a.at, "%Y-%m-%d %H:%M").replace(tzinfo=tz)
    plats = [p.strip() for p in a.platforms.split(",") if p.strip()]
    bad = [p for p in plats if p not in ADAPTERS]
    if bad: sys.exit(f"unknown platform(s): {bad}. choose from {list(ADAPTERS)}")
    item = {"id": uuid.uuid4().hex[:8], "video": a.video, "platforms": plats, "post": post, "at": when.isoformat(), "tz": a.tz, "video_url": a.video_url,
            "tiktok_mode": a.tiktok_mode, "tiktok_privacy": a.tiktok_privacy, "privacy": a.privacy, "status": "queued", "log": []}
    q = load_queue(); q.append(item); save_queue(q)
    print(f"queued {item['id']} for {when.strftime('%Y-%m-%d %H:%M %Z')} -> {', '.join(plats)}")

def cmd_list(a):
    for i in load_queue():
        print(f"{i['id']}  {i['at'][:16]} {i['tz']}  {','.join(i['platforms'])}  [{i['status']}]  {os.path.basename(i['video'])}")

def cmd_remove(a):
    q = [i for i in load_queue() if i["id"] != a.id]; save_queue(q); print("removed", a.id)

def run_due(live, only=None):
    q = load_queue(); now = datetime.now().astimezone(); changed = False
    for it in q:
        if it["status"] not in ("queued", "partial"): continue
        if only and it["id"] != only: continue
        if not only and datetime.fromisoformat(it["at"]) > now: continue
        remaining = [p for p in it["platforms"] if p not in it.get("done", [])]
        for p in remaining:
            try:
                msg = ADAPTERS[p](it, live); it["log"].append(f"{p}: {msg}"); print(f"{it['id']} {msg}")
                if live: it.setdefault("done", []).append(p)
            except Exception as e:
                it["log"].append(f"{p}: ERROR {e}"); print(f"{it['id']} {p} ERROR: {e}", file=sys.stderr)
        if live:
            it["status"] = "posted" if len(it.get("done", [])) == len(it["platforms"]) else "partial"; changed = True
    if changed: save_queue(q)

def cmd_run(a): run_due(a.live, a.now)

def cmd_daemon(a):
    print(f"daemon started (live={a.live}); Ctrl+C to stop")
    while True:
        run_due(a.live); time.sleep(a.interval)

def cmd_check(a):
    rows = [("youtube token", os.path.exists(os.path.join(HOME, "youtube_token.json"))),
            ("tiktok token", bool(secret("TIKTOK_ACCESS_TOKEN", "tiktok.json", "access_token"))),
            ("instagram id+token", bool(secret("IG_USER_ID", "instagram.json", "user_id") and secret("IG_ACCESS_TOKEN", "instagram.json", "access_token"))),
            ("webhook url", bool(os.environ.get("AUTOPOST_WEBHOOK_URL")))]
    for n, ok in rows: print(f"  [{'ok' if ok else '--'}] {n}")

def cmd_auth(a):
    if a.platform != "youtube": sys.exit("only youtube has a built-in login flow; for TikTok/Instagram see platform-setup.md")
    try:
        from google_auth_oauthlib.flow import InstalledAppFlow
    except ImportError:
        sys.exit("pip install google-auth-oauthlib google-api-python-client")
    flow = InstalledAppFlow.from_client_secrets_file(a.client_secret, ["https://www.googleapis.com/auth/youtube.upload"])
    creds = flow.run_local_server(port=0); os.makedirs(HOME, exist_ok=True)
    open(os.path.join(HOME, "youtube_token.json"), "w").write(creds.to_json()); print("saved ~/.rfdevv/youtube_token.json")

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("add"); s.add_argument("--video", required=True); s.add_argument("--platforms", required=True)
    s.add_argument("--post"); s.add_argument("--caption"); s.add_argument("--at"); s.add_argument("--tz", default="Asia/Jakarta")
    s.add_argument("--video-url"); s.add_argument("--tiktok-mode", choices=["inbox", "direct"], default="inbox")
    s.add_argument("--tiktok-privacy", default="SELF_ONLY"); s.add_argument("--privacy", default="public"); s.add_argument("--confirmed", action="store_true"); s.set_defaults(f=cmd_add)
    sub.add_parser("list").set_defaults(f=cmd_list)
    s = sub.add_parser("remove"); s.add_argument("id"); s.set_defaults(f=cmd_remove)
    s = sub.add_parser("run"); s.add_argument("--live", action="store_true"); s.add_argument("--now", help="post this queue id immediately"); s.set_defaults(f=cmd_run)
    s = sub.add_parser("daemon"); s.add_argument("--live", action="store_true"); s.add_argument("--interval", type=int, default=60); s.set_defaults(f=cmd_daemon)
    sub.add_parser("check").set_defaults(f=cmd_check)
    s = sub.add_parser("auth"); s.add_argument("platform"); s.add_argument("--client-secret", default="client_secret.json"); s.set_defaults(f=cmd_auth)
    a = ap.parse_args(); a.f(a)

if __name__ == "__main__":
    main()
