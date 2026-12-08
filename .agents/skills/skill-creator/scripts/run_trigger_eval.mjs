#!/usr/bin/env node
/**
 * Measure trigger rate for a set of queries against any CLI.
 * The command template must contain {prompt_file} (preferred) or {prompt}.
 * It should print a JSON object with a boolean "triggered" field, or text
 * matching --trigger-regex.
 *
 * Usage:
 *   node run_trigger_eval.mjs <set.json> --cmd '<command with {prompt_file}>'
 *     [--trials 3] [--trigger-regex '...'] [--timeout 180000] [--cwd dir]
 *     [--out dir] [--dry-run]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { exec } from 'node:child_process';

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const setArg = process.argv[2];
if (!setArg || setArg.startsWith('--')) {
  console.error('usage: node run_trigger_eval.mjs <set.json> --cmd "<command with {prompt_file}>" [options]');
  process.exit(2);
}
const cmdTemplate = arg('--cmd');
if (!cmdTemplate) {
  console.error('missing --cmd');
  process.exit(2);
}
const trials = Math.max(1, Number(arg('--trials') || 3));
const timeout = Number(arg('--timeout') || 180000);
const triggerRegex = arg('--trigger-regex');
const cwd = arg('--cwd') ? path.resolve(arg('--cwd')) : process.cwd();
const outDir = path.resolve(arg('--out') || path.join(process.cwd(), 'trigger-eval-results'));
const dryRun = process.argv.includes('--dry-run');

const raw = JSON.parse(fs.readFileSync(path.resolve(setArg), 'utf8'));
const items = (Array.isArray(raw) ? raw : raw.evals || raw.queries || []).map((x, i) => ({
  id: i,
  query: String(x.query ?? x.prompt ?? ''),
  should_trigger: x.should_trigger !== false
}));
if (!items.length) {
  console.error('no queries found');
  process.exit(1);
}

const quote = (s) => process.platform === 'win32'
  ? `"${String(s).replace(/"/g, '\\"')}"`
  : `'${String(s).replace(/'/g, `'\\''`)}'`;

function buildCommand(promptFile, query) {
  let out = cmdTemplate;
  out = out.split('{prompt_file}').join(quote(promptFile));
  out = out.split('{prompt}').join(quote(query));
  out = out.split('{query}').join(quote(query));
  if (out === cmdTemplate) {
    console.error('command template needs {prompt_file} or {prompt}');
    process.exit(2);
  }
  return out;
}

function detect(text) {
  if (!text) return null;
  if (triggerRegex) {
    try { return new RegExp(triggerRegex, 'm').test(text); } catch { /* fall through */ }
  }
  const m = text.match(/"triggered"\s*:\s*(true|false)/);
  if (m) return m[1] === 'true';
  try {
    const o = JSON.parse(text.trim());
    if (typeof o?.triggered === 'boolean') return o.triggered;
  } catch { /* ignore */ }
  const lines = text.trim().split(/\r?\n/).reverse();
  for (const line of lines) {
    try {
      const o = JSON.parse(line);
      if (typeof o?.triggered === 'boolean') return o.triggered;
    } catch { /* ignore */ }
  }
  return null;
}

const run = (cmd) => new Promise((resolve) => {
  exec(cmd, { cwd, timeout, maxBuffer: 10 * 1024 * 1024, windowsHide: true }, (err, stdout, stderr) => {
    resolve({ err, stdout: stdout || '', stderr: stderr || '' });
  });
});

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-trigger-'));
const results = [];

if (dryRun) {
  for (const it of items) {
    const f = path.join(tmp, `q-${it.id}.txt`);
    fs.writeFileSync(f, it.query, 'utf8');
    console.log(`[${it.should_trigger ? 'pos' : 'neg'}] ${buildCommand(f, it.query)}`);
  }
  console.log(`\ndry run: ${items.length} queries × ${trials} trial(s)`);
  process.exit(0);
}

const total = items.length * trials;
let done = 0;

for (const it of items) {
  const file = path.join(tmp, `q-${it.id}.txt`);
  fs.writeFileSync(file, it.query, 'utf8');
  const cmd = buildCommand(file, it.query);
  const runs = [];

  for (let t = 0; t < trials; t++) {
    const { err, stdout, stderr } = await run(cmd);
    const combined = `${stdout}\n${stderr}`;
    let triggered = detect(stdout) ?? detect(combined);
    if (err && triggered === null) triggered = null;
    runs.push(triggered);
    done++;
    console.log(`[${done}/${total}] ${it.should_trigger ? 'pos' : 'neg'} trial ${t + 1}: ${triggered === null ? 'unknown' : triggered ? 'triggered' : 'not triggered'}`);
  }

  const known = runs.filter((x) => x !== null);
  const rate = known.length ? known.filter(Boolean).length / known.length : null;
  results.push({
    query: it.query,
    should_trigger: it.should_trigger,
    trials: runs,
    trigger_rate: rate,
    predicted: rate === null ? null : rate >= 0.5
  });
}

const pos = results.filter((r) => r.should_trigger && r.predicted !== null);
const neg = results.filter((r) => !r.should_trigger && r.predicted !== null);
const unknown = results.filter((r) => r.predicted === null).length;
const accuracy = (arr) => (arr.length ? arr.filter((r) => r.predicted === true).length / arr.length : null);
const positiveAccuracy = accuracy(pos);
const negativeAccuracy = neg.length ? neg.filter((r) => r.predicted === false).length / neg.length : null;
const evaluated = [...pos, ...neg];
const overall = evaluated.length ? evaluated.filter((r) => r.predicted === r.should_trigger).length / evaluated.length : null;
const missed = pos.filter((r) => r.predicted === false);
const falsePositives = neg.filter((r) => r.predicted === true);

const report = {
  generated_at: new Date().toISOString(),
  command: cmdTemplate,
  trigger_regex: triggerRegex || null,
  trials,
  queries: results,
  summary: {
    queries: results.length,
    evaluated: evaluated.length,
    unknown,
    overall_accuracy: overall,
    positive_accuracy: positiveAccuracy,
    negative_accuracy: negativeAccuracy,
    missed_triggers: missed.map((r) => r.query),
    false_triggers: falsePositives.map((r) => r.query)
  }
};

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

const pct = (x) => (x === null ? 'n/a' : `${(x * 100).toFixed(1)}%`);
const lines = [
  '# Trigger evaluation',
  '',
  `Generated: ${report.generated_at}`,
  `Command: \`${cmdTemplate}\``,
  `Trials per query: ${trials}`,
  '',
  '| metric | value |',
  '|---|---:|',
  `| overall accuracy | ${pct(overall)} |`,
  `| positive accuracy (should trigger) | ${pct(positiveAccuracy)} |`,
  `| negative accuracy (should not trigger) | ${pct(negativeAccuracy)} |`,
  `| unknown | ${unknown} |`,
  '',
  '## Missed triggers',
  ...(missed.length ? missed.map((r) => `- ${r.query}`) : ['- none']),
  '',
  '## False triggers',
  ...(falsePositives.length ? falsePositives.map((r) => `- ${r.query}`) : ['- none']),
  '',
  '## Per query',
  '',
  '| expected | rate | query |',
  '|---|---:|---|',
  ...results.map((r) => `| ${r.should_trigger ? 'trigger' : 'skip'} | ${pct(r.trigger_rate)} | ${r.query.replace(/\|/g, '\\|')} |`),
  ''
];
fs.writeFileSync(path.join(outDir, 'summary.md'), lines.join('\n'), 'utf8');

console.log('');
console.log(`wrote ${path.join(outDir, 'results.json')}`);
console.log(`wrote ${path.join(outDir, 'summary.md')}`);
console.log(`overall ${pct(overall)} | positive ${pct(positiveAccuracy)} | negative ${pct(negativeAccuracy)} | unknown ${unknown}`);
if (unknown === results.length) {
  console.log('No trigger signal detected. Use --trigger-regex, or make the command print {"triggered": bool}. See references/harness-adapters.md.');
}
