#!/usr/bin/env node
// ============================================================================
// RFDEVV STUDIO SKILLS — REPOSITORY VALIDATION SUITE (by RFDEVV · rfdevv.com)
// ============================================================================

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;
let failed = 0;

function check(label, fn) {
  try {
    fn();
    passed++;
    console.log(`  ✓ ${label}`);
  } catch (err) {
    failed++;
    console.log(`  ✗ ${label}\n    ${err?.message || err}`);
  }
}

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const fm = {};
  let currentKey = null;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      currentKey = kv[1];
      fm[currentKey] = kv[2].trim();
    } else if (currentKey && /^\s+/.test(line)) {
      fm[currentKey] = (fm[currentKey] ? fm[currentKey] + ' ' : '') + line.trim();
    }
  }
  return fm;
}

console.log('1. Plugin manifests');
check('plugin.json matches Antigravity schema', () => {
  const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugin.json'), 'utf8'));
  const allowed = new Set(['name', 'displayName', 'version', 'description', 'logo', 'suggestedPrompts', 'author', 'homepage', 'repository', 'disabled']);
  for (const k of Object.keys(p)) assert(allowed.has(k), `Unknown key: ${k}`);
  assert.equal(p.name, 'rfdevv-studio-skills');
  assert(p.logo && fs.existsSync(path.join(ROOT, p.logo)), `Missing logo: ${p.logo}`);
  assert(fs.existsSync(path.join(ROOT, 'assets', 'rfdevv-logo.png')), 'Missing assets/rfdevv-logo.png');
  assert(Array.isArray(p.suggestedPrompts) && p.suggestedPrompts.length >= 3);
});

check('.claude-plugin/plugin.json is valid', () => {
  const cp = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8'));
  assert.equal(cp.name, 'rfdevv-studio-skills');
});

console.log('2. All skills have valid SKILL.md frontmatter');
const EXPECTED_SKILLS = [
  'rfdevv-studio', 'remotion-studio', 'lyricsenrai',
  'roblox3d', 'roblox-story', 'vintage2d', 'vox-collage', 'vox-dossier', 'roblox-animation',
  'cartoon-3d-short', 'captions', 'minecraft-shorts', 'minecraft-story',
  'media-intake', 'tiru', 'autopost',
];
for (const name of EXPECTED_SKILLS) {
  check(`skills/${name}/SKILL.md valid`, () => {
    const p = path.join(ROOT, 'skills', name, 'SKILL.md');
    assert(fs.existsSync(p), `Missing ${p}`);
    const fm = parseFrontmatter(fs.readFileSync(p, 'utf8'));
    assert(fm && fm.name === name, `Frontmatter name mismatch in ${name}`);
    assert(fm.description && fm.description.length > 20, `Empty description in ${name}`);
  });
}

console.log('3. New Pro upgrade assets exist');
check('remotion-studio Pro components & references exist', () => {
  for (const rel of [
    'skills/remotion-studio/references/device-mockups.md',
    'skills/remotion-studio/references/humor-and-jumpscare.md',
    'skills/remotion-studio/references/3d-world-detail-rules.md',
    'skills/remotion-studio/scripts/make_sfx.py',
    'skills/remotion-studio/scripts/make_bgm.py',
    'skills/remotion-studio/templates/remotion-base/src/components/DeviceMockup.tsx',
    'skills/remotion-studio/templates/remotion-base/src/components/SvgIcon.tsx',
    'skills/remotion-studio/templates/remotion-base/src/components/GagOverlay.tsx',
  ]) {
    assert(fs.existsSync(path.join(ROOT, rel)), `Missing ${rel}`);
  }
});

check('lyricsenrai Pro dynamic BG & TikTok music edit files exist', () => {
  for (const rel of [
    'skills/lyricsenrai/templates/bg-fx.js',
    'skills/lyricsenrai/scripts/music_edit.py',
    'skills/lyricsenrai/references/neon-3d-and-dynamic-bg.md',
    'skills/lyricsenrai/references/tiktok-ui-metaphor-mode.md',
  ]) {
    assert(fs.existsSync(path.join(ROOT, rel)), `Missing ${rel}`);
  }
});

console.log('4. JS & Python syntax checks');
check('key JS/MJS files pass node --check', () => {
  const targets = [
    path.join(ROOT, 'install.mjs'),
    path.join(ROOT, 'scripts', 'doctor.mjs'),
    path.join(ROOT, 'skills', 'lyricsenrai', 'templates', 'engine.js'),
    path.join(ROOT, 'skills', 'lyricsenrai', 'templates', 'bg-fx.js'),
    path.join(ROOT, 'skills', 'lyricsenrai', 'scripts', 'init_project.mjs'),
    path.join(ROOT, 'skills', 'remotion-studio', 'scripts', 'capture_website.mjs'),
  ];
  for (const f of targets) {
    const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8', windowsHide: true });
    assert.equal(r.status, 0, `JS syntax error in ${path.relative(ROOT, f)}: ${r.stderr}`);
  }
});

check('key Python scripts pass py_compile', () => {
  const py = process.platform === 'win32' ? 'python' : 'python3';
  const pyFiles = [
    path.join(ROOT, 'skills', 'remotion-studio', 'scripts', 'make_sfx.py'),
    path.join(ROOT, 'skills', 'remotion-studio', 'scripts', 'make_bgm.py'),
    path.join(ROOT, 'skills', 'remotion-studio', 'scripts', 'tts_edge.py'),
    path.join(ROOT, 'skills', 'media-intake', 'scripts', 'ingest.py'),
    path.join(ROOT, 'skills', 'tiru', 'scripts', 'apply_swaps.py'),
    path.join(ROOT, 'skills', 'tiru', 'scripts', 'make_swap_template.py'),
    path.join(ROOT, 'skills', 'autopost', 'scripts', 'autopost.py'),
    path.join(ROOT, 'skills', 'autopost', 'scripts', 'hashtags.py'),
    path.join(ROOT, 'skills', 'lyricsenrai', 'scripts', 'music_edit.py'),
  ];
  for (const f of pyFiles) {
    const r = spawnSync(py, ['-m', 'py_compile', f], { encoding: 'utf8', windowsHide: true });
    assert.equal(r.status, 0, `Python syntax error in ${path.relative(ROOT, f)}: ${r.stderr}`);
  }
});

console.log('5. Universal installer smoke test');
check('install.mjs --dry-run and isolated temp install succeed', () => {
  const dry = spawnSync(process.execPath, [path.join(ROOT, 'install.mjs'), '--target', 'all', '--dry-run'], { encoding: 'utf8', windowsHide: true });
  assert.equal(dry.status, 0, dry.stderr);
  assert(dry.stdout.includes('/rfdevv-studio') && dry.stdout.includes('/lyricsenrai'), 'Installer menu missing commands');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rfdevv-test-'));
  try {
    const ins = spawnSync(process.execPath, [path.join(ROOT, 'install.mjs'), '--dest', tmp, '--dry-run'], { encoding: 'utf8', windowsHide: true });
    assert.equal(ins.status, 0, ins.stderr);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

console.log(`\nResult: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
