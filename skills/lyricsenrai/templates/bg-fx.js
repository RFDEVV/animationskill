// ============================================================================
// LYRICSENRAI PRO — DYNAMIC MOOD BACKGROUNDS, GLASS RAIN, HEARTS, CATS & INTRO
// Deterministic frame-by-frame canvas renderer (safe at 60/120fps, zero timers).
// ============================================================================

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smoothstep = (a, b, x) => {
  const u = clamp((x - a) / (b - a || 1e-6));
  return u * u * (3 - 2 * u);
};

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

const KEYWORD_THEMES = [
  { re: /\b(pecah|patah|retak|hancur|broken|shatter|tears|tangis|luka|perih|cry)\b/i, theme: 'broken_heart' },
  { re: /\b(hujan|rain|gerimis|badai|basah|storm|drop|air)\b/i, theme: 'rain_glass' },
  { re: /\b(kucing|cat|meow|meong|neko|kitty)\b/i, theme: 'cats' },
  { re: /\b(cinta|sayang|hati|lope|love|heart|rindu|miss|crush)\b/i, theme: 'hearts' },
];

export function resolveThemeForTime(t, meta, lines, activeLineIdx) {
  const cfg = meta.bgFx || {};
  if (!cfg.enabled) return 'none';
  if (Array.isArray(cfg.cues)) {
    for (let i = cfg.cues.length - 1; i >= 0; i--) {
      if (t >= cfg.cues[i].t0 && (cfg.cues[i].t1 == null || t <= cfg.cues[i].t1)) {
        return cfg.cues[i].theme;
      }
    }
  }
  if (cfg.autoTheme && lines && lines[activeLineIdx]) {
    const txt = (lines[activeLineIdx].tokens || []).map((k) => k.text).join(' ');
    for (const rule of KEYWORD_THEMES) {
      if (rule.re.test(txt)) return rule.theme;
    }
  }
  return cfg.mode || 'none';
}

function drawHeartPath(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.32);
  ctx.bezierCurveTo(x - r * 1.15, y - r * 0.45, x - r * 0.65, y - r * 1.35, x, y - r * 0.55);
  ctx.bezierCurveTo(x + r * 0.65, y - r * 1.35, x + r * 1.15, y - r * 0.45, x, y + r * 0.32);
  ctx.closePath();
}

function drawCatSilhouette(ctx, cx, cy, scale, blink, bob) {
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(scale, scale);
  // Head + ears
  ctx.fillStyle = 'rgba(255, 210, 63, 0.22)';
  ctx.strokeStyle = 'rgba(255, 210, 63, 0.78)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-48, -10);
  ctx.lineTo(-56, -68);
  ctx.lineTo(-18, -38);
  ctx.quadraticCurveTo(0, -44, 18, -38);
  ctx.lineTo(56, -68);
  ctx.lineTo(48, -10);
  ctx.quadraticCurveTo(56, 38, 0, 44);
  ctx.quadraticCurveTo(-56, 38, -48, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eyes (blink smoothly)
  const eyeH = Math.max(1.5, 9 * (1 - blink));
  ctx.fillStyle = '#00f5d4';
  ctx.beginPath();
  ctx.ellipse(-20, -4, 7, eyeH, 0, 0, Math.PI * 2);
  ctx.ellipse(20, -4, 7, eyeH, 0, 0, Math.PI * 2);
  ctx.fill();

  // Whiskers
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 30, 8); ctx.lineTo(s * 68, 2);
    ctx.moveTo(s * 30, 15); ctx.lineTo(s * 68, 17);
    ctx.stroke();
  }
  ctx.restore();
}

export class DynamicBgFx {
  constructor(width = 1080, height = 1920) {
    this.w = width;
    this.h = height;
    this.bgCanvas = document.createElement('canvas');
    this.bgCanvas.width = width;
    this.bgCanvas.height = height;
    this.bgCtx = this.bgCanvas.getContext('2d');

    this.fxCanvas = document.createElement('canvas');
    this.fxCanvas.width = width;
    this.fxCanvas.height = height;
    this.fxCtx = this.fxCanvas.getContext('2d');

    this.customImg = null;
    this.customSrcLoaded = '';
  }

  maybeLoadCustom(src) {
    if (!src || src === this.customSrcLoaded) return;
    this.customSrcLoaded = src;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { this.customImg = img; };
    img.src = src;
  }

  render(t, meta, lines, activeLineIdx, bpm = 120) {
    const { w, h, bgCtx, fxCtx } = this;
    bgCtx.clearRect(0, 0, w, h);
    fxCtx.clearRect(0, 0, w, h);

    const cfg = meta.bgFx || {};
    if (cfg.customBg) this.maybeLoadCustom(cfg.customBg);
    const activeTheme = resolveThemeForTime(t, meta, lines, activeLineIdx);
    const beatPulse = Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * 2 * (bpm / 60)), 3);

    // 1. Optional Custom Background Image behind monitor
    if ((activeTheme === 'custom' || cfg.alwaysShowCustom) && this.customImg) {
      bgCtx.save();
      bgCtx.globalAlpha = cfg.customOpacity ?? 0.55;
      const scale = Math.max(w / this.customImg.width, h / this.customImg.height);
      const dw = this.customImg.width * scale;
      const dh = this.customImg.height * scale;
      bgCtx.drawImage(this.customImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      bgCtx.restore();
    }

    // 2. Dynamic Mood Themes
    if (activeTheme === 'rain_glass') {
      // Atmospheric deep blue mist behind OLED
      const grad = bgCtx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(10, 26, 56, 0.42)');
      grad.addColorStop(1, 'rgba(4, 10, 24, 0.12)');
      bgCtx.fillStyle = grad;
      bgCtx.fillRect(0, 0, w, h);

      // Rain streaks + glass droplets on screen foreground
      fxCtx.save();
      for (let i = 0; i < 65; i++) {
        const speed = 780 + hash(i * 3.1) * 620;
        const x0 = hash(i * 7.3) * (w + 180) - 90;
        const y = ((hash(i * 11.7) * h + t * speed) % (h + 180)) - 90;
        const len = 34 + hash(i * 5.9) * 58;
        fxCtx.strokeStyle = `rgba(147, 210, 255, ${0.14 + hash(i * 2.3) * 0.22})`;
        fxCtx.lineWidth = 1.6 + hash(i * 1.9) * 1.4;
        fxCtx.beginPath();
        fxCtx.moveTo(x0, y);
        fxCtx.lineTo(x0 - len * 0.14, y + len);
        fxCtx.stroke();
      }
      // Sliding water beads on screen glass ("hujan air nembus layar")
      for (let i = 0; i < 24; i++) {
        const dx = hash(i * 19.3) * w;
        const dy = ((hash(i * 23.1) * h + t * (52 + hash(i * 4.1) * 75)) % (h + 60)) - 30;
        const r = 4.5 + hash(i * 8.7) * 7.5;
        fxCtx.fillStyle = 'rgba(205, 238, 255, 0.24)';
        fxCtx.beginPath();
        fxCtx.ellipse(dx, dy, r * 0.72, r * 1.15, 0, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        fxCtx.beginPath();
        fxCtx.arc(dx - r * 0.2, dy - r * 0.35, r * 0.22, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    } else if (activeTheme === 'hearts') {
      bgCtx.save();
      for (let i = 0; i < 20; i++) {
        const x = hash(i * 13.7) * w + Math.sin(t * 1.4 + i) * 36;
        const y = h - ((hash(i * 5.3) * h + t * (90 + hash(i * 2.1) * 90)) % (h + 140)) + 70;
        const r = (22 + hash(i * 9.1) * 32) * (1 + beatPulse * 0.14);
        bgCtx.fillStyle = i % 2 === 0 ? 'rgba(255, 61, 127, 0.26)' : 'rgba(244, 114, 182, 0.22)';
        bgCtx.strokeStyle = 'rgba(255, 160, 200, 0.55)';
        bgCtx.lineWidth = 2;
        drawHeartPath(bgCtx, x, y, r);
        bgCtx.fill();
        bgCtx.stroke();
      }
      bgCtx.restore();
    } else if (activeTheme === 'broken_heart') {
      // Shattered heart ("hati pecah") on dramatic cue
      const phase = (t * 0.85) % 1;
      const split = smoothstep(0.18, 0.85, phase) * 54;
      const rot = smoothstep(0.18, 0.85, phase) * 0.24;
      fxCtx.save();
      for (const side of [-1, 1]) {
        fxCtx.save();
        fxCtx.translate(w / 2 + side * split, h * 0.23 + split * 0.45);
        fxCtx.rotate(side * rot);
        fxCtx.beginPath();
        fxCtx.rect(side < 0 ? -180 : 0, -180, 180, 360);
        fxCtx.clip();
        fxCtx.fillStyle = 'rgba(255, 45, 85, 0.26)';
        fxCtx.strokeStyle = '#ff3d7f';
        fxCtx.lineWidth = 4;
        drawHeartPath(fxCtx, 0, 20, 105);
        fxCtx.fill();
        fxCtx.stroke();
        fxCtx.restore();
      }
      fxCtx.restore();
    } else if (activeTheme === 'cats') {
      bgCtx.save();
      const blink = Math.sin(t * 2.2) > 0.94 ? 0.92 : 0.0;
      for (let i = 0; i < 5; i++) {
        const cx = w * (0.14 + i * 0.18);
        const cy = h * (i % 2 === 0 ? 0.20 : 0.82);
        const bob = Math.sin(t * 3.0 + i * 1.3) * 14;
        drawCatSilhouette(bgCtx, cx, cy, 0.9 + (i % 2) * 0.25, blink, bob);
      }
      bgCtx.restore();
    }

    // 3. Pre-Song Custom Opening Intro Card (Song Name / Custom Brand Name)
    const intro = meta.introCard;
    if (intro && intro.enabled) {
      const dur = intro.duration ?? 2.0;
      if (t < dur) {
        const aIn = smoothstep(0.0, 0.25, t);
        const aOut = smoothstep(dur, dur - 0.35, t);
        const alpha = aIn * aOut;
        const scale = 0.92 + 0.08 * smoothstep(0.0, 0.45, t);
        fxCtx.save();
        fxCtx.globalAlpha = alpha;
        fxCtx.fillStyle = 'rgba(0, 0, 0, 0.82)';
        fxCtx.fillRect(0, 0, w, h);

        fxCtx.translate(w / 2, h / 2);
        fxCtx.scale(scale, scale);
        fxCtx.textAlign = 'center';

        // Custom Name / Brand tag
        if (intro.customName) {
          fxCtx.font = '700 32px "Cascadia Code", monospace';
          fxCtx.fillStyle = meta.accentCol || '#61afef';
          fxCtx.fillText(`< ${intro.customName} />`, 0, -90);
        }

        // Song title
        fxCtx.font = '900 72px "Cascadia Code", monospace';
        fxCtx.fillStyle = '#ffffff';
        fxCtx.shadowColor = meta.accentCol || '#f472b6';
        fxCtx.shadowBlur = 28;
        fxCtx.fillText(intro.songTitle || meta.title || 'LyricsEnrai', 0, 10);

        if (intro.subtitle) {
          fxCtx.shadowBlur = 0;
          fxCtx.font = '600 30px "Cascadia Code", monospace';
          fxCtx.fillStyle = '#94a3b8';
          fxCtx.fillText(intro.subtitle, 0, 82);
        }
        fxCtx.restore();
      }
    }

    return { activeTheme };
  }
}
