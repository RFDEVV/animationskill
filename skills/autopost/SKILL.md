---
name: autopost
description: >-
  /autopost = caption + hashtag writer and scheduled poster for finished videos. Writes a fitting caption (sad/galau, hype, edukasi, humor,
  misterius, "adios" style) from the video's real content, builds exactly 10 hashtags (#rfdevv #vibecode #fyp #viral + content-based tags),
  lets the user pick the posting time (timezone-aware, default WIB / Asia/Jakarta), and publishes or queues to TikTok, Instagram Reels, YouTube
  Shorts, or any webhook (n8n / Make / Zapier / Postiz / Buffer-style tools) through official APIs. Dry-run by default and always confirmed with
  the user first. Use for "auto post", "jadwalkan posting", "buatkan deskripsi dan tagar", "upload ke tiktok/ig/youtube jam sekian".
---

# /autopost

Turns a rendered `.mp4` into a ready post and (optionally) publishes it on schedule.

## Flow
1. **Collect**: video path, platforms (`tiktok`, `instagram`, `youtube`, `webhook`), language, caption style (`references/caption-styles.md`), posting time + timezone (default `Asia/Jakarta`).
   If missing, ask once (max 3 short questions).
2. **Understand the video**: use `work/intake/intake.json`, `lyrics.words.json` or `captions.json`, `project.json` titles. Caption must match what is really in the video.
3. **Hashtags (exactly 10)**:
   `python scripts/hashtags.py --text work/intake/lyrics.lines.json --niche lyrics --count 10`
   Always includes `#rfdevv #vibecode #fyp #viral` first, then content/niche tags, then keyword tags. Override the fixed ones with `--must` if the user wants others.
4. **Caption**: write 3 short variants in the chosen style; credit the song as `Judul - Artis` when music is used. Do not paste full lyrics into captions. No fake claims, no engagement bait that breaks platform rules.
5. **Preview + confirm**: show caption, the 10 hashtags, platforms, date/time with timezone. Wait for an explicit OK.
6. **Queue**: `python scripts/autopost.py add --video out/final.mp4 --platforms tiktok,instagram,youtube --post post.json --at "2026-12-13 19:30" --tz Asia/Jakarta --confirmed`
7. **Run**: `python scripts/autopost.py run` is a dry run. `run --live` posts everything that is due. For hands-off scheduling use `daemon --live` (PC/server must stay on) or a cron / Task Scheduler entry that runs `run --live` every 5 minutes.

`post.json`:
```json
{ "title": "Judul pendek (YouTube, max 100)", "caption": "isi caption", "hashtags": ["#rfdevv", "#vibecode", "#fyp", "#viral", "#coding", "#lirik", "#galau", "#ngoding", "#musik", "#storywa"] }
```


## Default mode: propose first, post only if approved
The user usually says "request dulu, nanti kasih ide". So:
1. **Propose**: when asked, suggest 2-3 video ideas (hook line, style, song/niche) and, for the chosen one, a posting time. Say plainly that times are general guidance (for Indonesia often around 11:30-13:00 or 19:00-21:30 WIB), not a guarantee; the user's own analytics are better.
2. **Wait for a clear yes** on idea, caption, 10 hashtags, platforms and time. No answer, "nanti dulu" or silence means **do not queue and do not post**.
3. **Safest delivery order** when the user has no preference: (a) TikTok in `inbox` mode (draft, user taps Post) and YouTube/Instagram through the official APIs, or (b) `webhook` to a tool that holds the logins, or (c) caption + schedule only with a reminder. Always dry-run first, then `--live`.
4. Never schedule recurring posts the user did not approve one by one.

## Platform reality (read before promising anything)
- **YouTube**: official Data API v3 upload. Needs a Google Cloud project, OAuth client (`client_secret.json`) and one login via `autopost.py auth youtube`. Videos ≤3 min and vertical are treated as Shorts; add `#Shorts`.
- **TikTok**: official Content Posting API. Default mode `inbox` sends the video to the user's TikTok drafts (the user taps Post). `direct` mode posts on its own, but apps that have not passed TikTok's audit can only post as private (SELF_ONLY). Needs a TikTok developer app and an access token with `video.upload` / `video.publish`.
- **Instagram Reels**: Graph API. Needs an Instagram Business/Creator account linked to a Facebook Page, an access token, and a **public URL** of the video (`--video-url`, e.g. cloud storage link).
- **webhook**: sends a JSON payload to `AUTOPOST_WEBHOOK_URL`; use it to hand off to n8n, Make, Zapier, Postiz, Buffer or similar tools that hold the logins.
- No password scraping and no browser bots on social accounts: they violate platform terms and get accounts banned. Tokens stay in environment variables or `~/.rfdevv/` and are never printed or committed.
- Setup steps for each platform: `references/platform-setup.md`.

## Safety rules
- Never post without the user's explicit confirmation of the final text, tags, platform list and time (`--confirmed` is only passed after that).
- Default is dry-run. `--live` is required for real posting.
- Do not post content the user does not own or have rights to (songs, footage, logos). Remind once if a third-party song is used.
