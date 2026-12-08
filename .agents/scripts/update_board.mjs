#!/usr/bin/env node
/**
 * Gerador do painel Kanban do pipeline.
 *
 * Lê as três pastas de entregas do diretório atual e gera pipeline-board.html.
 * Somente módulos nativos do Node.js. Não altera skills nem deliveries.
 *
 * Uso:
 *   node .agents/scripts/update_board.mjs
 *   node .agents/scripts/update_board.mjs --out "outro-board.html"
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`Uso:
  node .agents/scripts/update_board.mjs
  node .agents/scripts/update_board.mjs --out "outro-board.html"

Lê Staff-UI-Designer=deliveries/, Senior-Front-End-Engineer=deliveries/ e
DesignQA&Audit-Reviewer=deliveries/ no diretório atual e gera pipeline-board.html.
Somente leitura nas entregas; escreve apenas o painel e a linha no .gitignore.`);
  process.exit(0);
}
const OUT_FILE = path.resolve(ROOT, typeof process.argv[2] === 'string' && process.argv[2] === '--out' && process.argv[3]
  ? process.argv[3]
  : 'pipeline-board.html');

const PIPELINE = {
  staff: 'Staff-UI-Designer=deliveries',
  senior: 'Senior-Front-End-Engineer=deliveries',
  qa: 'DesignQA&Audit-Reviewer=deliveries',
};

const STAGES = [
  { id: 1, short: 'Spec', title: 'Spec', hint: 'Spec pronta para virar build' },
  { id: 2, short: 'Build', title: 'Build', hint: 'Implementação em andamento' },
  { id: 3, short: 'QA', title: 'Revisão Manual QA Pendente', hint: 'Checklist manual de fidelidade' },
  { id: 4, short: 'Gate', title: 'Aguardando Minha Aprovação', hint: 'Gate humano sobre os achados' },
  { id: 5, short: 'Aprovado', title: 'Aprovado para Teste Local / Commit', hint: 'Pronto para teste e commit manual' },
];

/* ── Helpers ───────────────────────────────────────── */
const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const attr = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

const shellQuote = (value) => `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}
function readText(file) {
  try { return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); } catch { return ''; }
}
function exists(file) { return fs.existsSync(file); }
function mtime(file) {
  try { return fs.statSync(file).mtime.toISOString(); } catch { return null; }
}
function listDirs(dir) {
  if (!exists(dir)) return [];
  try {
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name.includes('--'))
      .map((entry) => entry.name);
  } catch { return []; }
}
function listAnyDirs(dir) {
  if (!exists(dir)) return [];
  try {
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch { return []; }
}
function listFiles(dir, extension) {
  if (!exists(dir)) return [];
  try {
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(extension))
      .map((entry) => entry.name);
  } catch { return []; }
}
function latestOf(values) {
  return values.filter(Boolean).sort((a, b) => String(b).localeCompare(String(a)))[0] || null;
}
function formatDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  }).format(date);
}
function formatRelative(iso) {
  if (!iso) return 'sem data';
  const diff = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return 'sem data';
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'agora';
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  return `há ${days} d`;
}
function urlPath(relative) {
  return encodeURI(relative.split(path.sep).join('/')).replace(/#/g, '%23');
}
function titleCase(value) {
  return String(value || '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .trim();
}
function relFromRoot(absolute) {
  return path.relative(ROOT, absolute).split(path.sep).join('/');
}

/* ── Leitura das entregas ──────────────────────────── */
function deliveryFolders() {
  const names = new Set();
  for (const dir of Object.values(PIPELINE)) {
    for (const name of listDirs(path.join(ROOT, dir))) names.add(name);
  }
  return [...names].sort((a, b) => a.localeCompare(b));
}

function readLatestQa(qaDir, qaManifest) {
  const latestPath = path.join(qaDir, 'latest.json');
  let latest = readJson(latestPath);
  if (!latest && qaManifest?.audits?.length) {
    const first = qaManifest.audits[0];
    if (first?.json) latest = readJson(path.join(qaDir, first.json));
  }
  if (!latest) {
    const files = listFiles(path.join(qaDir, 'audits'), '.json').sort().reverse();
    if (files.length) latest = readJson(path.join(qaDir, 'audits', files[0]));
  }
  return latest;
}

function extractCommitMessage(markdown) {
  if (!markdown) return '';
  const marker = markdown.indexOf('Mensagem de commit sugerida');
  const segment = marker >= 0 ? markdown.slice(marker) : markdown;
  const blocks = [...segment.matchAll(/```(?:text|bash|sh)?\s*\n([\s\S]*?)```/g)];
  const candidate = blocks.map((block) => block[1].trim())
    .find((block) => /^(?:test|feat|fix|chore|docs|refactor|style|perf|build|ci|revert):/m.test(block));
  return candidate || '';
}

function buildCard(folder) {
  const staffDir = path.join(ROOT, PIPELINE.staff, folder);
  const seniorDir = path.join(ROOT, PIPELINE.senior, folder);
  const qaDir = path.join(ROOT, PIPELINE.qa, folder);

  const staffManifest = readJson(path.join(staffDir, 'delivery.json'));
  const seniorManifest = readJson(path.join(seniorDir, 'manifest.json'));
  const qaManifest = readJson(path.join(qaDir, 'manifest.json'));
  const qaLatest = readLatestQa(qaDir, qaManifest);
  const qaLatestMd = readText(path.join(qaDir, 'latest.md'));

  const builds = Array.isArray(seniorManifest?.builds) ? seniorManifest.builds : [];
  const audits = Array.isArray(qaManifest?.audits) && qaManifest.audits.length
    ? qaManifest.audits
    : (qaLatest ? [{
        createdAt: qaLatest.generatedAt,
        verdict: qaLatest.verdict,
        counts: qaLatest.counts,
        markdown: qaLatest.archive?.markdown || null,
      }] : []);
  const nodes = listAnyDirs(path.join(staffDir, 'nodes')).map((name) => name.replace(/^node-/, ''));
  const screens = [...new Set([...builds.map((build) => build.page).filter(Boolean), ...nodes])];

  const qaVerdict = String(qaLatest?.verdict || '');
  const findings = Array.isArray(qaLatest?.findings) ? qaLatest.findings : [];
  const counts = qaLatest?.counts || {
    critical: findings.filter((f) => f.severity === 'critical').length,
    medium: findings.filter((f) => f.severity === 'medium').length,
    low: findings.filter((f) => f.severity === 'low').length,
    total: findings.length,
  };

  let stage = 1;
  if (/APROVADO/i.test(qaVerdict)) stage = 5;
  else if (/REPROVADO/i.test(qaVerdict)) stage = 4;
  else if (/PENDENTE/i.test(qaVerdict)) stage = 3;
  else if (builds.length > 0) stage = 3;
  else if (exists(seniorDir)) stage = 2;

  const project = titleCase(
    staffManifest?.project ||
    seniorManifest?.project ||
    qaLatest?.project ||
    folder.split('--')[0]
  );
  const version = staffManifest?.version || seniorManifest?.version || qaLatest?.version || '—';
  const fileKey = staffManifest?.figma?.fileKey || qaLatest?.fileKey || folder.split('--').pop() || '—';
  const deliveryStatus = staffManifest?.status || '—';
  const updatedAt = latestOf([
    qaLatest?.generatedAt,
    audits[0]?.createdAt,
    builds[0]?.createdAt,
    mtime(path.join(qaDir, 'latest.json')),
    mtime(path.join(seniorDir, 'manifest.json')),
    mtime(path.join(staffDir, 'delivery.json')),
  ]);

  const commitMessage = extractCommitMessage(qaLatestMd) || `test: valida ${project} contra spec e tokens

- build abre via file:// e caminhos relativos conferem
- tokens sincronizados com a entrega ${fileKey}
- semântica, foco e links internos verificados`;
  const commitSubject = commitMessage.split('\n').map((line) => line.trim()).find(Boolean) || `test: valida ${project}`;

  const staffArg = `${PIPELINE.staff}/${folder}`;
  const next = (() => {
    if (stage === 1) {
      return {
        label: 'Validar spec',
        command: `node .agents/skills/Staff-UI-Designer/scripts/validate_delivery.mjs ${shellQuote(staffArg)}`,
        hint: 'Valide a spec e os tokens antes de iniciar o build.',
      };
    }
    if (stage === 2) {
      return {
        label: 'Validar build',
        command: `node .agents/skills/Senior-Front-End-Engineer/scripts/audit_build.mjs --delivery ${shellQuote(staffArg)}`,
        hint: 'Rode a auditoria do build antes de acionar o QA.',
      };
    }
    if (stage === 3) {
      return {
        label: 'Rodar QA mecânico',
        command: `node .agents/skills/DesignQA&Audit-Reviewer/scripts/audit_qa.mjs --delivery ${shellQuote(staffArg)} --no-save`,
        hint: 'Execute a checklist manual e finalize com --manual-confirmed.',
      };
    }
    if (stage === 4) {
      return {
        label: 'Reauditar após decisão',
        command: `node .agents/skills/DesignQA&Audit-Reviewer/scripts/audit_qa.mjs --delivery ${shellQuote(staffArg)} --no-save`,
        hint: 'Revise os achados CR/ME/LO e aprove quais ajustes devem seguir.',
      };
    }
    return {
      label: 'Copiar comando de commit',
      command: `git add -A && git commit -m ${shellQuote(commitSubject)}`,
      hint: 'Teste via file:// e execute o commit manualmente.',
    };
  })();

  const history = [
    ...builds.map((build) => ({
      kind: 'build',
      at: build.createdAt,
      label: build.page || 'build',
      detail: build.node ? `nó ${build.node}` : (build.status || 'awaiting-qa'),
      link: build.report && exists(path.join(seniorDir, build.report))
        ? `${PIPELINE.senior}/${folder}/${build.report}`
        : null,
    })),
    ...audits.map((audit) => ({
      kind: 'audit',
      at: audit.createdAt,
      label: /APROVADO/i.test(audit.verdict || '') ? 'QA aprovado' : /REPROVADO/i.test(audit.verdict || '') ? 'QA reprovado' : 'QA pendente',
      detail: audit.counts ? `CR ${audit.counts.critical || 0} · ME ${audit.counts.medium || 0} · LO ${audit.counts.low || 0}` : '',
      link: audit.markdown && exists(path.join(qaDir, audit.markdown))
        ? `${PIPELINE.qa}/${folder}/${audit.markdown}`
        : null,
    })),
  ].sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));

  return {
    folder,
    project,
    version,
    fileKey,
    deliveryStatus,
    stage,
    updatedAt,
    screens,
    counts,
    findings: findings.slice(0, 4),
    commitMessage,
    next,
    history,
    hasStaff: exists(staffDir),
    hasSenior: exists(seniorDir),
    hasQa: exists(qaDir),
    staffSpec: exists(path.join(staffDir, 'spec', 'design-spec.md'))
      ? `${PIPELINE.staff}/${folder}/spec/design-spec.md`
      : null,
    staffTokens: exists(path.join(staffDir, 'tokens', 'tokens.css'))
      ? `${PIPELINE.staff}/${folder}/tokens/tokens.css`
      : null,
    qaReport: exists(path.join(qaDir, 'latest.md'))
      ? `${PIPELINE.qa}/${folder}/latest.md`
      : null,
  };
}

/* ── Gitignore ─────────────────────────────────────── */
function ensureGitignore() {
  const file = path.join(ROOT, '.gitignore');
  const current = exists(file) ? readText(file) : '';
  if (/^pipeline-board\.html\/?$/m.test(current)) return { changed: false, file };
  const prefix = current && !current.endsWith('\n') ? '\n' : '';
  const block = `${prefix}${current ? '\n' : ''}# Painel local gerado por .agents/scripts/update_board.mjs\npipeline-board.html\n`;
  fs.writeFileSync(file, current + block, 'utf8');
  return { changed: true, file };
}

/* ── Render ────────────────────────────────────────── */
function render(cards, meta) {
  const byStage = Object.fromEntries(STAGES.map((stage) => [stage.id, cards.filter((card) => card.stage === stage.id)]));
  const total = cards.length;
  const approved = byStage[5].length;
  const waiting = byStage[4].length;
  const inFlight = byStage[2].length + byStage[3].length;

  const icons = {
    logo: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="5" height="16" rx="1.4"/><rect x="10" y="4" width="5" height="10" rx="1.4"/><rect x="17" y="4" width="4" height="13" rx="1.4"/></svg>`,
    search: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v6h-6"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/></svg>`,
    external: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="m20 4-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>`,
    chevron: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg>`,
  };

  const cardHtml = (card) => {
    const counts = card.counts || {};
    const findings = card.findings || [];
    const history = card.history || [];
    const stage = STAGES.find((item) => item.id === card.stage);
    const search = [card.project, card.folder, card.fileKey, ...(card.screens || [])].join(' ').toLowerCase();

    const findingsBlock = card.stage === 4 ? `
      <div class="findings">
        <div class="finding-head">
          <span>Resumo dos achados</span>
          <span class="finding-total">${Number(counts.total || 0)}</span>
        </div>
        <div class="finding-badges">
          <span class="badge cr">CR ${Number(counts.critical || 0)}</span>
          <span class="badge me">ME ${Number(counts.medium || 0)}</span>
          <span class="badge lo">LO ${Number(counts.low || 0)}</span>
        </div>
        ${findings.length ? `<ul class="finding-list">${findings.map((finding) => `<li>${esc(finding.title || 'Achado')}</li>`).join('')}</ul>` : '<p class="muted small">Abra o relatório do QA para ver os itens numerados.</p>'}
      </div>` : '';

    const pendingBlock = card.stage === 3 ? `
      <div class="pending-box">
        <span class="pending-dot"></span>
        <div>
          <strong>Checklist manual pendente</strong>
          <p>${card.hasQa ? 'Rode o QA mecânico e conclua a revisão de fidelidade.' : 'O build foi entregue; falta iniciar a auditoria de QA.'}</p>
        </div>
      </div>` : '';

    const commitBlock = card.stage === 5 ? `
      <div class="commit-box">
        <div class="commit-label">Mensagem de commit sugerida</div>
        <pre>${esc(card.commitMessage)}</pre>
        <button class="btn btn-ghost btn-small" type="button" data-copy="${attr(card.commitMessage)}">${icons.copy}<span>Copiar mensagem</span></button>
      </div>` : '';

    const historyItems = history.length
      ? history.map((item) => `
          <li>
            <span class="history-dot ${item.kind}"></span>
            <span class="history-main">${esc(item.label)}</span>
            <span class="history-date">${esc(formatDate(item.at))}</span>
            ${item.link ? `<a class="history-link" href="${attr(urlPath(item.link))}" target="_blank" rel="noopener">abrir</a>` : ''}
          </li>`).join('')
      : '<li class="muted small">Sem builds ou auditorias registradas.</li>';

    const links = [
      card.staffSpec ? `<a href="${attr(urlPath(card.staffSpec))}" target="_blank" rel="noopener">Spec</a>` : '',
      card.staffTokens ? `<a href="${attr(urlPath(card.staffTokens))}" target="_blank" rel="noopener">Tokens</a>` : '',
      card.qaReport ? `<a href="${attr(urlPath(card.qaReport))}" target="_blank" rel="noopener">Relatório QA</a>` : '',
    ].filter(Boolean);

    return `
      <article class="card stage-${card.stage}" data-stage="${card.stage}" data-search="${attr(search)}">
        <div class="card-top">
          <span class="card-key">${esc(card.fileKey)}</span>
          <span class="stage-pill">${esc(stage.short)}</span>
        </div>
        <h3 class="card-title">${esc(card.project)}</h3>
        <p class="card-folder">${esc(card.folder)}</p>

        <div class="progress" aria-label="Etapa ${card.stage} de 5">
          ${STAGES.map((item) => `<span class="${item.id <= card.stage ? 'on' : ''}" title="${esc(item.title)}"></span>`).join('')}
        </div>

        <div class="chips">
          <span class="chip">v${esc(card.version)}</span>
          <span class="chip">${esc((card.screens || []).length || 0)} tela${(card.screens || []).length === 1 ? '' : 's'}</span>
          <span class="chip ${card.deliveryStatus === 'draft' ? 'chip-warn' : ''}">${esc(card.deliveryStatus)}</span>
          <span class="chip chip-time">${esc(formatRelative(card.updatedAt))}</span>
        </div>

        ${findingsBlock}
        ${pendingBlock}
        ${commitBlock}

        <details class="history">
          <summary>
            <span class="history-chevron">${icons.chevron}</span>
            <span>Histórico</span>
            <span class="history-count">${history.length}</span>
          </summary>
          <ul class="history-list">${historyItems}</ul>
          ${links.length ? `<div class="history-links">${links.join('')}</div>` : ''}
        </details>

        <div class="card-actions">
          <button class="btn btn-primary" type="button" data-copy="${attr(card.next.command)}">${icons.copy}<span>${esc(card.next.label)}</span></button>
          <span class="next-hint" title="${attr(card.next.hint)}">${esc(card.next.hint)}</span>
        </div>
      </article>`;
  };

  const columnHtml = (stage) => {
    const items = byStage[stage.id];
    return `
      <section class="column stage-${stage.id}" aria-labelledby="col-${stage.id}">
        <header class="column-head">
          <div class="column-title-wrap">
            <span class="column-dot"></span>
            <h2 id="col-${stage.id}">${esc(stage.title)}</h2>
          </div>
          <span class="column-count" data-count="${stage.id}">${items.length}</span>
        </header>
        <p class="column-hint">${esc(stage.hint)}</p>
        <div class="column-cards">
          ${items.map(cardHtml).join('')}
          <div class="column-empty" data-empty="${stage.id}" ${items.length ? 'hidden' : ''}>
            <span>${stage.id === 1 ? 'Nenhuma spec ainda' : 'Nenhum card nesta etapa'}</span>
          </div>
        </div>
      </section>`;
  };

  const emptyState = total === 0 ? `
    <section class="empty-state">
      <div class="empty-icon">${icons.spark}</div>
      <div class="empty-copy">
        <p class="eyebrow">Pipeline vazio</p>
        <h2>Nenhuma entrega encontrada ainda</h2>
        <p>As pastas de deliveries estão vazias ou não têm nenhuma entrega no padrão <code>&lt;file-slug&gt;--&lt;fileKey&gt;</code>. Inicie o primeiro ciclo criando a spec:</p>
        <div class="command-box">
          <code>node .agents/skills/Staff-UI-Designer/scripts/init_delivery.mjs --figma "&lt;url-do-figma&gt;" --title "&lt;nome-do-projeto&gt;"</code>
          <button class="btn btn-primary btn-small" type="button" data-copy="node .agents/skills/Staff-UI-Designer/scripts/init_delivery.mjs --figma &quot;&lt;url-do-figma&gt;&quot; --title &quot;&lt;nome-do-projeto&gt;&quot;">${icons.copy}<span>Copiar</span></button>
        </div>
        <p class="muted small">Depois de criar a entrega, rode <code>node .agents/scripts/update_board.mjs</code> para atualizar este painel.</p>
      </div>
    </section>` : '';

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pipeline Board · ${esc(meta.project)}</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0b0c10;
      --bg-soft: #101218;
      --panel: #14161d;
      --panel-2: #191c24;
      --ink: #eceef5;
      --muted: #8b90a0;
      --line: #262a36;
      --line-soft: #1d2029;
      --blue: #7c8cff;
      --slate: #9aa3b5;
      --amber: #f0b45a;
      --rose: #ff7a8a;
      --green: #4fd1a1;
      --violet: #b79cff;
      --shadow: 0 18px 50px rgb(0 0 0 / .35);
      --radius: 16px;
      font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    body {
      margin: 0;
      min-height: 100vh;
      background:
        radial-gradient(900px 500px at 85% -10%, rgb(124 140 255 / .10), transparent 60%),
        radial-gradient(700px 400px at 5% 0%, rgb(79 209 161 / .06), transparent 55%),
        var(--bg);
      color: var(--ink);
    }
    button, input { font: inherit; }
    a { color: inherit; }
    code, pre { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    .page { width: min(1680px, 100%); margin: 0 auto; padding: 22px 22px 40px; }

    .topbar { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
    .brand { display: flex; align-items: center; gap: 12px; min-width: 220px; }
    .brand-mark {
      width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center;
      background: linear-gradient(145deg, #7c8cff, #5a68e8); box-shadow: 0 8px 24px rgb(124 140 255 / .25);
    }
    .brand-mark svg { width: 24px; height: 24px; fill: #fff; }
    .brand h1 { font-size: 20px; line-height: 1.1; margin: 0; letter-spacing: -.02em; }
    .brand p { margin: 3px 0 0; color: var(--muted); font-size: 12px; }
    .top-actions { display: flex; align-items: center; gap: 10px; margin-left: auto; flex-wrap: wrap; }
    .search {
      display: flex; align-items: center; gap: 9px; min-width: min(360px, 100%);
      background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 9px 12px;
    }
    .search svg { width: 17px; height: 17px; fill: none; stroke: var(--muted); stroke-width: 1.8; }
    .search input { border: 0; outline: 0; background: transparent; color: var(--ink); width: 100%; }
    .search input::placeholder { color: #686d7c; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      min-height: 38px; padding: 0 14px; border-radius: 10px; border: 1px solid var(--line);
      background: var(--panel); color: var(--ink); cursor: pointer; text-decoration: none;
      transition: background .15s ease, border-color .15s ease, transform .15s ease;
      font-size: 13px; font-weight: 600;
    }
    .btn:hover { background: var(--panel-2); border-color: #353a4a; }
    .btn:active { transform: translateY(1px); }
    .btn:focus-visible, .search:focus-within, summary:focus-visible {
      outline: 2px solid var(--blue); outline-offset: 2px;
    }
    .btn svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .btn-primary { background: #6d7cff; border-color: #7c8cff; color: #fff; box-shadow: 0 8px 20px rgb(109 124 255 / .22); }
    .btn-primary:hover { background: #7c8cff; border-color: #93a0ff; }
    .btn-ghost { background: transparent; }
    .btn-small { min-height: 32px; padding: 0 10px; font-size: 12px; }

    .stats { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 18px; }
    .stat {
      display: flex; align-items: baseline; gap: 8px; padding: 10px 14px;
      background: var(--panel); border: 1px solid var(--line); border-radius: 12px;
    }
    .stat strong { font-size: 18px; letter-spacing: -.02em; }
    .stat span { color: var(--muted); font-size: 12px; }
    .stat .dot { width: 7px; height: 7px; border-radius: 99px; background: var(--slate); }
    .stat.approved .dot { background: var(--green); }
    .stat.waiting .dot { background: var(--amber); }
    .stat.flight .dot { background: var(--blue); }

    .empty-state {
      display: flex; align-items: flex-start; gap: 18px; padding: 22px;
      border: 1px dashed #343949; border-radius: var(--radius);
      background: linear-gradient(135deg, rgb(124 140 255 / .08), rgb(79 209 161 / .04));
      margin-bottom: 20px;
    }
    .empty-icon {
      flex: 0 0 auto; width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center;
      background: #1b1e29; border: 1px solid #303548; color: #aeb8ff;
    }
    .empty-icon svg { width: 23px; height: 23px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
    .empty-copy { flex: 1; min-width: 0; }
    .eyebrow { margin: 0 0 4px; color: var(--blue); font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
    .empty-state h2 { margin: 0 0 6px; font-size: 20px; letter-spacing: -.02em; }
    .empty-state p { margin: 0 0 12px; color: var(--muted); font-size: 13px; line-height: 1.55; max-width: 900px; }
    .command-box {
      display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
      background: #0d0f15; border: 1px solid #2a2f3d; border-radius: 10px; padding: 9px 10px;
    }
    .command-box code { color: #c9d0e2; font-size: 12px; overflow-wrap: anywhere; }
    .command-box .btn { margin-left: auto; }

    .board-wrap { overflow: visible; }
    .board { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px; align-items: start; }
    .column {
      min-width: 0; background: linear-gradient(180deg, var(--panel), #111319);
      border: 1px solid var(--line); border-radius: var(--radius); padding: 12px;
      box-shadow: 0 1px 0 rgb(255 255 255 / .02) inset;
    }
    .column.stage-1 { --accent: var(--slate); }
    .column.stage-2 { --accent: var(--blue); }
    .column.stage-3 { --accent: var(--amber); }
    .column.stage-4 { --accent: var(--rose); }
    .column.stage-5 { --accent: var(--green); }
    .column-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .column-title-wrap { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .column-dot { width: 8px; height: 8px; border-radius: 99px; background: var(--accent); box-shadow: 0 0 12px color-mix(in srgb, var(--accent) 60%, transparent); flex: 0 0 auto; }
    .column h2 { margin: 0; font-size: 12px; font-weight: 700; letter-spacing: .01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .column-count {
      min-width: 22px; height: 22px; padding: 0 6px; display: inline-grid; place-items: center;
      background: #1b1e27; border: 1px solid #2b3040; border-radius: 7px; color: #b8bdcc; font-size: 11px; font-weight: 700;
    }
    .column-hint { margin: 7px 0 10px; color: #717787; font-size: 10.5px; line-height: 1.4; }
    .column-cards { display: flex; flex-direction: column; gap: 10px; }

    .card {
      background: linear-gradient(180deg, #181b23, #14161d);
      border: 1px solid #252a37; border-radius: 12px; padding: 12px;
      box-shadow: 0 10px 24px rgb(0 0 0 / .16);
      transition: border-color .15s ease, transform .15s ease;
    }
    .card:hover { border-color: #353b4d; transform: translateY(-1px); }
    .card.stage-1 { --accent: var(--slate); }
    .card.stage-2 { --accent: var(--blue); }
    .card.stage-3 { --accent: var(--amber); }
    .card.stage-4 { --accent: var(--rose); }
    .card.stage-5 { --accent: var(--green); }
    .card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
    .card-key { color: #777d8e; font-size: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; overflow: hidden; text-overflow: ellipsis; }
    .stage-pill {
      flex: 0 0 auto; padding: 3px 7px; border-radius: 99px; font-size: 9.5px; font-weight: 700; letter-spacing: .04em;
      color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
    }
    .card-title { margin: 0 0 3px; font-size: 15px; line-height: 1.25; letter-spacing: -.01em; }
    .card-folder { margin: 0 0 10px; color: #686e7e; font-size: 10.5px; overflow-wrap: anywhere; }
    .progress { display: flex; gap: 4px; margin-bottom: 10px; }
    .progress span { height: 3px; flex: 1; border-radius: 99px; background: #252a37; }
    .progress span.on { background: var(--accent); box-shadow: 0 0 8px color-mix(in srgb, var(--accent) 45%, transparent); }
    .chips { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 10px; }
    .chip { padding: 3px 7px; border-radius: 6px; background: #1d2029; border: 1px solid #292e3b; color: #9da3b4; font-size: 10px; }
    .chip-warn { color: var(--amber); border-color: rgb(240 180 90 / .28); background: rgb(240 180 90 / .07); }
    .chip-time { margin-left: auto; border-color: transparent; background: transparent; color: #626879; }

    .findings { border: 1px solid rgb(255 122 138 / .18); background: rgb(255 122 138 / .05); border-radius: 9px; padding: 9px; margin-bottom: 10px; }
    .finding-head { display: flex; justify-content: space-between; color: #d8b6bd; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .07em; margin-bottom: 7px; }
    .finding-total { color: var(--rose); }
    .finding-badges { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 7px; }
    .badge { padding: 2px 6px; border-radius: 5px; font-size: 9.5px; font-weight: 800; letter-spacing: .03em; }
    .badge.cr { color: #ff9aa5; background: rgb(255 122 138 / .12); border: 1px solid rgb(255 122 138 / .25); }
    .badge.me { color: #ffd08d; background: rgb(240 180 90 / .10); border: 1px solid rgb(240 180 90 / .24); }
    .badge.lo { color: #aeb5c6; background: rgb(154 163 181 / .10); border: 1px solid rgb(154 163 181 / .20); }
    .finding-list { margin: 0; padding-left: 15px; color: #aeb3c2; font-size: 10.5px; line-height: 1.45; }
    .finding-list li + li { margin-top: 3px; }

    .pending-box { display: flex; gap: 8px; align-items: flex-start; padding: 9px; border-radius: 9px; background: rgb(240 180 90 / .05); border: 1px solid rgb(240 180 90 / .16); margin-bottom: 10px; }
    .pending-dot { width: 7px; height: 7px; margin-top: 4px; border-radius: 99px; background: var(--amber); box-shadow: 0 0 10px rgb(240 180 90 / .55); flex: 0 0 auto; }
    .pending-box strong { display: block; font-size: 10.5px; color: #f4d49b; margin-bottom: 2px; }
    .pending-box p { margin: 0; color: #9b8d74; font-size: 10px; line-height: 1.4; }

    .commit-box { border: 1px solid rgb(79 209 161 / .18); background: rgb(79 209 161 / .04); border-radius: 9px; padding: 9px; margin-bottom: 10px; }
    .commit-label { color: #8fe0c1; font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .07em; margin-bottom: 5px; }
    .commit-box pre { margin: 0 0 7px; padding: 8px; border-radius: 6px; background: #0d1114; border: 1px solid #1f2e29; color: #b9d8cc; font-size: 9.5px; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; }
    .commit-box .btn { width: 100%; }

    .history { border-top: 1px solid #232733; margin: 4px -2px 10px; padding-top: 8px; }
    .history summary { display: flex; align-items: center; gap: 6px; cursor: pointer; color: #8c92a2; font-size: 10.5px; list-style: none; user-select: none; }
    .history summary::-webkit-details-marker { display: none; }
    .history-chevron { display: inline-flex; transition: transform .15s ease; }
    .history-chevron svg { width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 1.9; }
    .history[open] .history-chevron { transform: rotate(90deg); }
    .history-count { margin-left: auto; min-width: 17px; height: 17px; padding: 0 4px; display: inline-grid; place-items: center; background: #1d2029; border-radius: 5px; font-size: 9px; }
    .history-list { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 5px; }
    .history-list li { display: flex; align-items: center; gap: 6px; font-size: 10px; color: #8e94a4; min-width: 0; }
    .history-dot { width: 5px; height: 5px; border-radius: 99px; flex: 0 0 auto; background: var(--blue); }
    .history-dot.audit { background: var(--amber); }
    .history-main { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .history-date { margin-left: auto; color: #626878; white-space: nowrap; }
    .history-link { color: #9da8ff; text-decoration: none; }
    .history-link:hover { text-decoration: underline; }
    .history-links { display: flex; gap: 9px; flex-wrap: wrap; margin-top: 8px; }
    .history-links a { color: #9da8ff; font-size: 10px; text-decoration: none; }
    .history-links a:hover { text-decoration: underline; }

    .card-actions { display: flex; flex-direction: column; gap: 6px; }
    .card-actions .btn { width: 100%; }
    .next-hint { color: #686e7e; font-size: 9.5px; line-height: 1.35; }
    .column-empty { border: 1px dashed #2a2f3d; border-radius: 10px; padding: 16px 10px; text-align: center; color: #5f6575; font-size: 10.5px; }
    .muted { color: var(--muted); }
    .small { font-size: 10.5px; }

    .footer { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin-top: 20px; color: #5f6575; font-size: 11px; }
    .footer code { color: #8a91a3; }
    .toast {
      position: fixed; left: 50%; bottom: 22px; transform: translate(-50%, 20px);
      background: #1e2230; border: 1px solid #343a4b; color: #e9ebf2; padding: 10px 14px;
      border-radius: 10px; box-shadow: var(--shadow); font-size: 12px; opacity: 0;
      pointer-events: none; transition: opacity .2s ease, transform .2s ease; z-index: 20;
    }
    .toast.show { opacity: 1; transform: translate(-50%, 0); }

    @media (max-width: 1320px) {
      .board-wrap { overflow-x: auto; padding-bottom: 8px; }
      .board { grid-template-columns: repeat(5, 300px); width: max-content; }
    }
    @media (max-width: 760px) {
      .page { padding: 16px 12px 32px; }
      .top-actions { width: 100%; }
      .search { min-width: 0; flex: 1; }
      .board-wrap { overflow: visible; }
      .board { display: block; width: auto; }
      .column { margin-bottom: 12px; }
      .empty-state { flex-direction: column; }
      .command-box .btn { margin-left: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      * { transition: none !important; scroll-behavior: auto !important; }
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark">${icons.logo}</span>
        <div>
          <h1>Pipeline Board</h1>
          <p>${esc(meta.project)} · ${esc(meta.relativeRoot || '.')}</p>
        </div>
      </div>
      <div class="top-actions">
        <label class="search">
          ${icons.search}
          <input id="search" type="search" placeholder="Buscar projeto, tela, fileKey…" autocomplete="off" aria-label="Buscar cards">
        </label>
        <button class="btn" type="button" id="refresh">${icons.refresh}<span>Atualizar</span></button>
      </div>
    </header>

    <section class="stats" aria-label="Resumo do pipeline">
      <div class="stat"><span class="dot"></span><strong>${total}</strong><span>entregas</span></div>
      <div class="stat flight"><span class="dot"></span><strong>${inFlight}</strong><span>em andamento</span></div>
      <div class="stat waiting"><span class="dot"></span><strong>${waiting}</strong><span>aguardando aprovação</span></div>
      <div class="stat approved"><span class="dot"></span><strong>${approved}</strong><span>aprovadas</span></div>
    </section>

    ${emptyState}

    <div class="board-wrap">
      <div class="board">
        ${STAGES.map(columnHtml).join('')}
      </div>
    </div>

    <footer class="footer">
      <span>Gerado em ${esc(formatDate(meta.generatedAt))}</span>
      <span>·</span>
      <span>Fonte: <code>Staff-UI-Designer=deliveries</code>, <code>Senior-Front-End-Engineer=deliveries</code>, <code>DesignQA&amp;Audit-Reviewer=deliveries</code></span>
      <span>·</span>
      <span>Atualize com <code>node .agents/scripts/update_board.mjs</code></span>
    </footer>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script>
    (function () {
      'use strict';
      const toast = document.getElementById('toast');
      let toastTimer = null;

      function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
      }

      function fallbackCopy(text) {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try { document.execCommand('copy'); } catch (error) { /* noop */ }
        document.body.removeChild(area);
      }

      document.addEventListener('click', function (event) {
        const button = event.target.closest('[data-copy]');
        if (!button) return;
        const text = button.getAttribute('data-copy');
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            showToast('Copiado para a área de transferência');
          }).catch(function () {
            fallbackCopy(text);
            showToast('Copiado para a área de transferência');
          });
        } else {
          fallbackCopy(text);
          showToast('Copiado para a área de transferência');
        }
      });

      const refresh = document.getElementById('refresh');
      if (refresh) refresh.addEventListener('click', function () { location.reload(); });

      const search = document.getElementById('search');
      function applyFilter() {
        const query = (search && search.value || '').trim().toLowerCase();
        document.querySelectorAll('.card').forEach(function (card) {
          const haystack = (card.getAttribute('data-search') || '').toLowerCase();
          card.hidden = Boolean(query) && haystack.indexOf(query) === -1;
        });
        document.querySelectorAll('.column').forEach(function (column) {
          const cards = Array.from(column.querySelectorAll('.card'));
          const visible = cards.filter(function (card) { return !card.hidden; }).length;
          const count = column.querySelector('[data-count]');
          if (count) count.textContent = String(visible);
          const empty = column.querySelector('.column-empty');
          if (empty) {
            empty.hidden = visible > 0;
            if (cards.length && visible === 0) empty.querySelector('span').textContent = 'Nenhum card corresponde à busca';
          }
        });
      }
      if (search) search.addEventListener('input', applyFilter);
    }());
  </script>
</body>
</html>`;
}

/* ── Main ──────────────────────────────────────────── */
const folders = deliveryFolders();
const cards = folders.map(buildCard).sort((a, b) => {
  if (a.stage !== b.stage) return a.stage - b.stage;
  return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
});
const meta = {
  project: path.basename(ROOT),
  generatedAt: new Date().toISOString(),
  relativeRoot: 'raiz do projeto',
};
const html = render(cards, meta);
fs.writeFileSync(OUT_FILE, html, 'utf8');
const gitignore = ensureGitignore();

console.log(`[ok] painel gerado: ${OUT_FILE}`);
console.log(`[ok] entregas: ${cards.length} | spec ${cards.filter((c) => c.stage === 1).length} | build ${cards.filter((c) => c.stage === 2).length} | qa ${cards.filter((c) => c.stage === 3).length} | gate ${cards.filter((c) => c.stage === 4).length} | aprovado ${cards.filter((c) => c.stage === 5).length}`);
console.log(gitignore.changed ? `[ok] .gitignore atualizado: ${gitignore.file}` : `[ok] .gitignore já contém pipeline-board.html`);
console.log(`[info] abra: file:///${OUT_FILE.split(path.sep).join('/')}`);
