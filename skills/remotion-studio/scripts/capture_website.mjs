#!/usr/bin/env node
// Capture a website for video use: screenshots, favicon/logo, colors, fonts, text.
// Usage: node capture_website.mjs <url> [outDir=public/site] [--sections 8] [--wait 2500] [--hide ".cookie,.popup"] [--record]
// Setup: npm i playwright && npx playwright install chromium
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const VALUE_FLAGS = new Set(['--sections', '--wait', '--hide']);
const positional = []; const flags = {};
for (let i = 0; i < argv.length; i++) {
  if (VALUE_FLAGS.has(argv[i])) flags[argv[i].slice(2)] = argv[++i];
  else if (argv[i].startsWith('--')) flags[argv[i].slice(2)] = true;
  else positional.push(argv[i]);
}
const url = positional[0];
const outDir = positional[1] || 'public/site';
const opt = (n, d) => (flags[n] !== undefined ? flags[n] : d);
const sections = parseInt(opt('sections', '8'), 10);
const wait = parseInt(opt('wait', '2500'), 10);
const hide = opt('hide', '');
const record = Boolean(flags.record);
if (!url) { console.error('Usage: node capture_website.mjs <url> [outDir] [--sections 8] [--wait 2500] [--hide ".sel"] [--record]'); process.exit(1); }

let playwright;
try { playwright = await import('playwright'); } catch { console.error('playwright missing: npm i playwright && npx playwright install chromium'); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });
const { chromium } = playwright;
const browser = await chromium.launch();

async function prep(page) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(wait);
  const css = ['[class*="cookie" i] button', '#onetrust-accept-btn-handler', hide].filter(Boolean);
  for (const sel of css) {
    if (sel.includes('button') || sel.startsWith('#')) await page.locator(sel).first().click({ timeout: 800 }).catch(() => {});
  }
  if (hide) await page.addStyleTag({ content: `${hide}{display:none !important}` });
  // trigger lazy loading
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(120); }
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
}

// ---- desktop ----
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await desktop.newPage();
await prep(page);
await page.screenshot({ path: path.join(outDir, 'hero.png') });
await page.screenshot({ path: path.join(outDir, 'full.png'), fullPage: true });
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const n = Math.min(sections, Math.max(1, Math.ceil(total / 900)));
for (let i = 0; i < n; i++) {
  await page.evaluate((y) => window.scrollTo(0, y), i * 900); await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(outDir, `section-${String(i + 1).padStart(2, '0')}.png`) });
}

// ---- metadata ----
const meta = await page.evaluate(() => {
  const abs = (u) => { try { return new URL(u, location.href).href; } catch { return null; } };
  const q = (s) => document.querySelector(s);
  const cs = (el, p) => (el ? getComputedStyle(el)[p] : null);
  const btn = q('a[class*="btn" i], button[class*="btn" i], a[class*="button" i], button[type=submit], button');
  const icons = [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="shortcut icon"]')]
    .map((l) => ({ rel: l.rel, href: abs(l.getAttribute('href')), sizes: l.sizes?.value || '' })).filter((i) => i.href);
  const logos = [...document.querySelectorAll('img')].filter((i) => /logo/i.test(`${i.src} ${i.alt} ${i.className} ${i.id}`))
    .slice(0, 4).map((i) => abs(i.currentSrc || i.src));
  return {
    title: document.title, url: location.href, lang: document.documentElement.lang || null,
    description: q('meta[name="description"]')?.content || q('meta[property="og:description"]')?.content || null,
    ogImage: abs(q('meta[property="og:image"]')?.content), themeColor: q('meta[name="theme-color"]')?.content || null,
    icons, logos,
    h1: [...document.querySelectorAll('h1')].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 3),
    h2: [...document.querySelectorAll('h2')].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 10),
    ctas: [...document.querySelectorAll('a, button')].map((e) => e.innerText.trim()).filter((t) => t && t.length < 32 && /daftar|beli|pesan|coba|mulai|gratis|get|buy|start|try|sign|order|download|book|contact|hubungi/i.test(t)).slice(0, 8),
    colors: { bodyBg: cs(document.body, 'backgroundColor'), text: cs(document.body, 'color'), primary: cs(btn, 'backgroundColor'), primaryText: cs(btn, 'color'), link: cs(q('a'), 'color') },
    fonts: { body: cs(document.body, 'fontFamily'), heading: cs(q('h1, h2'), 'fontFamily') },
    pageHeight: document.documentElement.scrollHeight,
  };
});

// ---- assets ----
async function save(u, name) {
  if (!u) return null;
  try {
    const r = await desktop.request.get(u, { timeout: 15000 });
    if (!r.ok()) return null;
    const ct = r.headers()['content-type'] || '';
    const ext = ct.includes('svg') ? 'svg' : ct.includes('icon') || u.endsWith('.ico') ? 'ico' : ct.includes('jpeg') ? 'jpg' : ct.includes('webp') ? 'webp' : 'png';
    const file = `${name}.${ext}`; fs.writeFileSync(path.join(outDir, file), await r.body()); return file;
  } catch { return null; }
}
const saved = {};
const pick = (re) => meta.icons.filter((i) => re.test(i.rel)).sort((a, b) => parseInt(b.sizes) - parseInt(a.sizes))[0]?.href;
saved.favicon = await save(pick(/icon/) || new URL('/favicon.ico', url).href, 'favicon');
saved.appleTouchIcon = await save(pick(/apple/), 'apple-touch-icon');
saved.og = await save(meta.ogImage, 'og');
saved.logos = [];
for (let i = 0; i < meta.logos.length; i++) { const f = await save(meta.logos[i], `logo-${i + 1}`); if (f) saved.logos.push(f); }
// convert .ico/.webp/.svg favicon to png when ffmpeg exists
try {
  const { execFileSync } = await import('node:child_process');
  for (const k of ['favicon', 'appleTouchIcon']) {
    const f = saved[k]; if (f && !f.endsWith('.png')) {
      const dst = f.replace(/\.\w+$/, '.png');
      try { execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(outDir, f), '-vf', 'scale=256:256:force_original_aspect_ratio=decrease', path.join(outDir, dst)]); saved[k] = dst; } catch {}
    }
  }
} catch {}

// ---- mobile ----
const iphone = playwright.devices['iPhone 13'] || { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const mobile = await browser.newContext({ ...iphone, deviceScaleFactor: 2 });
const mp = await mobile.newPage(); await prep(mp);
await mp.screenshot({ path: path.join(outDir, 'mobile-hero.png') });
await mp.screenshot({ path: path.join(outDir, 'mobile-full.png'), fullPage: true });
await mobile.close();

// ---- tablet (iPad-like, HD @2x) ----
const tablet = await browser.newContext({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
const tp = await tablet.newPage(); await prep(tp);
await tp.screenshot({ path: path.join(outDir, 'tablet-hero.png') });
await tp.screenshot({ path: path.join(outDir, 'tablet-full.png'), fullPage: true });
await tablet.close();

// ---- desktop hero in HD (@2x) for 1440p / 4K renders ----
const hd = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const hp = await hd.newPage(); await prep(hp);
await hp.screenshot({ path: path.join(outDir, 'hero-hd.png') });
await hd.close();

// ---- optional smooth scroll recording ----
if (record) {
  const rc = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: outDir, size: { width: 1440, height: 900 } } });
  const rp = await rc.newPage(); await prep(rp);
  const H = await rp.evaluate(() => document.documentElement.scrollHeight);
  await rp.evaluate(async (H) => { await new Promise((res) => { let y = 0; const t = setInterval(() => { y += 6; window.scrollTo(0, y); if (y >= H - innerHeight) { clearInterval(t); res(); } }, 16); }); }, H);
  await rp.waitForTimeout(500); const v = rp.video(); await rc.close();
  try { fs.renameSync(await v.path(), path.join(outDir, 'scroll.webm')); } catch {}
}

await desktop.close(); await browser.close();
fs.writeFileSync(path.join(outDir, 'site.json'), JSON.stringify({ ...meta, saved, capturedAt: new Date().toISOString() }, null, 2));
console.log(`Captured ${url}\n -> ${outDir}  (hero, hero-hd, full, ${n} sections, mobile, tablet, assets, site.json)`);
