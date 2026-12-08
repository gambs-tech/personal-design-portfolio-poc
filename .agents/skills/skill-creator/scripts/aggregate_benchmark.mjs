#!/usr/bin/env node
/**
 * Aggregate grading.json + timing.json from an iteration directory into
 * benchmark.json and benchmark.md.
 *
 * Usage: node aggregate_benchmark.mjs <iteration-dir> [--skill-name name] [--out path]
 */
import fs from 'node:fs';
import path from 'node:path';

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const iterArg = process.argv[2];
if (!iterArg || iterArg.startsWith('--')) {
  console.error('usage: node aggregate_benchmark.mjs <iteration-dir> [--skill-name name] [--out path]');
  process.exit(2);
}
const iterDir = path.resolve(iterArg);
if (!fs.existsSync(iterDir)) {
  console.error(`not found: ${iterDir}`);
  process.exit(1);
}

const skillName = arg('--skill-name') || path.basename(path.dirname(iterDir)).replace(/[-_]workspace$/, '') || 'skill';
const outBase = arg('--out') ? path.resolve(arg('--out')) : path.join(iterDir, 'benchmark');

const readJson = (p) => {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; }
};

const evalDirs = fs.readdirSync(iterDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
  .map((d) => d.name)
  .filter((name) => {
    const p = path.join(iterDir, name);
    if (fs.existsSync(path.join(p, 'eval_metadata.json'))) return true;
    const subs = fs.readdirSync(p, { withFileTypes: true }).filter((s) => s.isDirectory());
    return subs.some((s) => fs.existsSync(path.join(p, s.name, 'grading.json')) || fs.existsSync(path.join(p, s.name, 'outputs')));
  });

if (!evalDirs.length) {
  console.error(`no eval directories found in ${iterDir}`);
  process.exit(1);
}

const isConfigDir = (p) => {
  if (!fs.statSync(p).isDirectory()) return false;
  return fs.existsSync(path.join(p, 'grading.json')) || fs.existsSync(path.join(p, 'outputs')) || fs.existsSync(path.join(p, 'timing.json'));
};

const configNames = new Set();
for (const e of evalDirs) {
  const p = path.join(iterDir, e);
  for (const s of fs.readdirSync(p, { withFileTypes: true })) {
    if (s.isDirectory() && s.name !== 'outputs' && isConfigDir(path.join(p, s.name))) configNames.add(s.name);
  }
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const stddev = (xs) => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length);
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

const configurations = [];

for (const config of [...configNames].sort()) {
  const evals = [];
  for (const evalName of evalDirs) {
    const base = path.join(iterDir, evalName, config);
    if (!fs.existsSync(base)) continue;
    const meta = readJson(path.join(iterDir, evalName, 'eval_metadata.json')) || {};
    const grading = readJson(path.join(base, 'grading.json'));
    const timing = readJson(path.join(base, 'timing.json')) || {};

    let passed = 0;
    let total = 0;
    if (grading && Array.isArray(grading.expectations)) {
      total = grading.expectations.length;
      passed = grading.expectations.filter((x) => x && x.passed === true).length;
    }
    evals.push({
      eval: evalName,
      name: meta.eval_name || evalName,
      passed,
      total,
      pass_rate: total ? passed / total : null,
      tokens: num(timing.total_tokens),
      duration_ms: num(timing.duration_ms)
    });
  }

  const rates = evals.map((e) => e.pass_rate).filter((x) => x !== null);
  const tokens = evals.map((e) => e.tokens).filter((x) => x !== null);
  const durations = evals.map((e) => e.duration_ms).filter((x) => x !== null);

  configurations.push({
    name: config,
    evals,
    pass_rate: { mean: mean(rates), stddev: stddev(rates) },
    tokens: { mean: mean(tokens), stddev: stddev(tokens) },
    duration_ms: { mean: mean(durations), stddev: stddev(durations) }
  });
}

const baselineNames = ['baseline', 'without_skill', 'no_skill', 'old_skill', 'control'];
const baseline = configurations.find((c) => baselineNames.includes(c.name)) || configurations[0];
const deltas = configurations
  .filter((c) => baseline && c.name !== baseline.name)
  .map((c) => ({
    configuration: c.name,
    baseline: baseline.name,
    pass_rate: c.pass_rate.mean !== null && baseline.pass_rate.mean !== null ? c.pass_rate.mean - baseline.pass_rate.mean : null,
    tokens: c.tokens.mean !== null && baseline.tokens.mean !== null ? c.tokens.mean - baseline.tokens.mean : null,
    duration_ms: c.duration_ms.mean !== null && baseline.duration_ms.mean !== null ? c.duration_ms.mean - baseline.duration_ms.mean : null
  }));

const benchmark = {
  skill_name: skillName,
  generated_at: new Date().toISOString(),
  iteration: path.basename(iterDir),
  evals: evalDirs,
  configurations,
  deltas
};

fs.mkdirSync(path.dirname(outBase), { recursive: true });
fs.writeFileSync(`${outBase}.json`, JSON.stringify(benchmark, null, 2) + '\n', 'utf8');

const pct = (x) => (x === null ? 'n/a' : `${(x * 100).toFixed(1)}%`);
const int = (x) => (x === null ? 'n/a' : Math.round(x).toLocaleString('en-US'));
const signed = (x, f = (v) => (v > 0 ? `+${v}` : `${v}`)) => (x === null ? 'n/a' : f(x));
const round = (x, d = 0) => (x === null ? 'n/a' : x.toFixed(d));

const lines = [];
lines.push(`# Benchmark — ${skillName}`);
lines.push('');
lines.push(`Iteration: \`${benchmark.iteration}\``);
lines.push(`Generated: ${benchmark.generated_at}`);
lines.push('');
lines.push('| configuration | pass rate | tokens (mean) | duration (mean) |');
lines.push('|---|---:|---:|---:|');
for (const c of configurations) {
  lines.push(`| ${c.name} | ${pct(c.pass_rate.mean)} ± ${pct(c.pass_rate.stddev)} | ${int(c.tokens.mean)} | ${int(c.duration_ms.mean)} ms |`);
}
lines.push('');
if (deltas.length) {
  lines.push(`Deltas vs \`${baseline && baseline.name}\`:`);
  lines.push('');
  lines.push('| configuration | pass rate | tokens | duration |');
  lines.push('|---|---:|---:|---:|');
  for (const d of deltas) {
    lines.push(`| ${d.configuration} | ${signed(d.pass_rate === null ? null : d.pass_rate * 100, (v) => (v > 0 ? `+${v.toFixed(1)} pp` : `${v.toFixed(1)} pp`))} | ${signed(d.tokens, (v) => (v > 0 ? `+${Math.round(v)}` : `${Math.round(v)}`))} | ${signed(d.duration_ms, (v) => (v > 0 ? `+${Math.round(v)} ms` : `${Math.round(v)} ms`))} |`);
  }
  lines.push('');
}
lines.push('## Per eval');
for (const c of configurations) {
  lines.push('');
  lines.push(`### ${c.name}`);
  lines.push('');
  lines.push('| eval | passed | rate | tokens | duration |');
  lines.push('|---|---:|---:|---:|---:|');
  for (const e of c.evals) {
    lines.push(`| ${e.name} | ${e.passed}/${e.total} | ${pct(e.pass_rate)} | ${int(e.tokens)} | ${e.duration_ms === null ? 'n/a' : `${round(e.duration_ms)} ms`} |`);
  }
}
lines.push('');
lines.push('## Analyst notes');
lines.push('');
lines.push('- Checks that pass in every configuration discriminate nothing; tighten or replace them.');
lines.push('- High stddev across evals suggests flaky checks or inconsistent inputs.');
lines.push('- A quality gain smaller than the token/time regression may not be worth it.');
lines.push('');

fs.writeFileSync(`${outBase}.md`, lines.join('\n'), 'utf8');

console.log(`wrote ${outBase}.json`);
console.log(`wrote ${outBase}.md`);
for (const c of configurations) {
  console.log(`  ${c.name}: pass ${pct(c.pass_rate.mean)}, tokens ${int(c.tokens.mean)}, ${int(c.duration_ms.mean)} ms`);
}
if (!configurations.some((c) => c.evals.some((e) => e.total > 0))) {
  console.log('note: no grading.json expectations were found; pass rates are empty.');
}
