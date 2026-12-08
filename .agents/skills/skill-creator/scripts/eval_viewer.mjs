#!/usr/bin/env node
/**
 * Generate a self-contained static review.html for one iteration.
 * No server, no dependencies, works without a display.
 *
 * Usage: node eval_viewer.mjs <iteration-dir> [--skill-name name] [--out file]
 *        [--previous <iteration-dir>]
 */
import fs from 'node:fs';
import path from 'node:path';

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const iterArg = process.argv[2];
if (!iterArg || iterArg.startsWith('--')) {
  console.error('usage: node eval_viewer.mjs <iteration-dir> [--skill-name name] [--out file] [--previous <dir>]');
  process.exit(2);
}
const iterDir = path.resolve(iterArg);
if (!fs.existsSync(iterDir)) {
  console.error(`not found: ${iterDir}`);
  process.exit(1);
}

const skillName = arg('--skill-name') || path.basename(path.dirname(iterDir)).replace(/[-_]workspace$/, '') || 'skill';
const outPath = path.resolve(arg('--out') || path.join(iterDir, 'review.html'));
const prevDir = arg('--previous') ? path.resolve(arg('--previous')) : null;

const readJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const TEXT_EXT = new Set(['.md', '.txt', '.json', '.csv', '.tsv', '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.sh', '.ps1', '.html', '.css', '.xml', '.yml', '.yaml', '.log', '.sql', '.toml', '.ini', '.cfg', '.java', '.go', '.rs', '.c', '.cpp', '.h', '.rb', '.php']);
const IMG_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg']);
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

function listFiles(dir) {
  const out = [];
  const walk = (d, relBase) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(d, entry.name);
      const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(full, rel);
      else out.push({ full, rel, name: entry.name, size: fs.statSync(full).size });
    }
  };
  if (fs.existsSync(dir)) walk(dir, '');
  return out;
}

function renderFile(file, evalDirAbs) {
  const ext = path.extname(file.name).toLowerCase();
  const relFromIter = path.relative(iterDir, file.full).split(path.sep).join('/');
  const href = encodeURI(relFromIter);
  const size = file.size < 1024 ? `${file.size} B` : `${(file.size / 1024).toFixed(1)} KB`;

  if (TEXT_EXT.has(ext) && file.size <= 200 * 1024) {
    const content = fs.readFileSync(file.full, 'utf8');
    const truncated = content.length > 20000;
    return `<details class="file"><summary>${esc(file.rel)} <span class="meta">${size}</span></summary>
<pre>${esc(truncated ? content.slice(0, 20000) : content)}</pre>${truncated ? '<div class="meta">preview truncated; open the file for the full content</div>' : ''}
<div class="meta"><a href="${href}" target="_blank">open raw</a></div></details>`;
  }
  if (IMG_EXT.has(ext) && file.size <= 5 * 1024 * 1024) {
    const b64 = fs.readFileSync(file.full).toString('base64');
    return `<details class="file" open><summary>${esc(file.rel)} <span class="meta">${size}</span></summary>
<img src="data:${MIME[ext] || 'application/octet-stream'};base64,${b64}" alt="${esc(file.name)}"></details>`;
  }
  return `<div class="file flat"><a href="${href}" target="_blank">${esc(file.rel)}</a> <span class="meta">${size}</span></div>`;
}

const evalNames = fs.readdirSync(iterDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
  .map((d) => d.name)
  .filter((name) => {
    const p = path.join(iterDir, name);
    if (fs.existsSync(path.join(p, 'eval_metadata.json'))) return true;
    return fs.readdirSync(p, { withFileTypes: true }).some((s) => s.isDirectory());
  })
  .sort();

const currentFeedback = readJson(path.join(iterDir, 'feedback.json'))?.reviews || [];
const previousFeedback = prevDir ? readJson(path.join(prevDir, 'feedback.json'))?.reviews || [] : [];

function feedbackFor(runId) {
  return currentFeedback.find((r) => r.run_id === runId)?.feedback || '';
}
function previousFor(runId) {
  return previousFeedback.find((r) => r.run_id === runId)?.feedback || '';
}

const sections = [];

for (const evalName of evalNames) {
  const evalPath = path.join(iterDir, evalName);
  const meta = readJson(path.join(evalPath, 'eval_metadata.json')) || {};
  const configs = fs.readdirSync(evalPath, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'outputs')
    .map((d) => d.name)
    .filter((name) => {
      const p = path.join(evalPath, name);
      return fs.existsSync(path.join(p, 'grading.json')) || fs.existsSync(path.join(p, 'outputs')) || fs.existsSync(path.join(p, 'timing.json'));
    })
    .sort((a, b) => (a === 'with_skill' ? -1 : b === 'with_skill' ? 1 : a.localeCompare(b)));

  const panels = [];
  for (const config of configs) {
    const runId = `${evalName}-${config}`;
    const configPath = path.join(evalPath, config);
    const outputsDir = path.join(configPath, 'outputs');
    const files = listFiles(fs.existsSync(outputsDir) ? outputsDir : configPath)
      .filter((f) => !['grading.json', 'timing.json', 'review.html', 'feedback.json'].includes(f.name));
    const grading = readJson(path.join(configPath, 'grading.json'));
    const timing = readJson(path.join(configPath, 'timing.json'));

    const gradeHtml = grading && Array.isArray(grading.expectations)
      ? `<details class="grades"${grading.expectations.some((x) => x.passed === false) ? ' open' : ''}>
<summary>Grades (${grading.expectations.filter((x) => x.passed).length}/${grading.expectations.length})</summary>
<table><thead><tr><th>check</th><th>result</th><th>evidence</th></tr></thead><tbody>
${grading.expectations.map((x) => `<tr class="${x.passed ? 'pass' : 'fail'}"><td>${esc(x.text)}</td><td>${x.passed ? 'PASS' : 'FAIL'}</td><td>${esc(x.evidence || '')}</td></tr>`).join('')}
</tbody></table></details>`
      : '<div class="meta">no grading.json</div>';

    const timingHtml = timing && (timing.total_tokens != null || timing.duration_ms != null)
      ? `<div class="meta">tokens ${timing.total_tokens ?? 'n/a'} · ${timing.duration_ms != null ? `${(timing.duration_ms / 1000).toFixed(1)} s` : 'n/a'}</div>` : '';

    const prevText = previousFor(runId);
    const prevHtml = prevText ? `<details class="prev-feedback"><summary>Previous feedback</summary><p>${esc(prevText)}</p></details>` : '';

    panels.push(`<section class="panel">
  <h3>${esc(config)}</h3>
  ${timingHtml}
  ${files.length ? files.map((f) => renderFile(f, evalPath)).join('\n') : '<div class="meta">no output files</div>'}
  ${gradeHtml}
  ${prevHtml}
  <label class="fb">Feedback
    <textarea data-run-id="${esc(runId)}" placeholder="What should change? Leave empty if fine.">${esc(feedbackFor(runId))}</textarea>
  </label>
</section>`);
  }

  sections.push(`<details class="eval" open>
<summary><strong>${esc(meta.eval_name || evalName)}</strong>${meta.prompt ? ` <span class="meta">— ${esc(String(meta.prompt).slice(0, 120))}</span>` : ''}</summary>
<div class="prompt"><div class="label">Prompt</div><pre>${esc(meta.prompt || '(prompt not recorded)')}</pre></div>
<div class="grid">${panels.join('\n')}</div>
</details>`);
}

const benchmark = readJson(path.join(iterDir, 'benchmark.json'));
let benchmarkHtml = '';
if (benchmark && Array.isArray(benchmark.configurations) && benchmark.configurations.length) {
  const pct = (x) => (x === null || x === undefined ? 'n/a' : `${(x * 100).toFixed(1)}%`);
  const int = (x) => (x === null || x === undefined ? 'n/a' : Math.round(x).toLocaleString('en-US'));
  benchmarkHtml = `<details class="benchmark" open><summary><strong>Benchmark</strong></summary>
<table><thead><tr><th>configuration</th><th>pass rate</th><th>tokens</th><th>duration</th></tr></thead><tbody>
${benchmark.configurations.map((c) => `<tr><td>${esc(c.name)}</td><td>${pct(c.pass_rate?.mean)} ± ${pct(c.pass_rate?.stddev)}</td><td>${int(c.tokens?.mean)}</td><td>${int(c.duration_ms?.mean)} ms</td></tr>`).join('')}
</tbody></table>
${Array.isArray(benchmark.deltas) && benchmark.deltas.length ? `<h4>Deltas vs ${esc(benchmark.deltas[0].baseline)}</h4><table><thead><tr><th>configuration</th><th>pass rate</th><th>tokens</th><th>duration</th></tr></thead><tbody>${benchmark.deltas.map((d) => `<tr><td>${esc(d.configuration)}</td><td>${d.pass_rate == null ? 'n/a' : `${(d.pass_rate * 100).toFixed(1)} pp`}</td><td>${d.tokens == null ? 'n/a' : int(d.tokens)}</td><td>${d.duration_ms == null ? 'n/a' : `${int(d.duration_ms)} ms`}</td></tr>`).join('')}</tbody></table>` : ''}
</details>`;
} else {
  benchmarkHtml = '<p class="meta">No benchmark.json yet. Run aggregate_benchmark.mjs first.</p>';
}

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Review — ${esc(skillName)}</title>
<style>
:root{color-scheme:light dark;--bg:#0f1115;--panel:#171a21;--border:#2a2f3a;--text:#e6e8ee;--muted:#9aa3b2;--accent:#4f8cff;--good:#2ecc71;--bad:#ff6b6b}
@media(prefers-color-scheme:light){:root{--bg:#f6f7f9;--panel:#fff;--border:#d9dee7;--text:#161a22;--muted:#5c6675;--accent:#2563eb}}
*{box-sizing:border-box}body{margin:0;font:14px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--bg);color:var(--text)}
header{padding:22px 26px 10px;border-bottom:1px solid var(--border)}h1{margin:0 0 4px;font-size:20px}
main{max-width:1200px;margin:0 auto;padding:18px 22px 90px}.meta{color:var(--muted);font-size:12px}
details.eval{border:1px solid var(--border);border-radius:10px;background:var(--panel);margin:14px 0;padding:10px 14px}
details.eval>summary{cursor:pointer;font-size:16px;padding:4px 0}.prompt .label,.label{color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:.04em}
pre{white-space:pre-wrap;word-wrap:break-word;background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:10px;margin:6px 0;overflow:auto;max-height:520px;font-size:12.5px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px;margin-top:10px}
.panel{border:1px solid var(--border);border-radius:8px;padding:10px;background:var(--bg)}
.panel h3{margin:0 0 4px;font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--accent)}
details.file{border:1px solid var(--border);border-radius:6px;margin:6px 0;padding:6px 8px}details.file>summary{cursor:pointer;font-size:12.5px}
details.file img{max-width:100%;margin-top:8px;border-radius:6px}details.file.flat{border:0;padding:2px 0}
.grades table,.benchmark table{width:100%;border-collapse:collapse;margin-top:6px;font-size:12.5px}
th,td{border-bottom:1px solid var(--border);padding:5px 6px;text-align:left;vertical-align:top}
th{color:var(--muted);font-weight:600}tr.pass td:nth-child(2){color:var(--good)}tr.fail td:nth-child(2){color:var(--bad)}
.fb{display:block;margin-top:10px}.fb textarea{width:100%;min-height:64px;margin-top:4px;font:inherit;color:var(--text);background:var(--panel);border:1px solid var(--border);border-radius:8px;padding:8px}
.prev-feedback{margin-top:8px;color:var(--muted)}
footer{position:fixed;bottom:0;left:0;right:0;background:var(--panel);border-top:1px solid var(--border);padding:10px 22px;display:flex;gap:12px;align-items:center}
button{font:inherit;padding:8px 16px;border-radius:8px;border:1px solid var(--border);background:var(--bg);color:var(--text);cursor:pointer}
button.primary{background:var(--accent);border-color:var(--accent);color:#fff}
</style></head><body>
<header><h1>Review — ${esc(skillName)}</h1><div class="meta">iteration: ${esc(path.basename(iterDir))} · generated ${new Date().toISOString()}</div></header>
<main>
<div class="benchmark-wrap">${benchmarkHtml}</div>
${sections.join('\n') || '<p class="meta">No eval directories found.</p>'}
</main>
<footer><button class="primary" id="export">Export feedback.json</button><span class="meta" id="status">Review each eval, then export. Empty boxes mean "no complaint".</span></footer>
<script>
document.getElementById('export').addEventListener('click', () => {
  const reviews = [...document.querySelectorAll('textarea[data-run-id]')].map((t) => ({ run_id: t.dataset.runId, feedback: t.value.trim() }));
  const blob = new Blob([JSON.stringify({ reviews, status: 'complete' }, null, 2) + '\\n'], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'feedback.json';
  document.body.appendChild(a); a.click(); a.remove();
  document.getElementById('status').textContent = 'Downloaded feedback.json. Move it into ' + ${JSON.stringify(path.basename(iterDir))} + '/ and tell the agent to read it.';
});
</script>
</body></html>`;

fs.writeFileSync(outPath, html, 'utf8');
console.log(`wrote ${outPath}`);
console.log(`evals: ${evalNames.length}${prevDir ? `, previous: ${prevDir}` : ''}`);
