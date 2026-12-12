#!/usr/bin/env node
// ============================================================================
// RFDEVV STUDIO SKILLS — UNIVERSAL INSTALLER (by RFDEVV · rfdevv.com)
// Installs all 13 skills, 7 engines & subagents across Antigravity, Claude Code,
// Codex, OpenCode, Hermes, Cursor, or any custom workspace/project.
//
// Usage:
//   node install.mjs [--target antigravity|antigravity-skill|claude|codex|opencode|hermes|cursor|all] [--project] [--dest <dir>] [--dry-run]
// ============================================================================

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const HOME = os.homedir();
const CWD = process.cwd();

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      flags[k] = v;
    }
  }
  return flags;
}

const flags = parseArgs(process.argv.slice(2));
if (flags.help) {
  console.log('Usage: node install.mjs [--target antigravity|antigravity-skill|claude|codex|opencode|hermes|cursor|all] [--project] [--dest <dir>] [--dry-run]');
  process.exit(0);
}

const target = String(flags.target || 'antigravity').toLowerCase();
const isProject = flags.project === 'true';
const dryRun = flags['dry-run'] === 'true';

const BUNDLE_ITEMS = [
  'plugin.json',
  '.claude-plugin',
  'AGENTS.md',
  'assets',
  'skills',
  'engines',
  'agents',
  'scripts',
  'README.md',
  'README.id.md',
  'LICENSE',
  'THIRD-PARTY-NOTICES.md',
];

function copyBundle(destDir) {
  if (dryRun) return BUNDLE_ITEMS.map((x) => path.join(destDir, x));
  fs.mkdirSync(destDir, { recursive: true });
  for (const item of BUNDLE_ITEMS) {
    const src = path.join(ROOT, item);
    if (fs.existsSync(src)) {
      fs.cpSync(src, path.join(destDir, item), {
        recursive: true,
        force: true,
        filter: (s) => {
          const b = path.basename(s);
          return b !== 'node_modules' && b !== '__pycache__' && b !== '.venv' && b !== '.git';
        },
      });
    }
  }
  return BUNDLE_ITEMS;
}

function copySkillsInto(skillsRoot, bundleStore) {
  if (dryRun) return;
  copyBundle(bundleStore);
  fs.mkdirSync(skillsRoot, { recursive: true });
  for (const name of fs.readdirSync(path.join(ROOT, 'skills'))) {
    const src = path.join(ROOT, 'skills', name);
    if (fs.statSync(src).isDirectory()) {
      const dst = path.join(skillsRoot, name);
      fs.cpSync(src, dst, { recursive: true, force: true });
      fs.writeFileSync(path.join(dst, '.plugin-root'), bundleStore, 'utf8');
    }
  }
}

const COMMANDS = [
  ['/rfdevv-studio', 'Master hub, menu, voice gate & doctor'],
  ['/remotion-studio', 'Website promo, clone, script (Phone/Laptop/PC, SVG, humor/jumpscare)'],
  ['/lyricsenrai', '3D OLED VS Code lyrics, neon cursor, rain/hearts/cats BG & TikTok music edit'],
  ['/roblox3d', 'Roblox 3D Fast TikTok short (Three.js)'],
  ['/roblox-story', 'Roblox 3D Town Story (Three.js + Remotion)'],
  ['/vintage2d', '2D Vintage Cartoon in 3D world'],
  ['/vox-collage', 'Vox Paper Collage explainer'],
  ['/vox-dossier', 'Vox Dark Archival Documentary'],
  ['/cartoon-3d-short', '3D Cartoon story short (diorama / rail / court / palace)'],
  ['/captions', 'Word-synced green-screen / alpha captions'],
  ['/minecraft-shorts', 'Minecraft dual-language short scripts'],
  ['/minecraft-story', 'Minecraft 3D story videos (engines/minecraft)'],
];

const installed = [];

if (flags.dest) {
  const customDest = path.resolve(flags.dest);
  copyBundle(customDest);
  installed.push({ platform: `Custom (${target})`, path: customDest });
} else {
  if (target === 'antigravity' || target === 'all') {
    const dest = isProject
      ? path.join(CWD, '.agents', 'plugins', 'rfdevv-studio-skills')
      : path.join(HOME, '.gemini', 'config', 'plugins', 'rfdevv-studio-skills');
    copyBundle(dest);
    installed.push({ platform: 'Antigravity (Plugin)', path: dest, ui: 'customization://rfdevv-studio-skills' });
  }
  if (target === 'antigravity-skill') {
    const store = path.join(HOME, '.gemini', 'config', 'plugins', 'rfdevv-studio-skills');
    const skillsDir = isProject ? path.join(CWD, '.agents', 'skills') : path.join(HOME, '.gemini', 'config', 'skills');
    copySkillsInto(skillsDir, store);
    installed.push({ platform: 'Antigravity (Standalone Skills)', path: skillsDir });
  }
  if (target === 'claude' || target === 'all') {
    const store = path.join(HOME, '.claude', 'plugins', 'rfdevv-studio-skills');
    const skillsDir = isProject ? path.join(CWD, '.claude', 'skills') : path.join(HOME, '.claude', 'skills');
    copySkillsInto(skillsDir, store);
    installed.push({ platform: 'Claude Code', path: skillsDir });
  }
  if (target === 'codex' || target === 'all') {
    const store = path.join(HOME, '.codex', 'plugins', 'rfdevv-studio-skills');
    const skillsDir = isProject ? path.join(CWD, '.codex', 'skills') : path.join(HOME, '.codex', 'skills');
    copySkillsInto(skillsDir, store);
    installed.push({ platform: 'Codex', path: skillsDir });
  }
  if (target === 'opencode' || target === 'all') {
    const store = path.join(HOME, '.config', 'opencode', 'plugins', 'rfdevv-studio-skills');
    const skillsDir = isProject ? path.join(CWD, '.opencode', 'skills') : path.join(HOME, '.config', 'opencode', 'skills');
    copySkillsInto(skillsDir, store);
    installed.push({ platform: 'OpenCode', path: skillsDir });
  }
  if (target === 'hermes' || target === 'all') {
    const store = path.join(HOME, '.hermes', 'plugins', 'rfdevv-studio-skills');
    const skillsDir = isProject ? path.join(CWD, '.hermes', 'skills') : path.join(HOME, '.hermes', 'skills');
    copySkillsInto(skillsDir, store);
    installed.push({ platform: 'Hermes', path: skillsDir });
  }
  if (target === 'cursor') {
    const store = path.join(HOME, '.cursor', 'plugins', 'rfdevv-studio-skills');
    const skillsDir = isProject ? path.join(CWD, '.cursor', 'skills') : path.join(HOME, '.cursor', 'skills');
    copySkillsInto(skillsDir, store);
    installed.push({ platform: 'Cursor', path: skillsDir });
  }
}

if (!installed.length) {
  console.error(`Unknown --target "${target}".`);
  process.exit(1);
}

console.log('');
console.log(dryRun ? '=== RFDEVV STUDIO SKILLS (DRY RUN) ===' : '=== RFDEVV STUDIO SKILLS INSTALLED ===');
console.log('By RFDEVV · https://rfdevv.com');
console.log('');
for (const entry of installed) {
  console.log(`  ✓ ${entry.platform}`);
  console.log(`    Path : ${entry.path}`);
  if (entry.ui) console.log(`    UI   : ${entry.ui}`);
}
console.log('');
console.log('Available Commands:');
for (const [cmd, desc] of COMMANDS) {
  console.log(`  ${cmd.padEnd(20)} ${desc}`);
}

if (!dryRun) {
  const doctorPath = path.join(ROOT, 'scripts', 'doctor.mjs');
  if (fs.existsSync(doctorPath)) {
    console.log('');
    spawnSync(process.execPath, [doctorPath], { stdio: 'inherit', windowsHide: true });
  }
}
