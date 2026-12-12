# Platform setup (one time)

Credentials live in environment variables or `~/.rfdevv/` and are never printed. Check what is ready: `python scripts/autopost.py check`.

## YouTube (official, Shorts)
1. Google Cloud Console: create a project, enable **YouTube Data API v3**, create an **OAuth client ID (Desktop app)**, download as `client_secret.json`.
2. `pip install google-api-python-client google-auth-oauthlib`
3. `python scripts/autopost.py auth youtube --client-secret client_secret.json` (browser login once; saves `~/.rfdevv/youtube_token.json`).
Note: uploads from a new unverified API project can be locked to private until the project is audited by Google. Check status in YouTube Studio.

## TikTok (official Content Posting API)
1. Register an app at developers.tiktok.com, add **Content Posting API**, request scopes `video.upload` (drafts) and/or `video.publish` (direct post).
2. Obtain a user access token for the account (OAuth). Save as env `TIKTOK_ACCESS_TOKEN` (or `~/.rfdevv/tiktok.json` with `{"access_token": "..."}`).
3. Mode `inbox` (default): video goes to the account's TikTok drafts; the user opens the notification and taps Post. Mode `direct`: posts automatically but unaudited apps can only post privately (SELF_ONLY) until TikTok approves the app.
Tokens expire; refresh with TikTok's refresh-token flow.

## Instagram Reels (Graph API)
1. Instagram **Business or Creator** account connected to a Facebook Page; Meta developer app with `instagram_content_publish`.
2. Env: `IG_USER_ID`, `IG_ACCESS_TOKEN` (long-lived), optional `IG_GRAPH_VERSION` (default v21.0).
3. The video must be at a **public HTTPS URL** when posting: pass `--video-url`. Upload the mp4 to any storage that gives a direct link (S3, R2, Supabase, your server).

## Webhook (n8n, Make, Zapier, Postiz, Buffer-style tools)
Set `AUTOPOST_WEBHOOK_URL` (and optional `AUTOPOST_WEBHOOK_TOKEN`). The payload contains platform list, caption, hashtags, scheduled time, and the video URL when `--video-url` is given. Let that tool hold the social logins.

## Running on a schedule
- Quick: `python scripts/autopost.py daemon --live` (keep the machine on).
- Cron (Linux/macOS): `*/5 * * * * cd /path/project && python scripts/autopost.py run --live`
- Windows Task Scheduler: run the same command every 5 minutes.
