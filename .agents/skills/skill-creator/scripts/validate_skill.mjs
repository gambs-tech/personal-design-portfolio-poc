#!/usr/bin/env node
/**
 * Validate the mechanical parts of a skill.
 * Usage: node validate_skill.mjs <skill-dir | SKILL.md>
 * Exit: 0 = ok/warnings, 1 = failures, 2 = bad usage.
 */
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target) {
  console.error('usage: node validate_skill.mjs <skill-dir | SKILL.md>');
  process.exit(2);
}

const isFile = fs.existsSync(target) && fs.statSync(target).isFile();
const mdPath = isFile ? path.resolve(target) : path.resolve(target, 'SKILL.md');
const skillDir = path.dirname(mdPath);

let failures = 0;
let warnings = 0;
const ok = (m) => console.log(`[ok]   ${m}`);
const warn = (m) => { warnings++; console.log(`[warn] ${m}`); };
const fail = (m) => { failures++; console.log(`[fail] ${m}`); };

if (!fs.existsSync(mdPath)) {
  console.error(`[fail] SKILL.md not found at ${mdPath}`);
  process.exit(1);
}

const text = fs.readFileSync(mdPath, 'utf8');

function parseFrontmatter(src) {
  const lines = src.split(/\r?\n/);
  if (lines[0].trim() !== '---') return null;
  let end = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') { end = i; break; }
  }
  if (end < 0) return null;
  const data = {};
  let key = null;
  for (let i = 1; i < end; i++) {
    const line = lines[i];
    const m = line.match(/^([A-Za-z0-9_.-]+):\s*(.*)$/);
    if (m) {
      key = m[1];
      data[key] = m[2];
    } else if (key && /^\s+/.test(line)) {
      data[key] += ` ${line.trim()}`;
    }
  }
  for (const k of Object.keys(data)) {
    data[k] = String(data[k]).trim().replace(/^["']|["']$/g, '');
  }
  return { data, body: lines.slice(end + 1).join('\n'), bodyLines: lines.length - end - 1 };
}

const fm = parseFrontmatter(text);
if (!fm) {
  fail('missing or malformed YAML frontmatter (must start with --- and close with ---)');
} else {
  const { data, body, bodyLines } = fm;
  if (!data.name) fail('frontmatter.name is required');
  else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.name)) {
    fail(`frontmatter.name "${data.name}" is not kebab-case (^[a-z0-9]+(-[a-z0-9]+)*$)`);
  } else {
    ok(`name: ${data.name}`);
    const folder = path.basename(skillDir);
    if (data.name !== folder) warn(`name "${data.name}" differs from folder "${folder}" (allowed, but keep them in sync)`);
  }

  if (!data.description) fail('frontmatter.description is required');
  else {
    const len = data.description.length;
    if (len < 40) warn(`description is short (${len} chars); add what it does and when to trigger it`);
    else if (len > 1024) fail(`description is ${len} chars; keep it under 1024`);
    else ok(`description: ${len} chars`);
  }

  if (!body.trim()) fail('SKILL.md body is empty');
  else if (bodyLines > 500) warn(`body has ${bodyLines} lines; move detail into references/ (aim < 500)`);
  else ok(`body: ${bodyLines} lines`);

  const unknown = Object.keys(data).filter((k) => !['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'].includes(k));
  if (unknown.length) warn(`uncommon frontmatter fields: ${unknown.join(', ')}`);
}

if (/[A-Za-z]:\\|\/Users\/|\/home\//.test(text)) {
  warn('absolute filesystem path detected; skills should stay portable');
}

// Check referenced skill-local files exist (ignore fenced code examples).
const prose = text.replace(/```[\s\S]*?```/g, '');
const refs = new Set();
for (const m of prose.matchAll(/`([^`\n]+\.(?:md|mjs|js|json|html|py|sh|txt|csv))`/g)) {
  const p = m[1];
  if (/^(scripts|references|assets|eval-viewer)\//.test(p)) refs.add(p);
}
if (refs.size === 0) {
  warn('no referenced files found (scripts/, references/, assets/); fine for a simple skill');
} else {
  for (const p of refs) {
    if (fs.existsSync(path.join(skillDir, p))) ok(`ref: ${p}`);
    else fail(`referenced file does not exist: ${p}`);
  }
}

// Check bundled scripts are Node-friendly if present.
const scriptsDir = path.join(skillDir, 'scripts');
if (fs.existsSync(scriptsDir)) {
  const files = fs.readdirSync(scriptsDir).filter((f) => f.endsWith('.mjs'));
  if (files.length) ok(`scripts: ${files.length} .mjs file(s)`);
}

console.log('');
if (failures) {
  console.log(`RESULT: FAIL (${failures} failure(s), ${warnings} warning(s))`);
  process.exit(1);
}
console.log(`RESULT: PASS (${warnings} warning(s))`);
