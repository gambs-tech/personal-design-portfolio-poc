#!/usr/bin/env node
/**
 * Build an editable HTML page for reviewing a trigger-eval query set.
 * Usage: node review_eval_set.mjs <set.json> [--skill-name name] [--description "..."] [--out file] [--open]
 */
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const setArg = process.argv[2];
if (!setArg || setArg.startsWith('--')) {
  console.error('usage: node review_eval_set.mjs <set.json> [--skill-name name] [--description "..."] [--out file] [--open]');
  process.exit(2);
}
const setPath = path.resolve(setArg);
const raw = JSON.parse(fs.readFileSync(setPath, 'utf8'));
const items = Array.isArray(raw) ? raw : raw.evals || raw.queries || [];
if (!Array.isArray(items) || !items.length) {
  console.error('no queries found; expected [{ "query": "...", "should_trigger": true }]');
  process.exit(1);
}
const normalized = items.map((x) => ({
  query: String(x.query ?? x.prompt ?? ''),
  should_trigger: x.should_trigger !== false
}));
normalized.sort((a, b) => Number(b.should_trigger) - Number(a.should_trigger));

const here = path.dirname(fileURLToPath(import.meta.url));
const templatePath = path.join(here, '..', 'assets', 'eval_review_template.html');
if (!fs.existsSync(templatePath)) {
  console.error(`template missing: ${templatePath}`);
  process.exit(1);
}

const skillName = arg('--skill-name') || raw.skill_name || path.basename(setPath, '.json');
const description = arg('--description') || raw.description || '';
const html = fs.readFileSync(templatePath, 'utf8')
  .replace('__SKILL_NAME__', JSON.stringify(skillName))
  .replace('__SKILL_DESCRIPTION__', JSON.stringify(description))
  .replace('__EVALS_JSON__', JSON.stringify(normalized, null, 2));

const outPath = path.resolve(arg('--out') || path.join(path.dirname(setPath), 'trigger-review.html'));
fs.writeFileSync(outPath, html, 'utf8');
console.log(`wrote ${outPath}`);
console.log(`queries: ${normalized.length} (${normalized.filter((x) => x.should_trigger).length} positive, ${normalized.filter((x) => !x.should_trigger).length} negative)`);

if (process.argv.includes('--open')) {
  const cmd = process.platform === 'win32' ? `start "" "${outPath}"` : process.platform === 'darwin' ? `open "${outPath}"` : `xdg-open "${outPath}"`;
  exec(cmd, () => {});
}
