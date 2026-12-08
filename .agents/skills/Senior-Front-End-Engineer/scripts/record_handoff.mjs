#!/usr/bin/env node
/**
 * Registra o handoff do Senior Front-End Engineer no histórico.
 * Não move nem copia o site: apenas grava relatório e manifesto.
 *
 * Uso:
 *   node scripts/record_handoff.mjs --delivery "<entrega>" --page index.html --node home --report "<arquivo.md>"
 *   node scripts/record_handoff.mjs --delivery "<entrega>" --page artigo.html
 *
 * Zero dependências.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = parse(process.argv.slice(2));
if (args.help || args.h || !args.delivery) {
  console.log(`Uso:
  node scripts/record_handoff.mjs --delivery "<entrega>" [--page "index.html"] [--node "<slug>"] [--report "<arquivo.md>"] [--out "<raiz>"] [--summary "<texto>"]

  --delivery  pasta em Staff-UI-Designer=deliveries/<...> (obrigatório)
  --page      página construída (padrão: index.html)
  --node      node-slug correspondente
  --report    Markdown final; se omitido, gera um esqueleto
  --out       raiz alternativa do histórico
  --summary   resumo curto para o manifesto`);
  process.exit(args.help || args.h ? 0 : 2);
}

function parse(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) out[key] = true;
    else { out[key] = next; i++; }
  }
  return out;
}

function slugify(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'pagina';
}

const deliveryDir = path.resolve(String(args.delivery));
if (!fs.existsSync(deliveryDir)) {
  console.error(`[erro] entrega não encontrada: ${deliveryDir}`);
  process.exit(2);
}

const manifestFile = path.join(deliveryDir, 'delivery.json');
let deliveryManifest = {};
if (fs.existsSync(manifestFile)) {
  try { deliveryManifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8')); }
  catch { console.error('[erro] delivery.json inválido na entrega'); process.exit(2); }
}

const parent = path.dirname(deliveryDir);
const projectRoot = path.basename(parent) === 'Staff-UI-Designer=deliveries' ? path.dirname(parent) : process.cwd();
const historyRoot = path.resolve(
  typeof args.out === 'string'
    ? args.out
    : path.join(projectRoot, 'Senior-Front-End-Engineer=deliveries')
);

const page = typeof args.page === 'string' ? args.page : 'index.html';
const node = typeof args.node === 'string' ? args.node : null;
const folder = path.basename(deliveryDir);
const baseDir = path.join(historyRoot, folder);
const buildsDir = path.join(baseDir, 'builds');
fs.mkdirSync(buildsDir, { recursive: true });

const now = new Date();
const stamp = now.toISOString().replace(/[:.]/g, '-');
const pageSlug = slugify(path.basename(page, path.extname(page)));
const base = `${stamp}--${pageSlug}`;
const reportPath = path.join(buildsDir, `${base}.md`);

const project = deliveryManifest.project || folder;
const version = deliveryManifest.version || '—';
const fileKey = deliveryManifest.figma?.fileKey || null;

let content;
if (typeof args.report === 'string') {
  const reportFile = path.resolve(args.report);
  if (!fs.existsSync(reportFile)) {
    console.error(`[erro] relatório não encontrado: ${reportFile}`);
    process.exit(2);
  }
  content = fs.readFileSync(reportFile, 'utf8').replace(/\r\n/g, '\n');
} else {
  content = `# Build: ${page} — ${project}

**Data:** ${now.toISOString().slice(0, 10)}  
**Entrega:** \`Staff-UI-Designer=deliveries/${folder}\`  
**Versão da entrega:** ${version}  
**Nó:** ${node || '—'}  
**Página:** \`${page}\`  
**Status:** awaiting-qa

> Esqueleto gerado por \`record_handoff.mjs\`. Preencha as seções e mantenha o site na raiz.

## Arquivos

| Arquivo | Ação | O que mudou |
|---|---|---|
| ${page} | criado/alterado | preencher |
| styles/tokens.css | criado/alterado | cópia fiel da entrega |

## Cobertura

- Seções da spec atendidas: preencher
- Critérios: AC-001 ⏳
- Fora de escopo: preencher

## Tokens

- \`styles/tokens.css\` sincronizado com a entrega.
- Tokens ausentes: nenhum
- Tokens não usados relevantes: preencher

## Decisões e lacunas

- preencher

## Autoverificação

- \`audit_build.mjs\`: preencher
- Teclado: preencher
- 320/768/1024/1440: preencher
- \`file://\`: preencher

## Próximo passo

Acionar a skill \`DesignQA&Audit-Reviewer\` antes do teste final. Esta entrega não está aprovada até o parecer do QA.
`;
}

fs.writeFileSync(reportPath, content, 'utf8');
fs.writeFileSync(path.join(baseDir, 'latest.md'), content, 'utf8');

const manifestPath = path.join(baseDir, 'manifest.json');
let previous = {};
if (fs.existsSync(manifestPath)) {
  try { previous = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch { previous = {}; }
}
const builds = Array.isArray(previous.builds) ? previous.builds : [];
builds.unshift({
  id: base,
  page,
  node,
  status: typeof args.status === 'string' ? args.status : 'awaiting-qa',
  createdAt: now.toISOString(),
  report: `builds/${base}.md`,
  summary: typeof args.summary === 'string' ? args.summary : '',
});
const nextManifest = {
  schemaVersion: 1,
  project,
  version,
  delivery: deliveryDir,
  fileKey,
  createdAt: previous.createdAt || now.toISOString(),
  updatedAt: now.toISOString(),
  builds,
};
fs.writeFileSync(manifestPath, JSON.stringify(nextManifest, null, 2) + '\n', 'utf8');

console.log(`[ok] relatório: ${reportPath}`);
console.log(`[ok] latest:    ${path.join(baseDir, 'latest.md')}`);
console.log(`[ok] manifest:  ${manifestPath}`);
console.log('Próximo passo: acionar DesignQA&Audit-Reviewer antes do teste final.');
