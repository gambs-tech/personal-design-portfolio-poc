#!/usr/bin/env node
/**
 * Auditoria de QA — não altera código nem entregas; arquiva o relatório
 * no histórico próprio em DesignQA&Audit-Reviewer=deliveries/.
 *
 * Uso:
 *   node scripts/audit_qa.mjs --delivery "<pasta-da-entrega>"
 *   node scripts/audit_qa.mjs --delivery "<pasta>" --site "<raiz>" --node "<node-slug>"
 *   node scripts/audit_qa.mjs ... --json
 *   node scripts/audit_qa.mjs ... --no-save
 *
 * Exit 0 = aprovado; 1 = achados ou erro de escopo.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
if (args.help || args.h) {
  console.log(`Uso:
  node scripts/audit_qa.mjs --delivery "<pasta-da-entrega>" [--site "<raiz>"] [--node "<slug>"] [--json] [--no-save] [--out "<raiz>"]
  node scripts/audit_qa.mjs ... --manual-confirmed
  node scripts/audit_qa.mjs ... --manual-findings "<arquivo.json>"

Não altera código nem entregas. Com --manual-confirmed, arquiva o parecer final em
DesignQA&Audit-Reviewer=deliveries/<pasta-da-entrega>/.
  --manual-confirmed    checklist manual concluída sem achados adicionais
  --manual-findings     JSON com achados da revisão manual
  --no-save             imprime sem arquivar
  --out                 raiz alternativa do histórico do QA
Exit 0 = APROVADO PARA TESTE LOCAL; 1 = achados ou revisão manual pendente.`);
  process.exit(0);
}

const SEVERITIES = {
  critical: { label: 'Crítico', prefix: 'CR' },
  medium: { label: 'Médio', prefix: 'ME' },
  low: { label: 'Baixo', prefix: 'LO' },
};
const findings = [];
const observations = [];

function add(severity, category, file, line, title, evidence, fix, verification, impactOverride) {
  const impacts = {
    tokens: 'O valor foge da fonte única de verdade e pode divergir da spec, do tema e dos demais componentes.',
    execucao: 'O build pode falhar ao abrir via file:// ou ao publicar no GitHub Pages.',
    acessibilidade: 'Parte dos usuários pode não perceber, compreender ou operar a interface.',
    semantica: 'A estrutura deixa de ser compreensível por tecnologias assistivas e por buscadores.',
    links: 'O usuário pode chegar a uma página ou recurso inexistente.',
    responsividade: 'O layout pode quebrar, cortar conteúdo ou exigir rolagem horizontal.',
    codigo: 'Aumenta o risco de regressão e o custo de manutenção.',
    seguranca: 'Abre uma superfície de risco desnecessária em links externos.',
    performance: 'Pode causar layout shift e piorar a experiência em conexões lentas.',
    escopo: 'A auditoria não consegue comparar build e contrato com evidência suficiente.',
    manual: 'Achado identificado na revisão manual de fidelidade à spec.',
  };
  findings.push({ severity, category, file, line: line || null, title, evidence, impact: impactOverride || impacts[category] || 'Risco de qualidade não classificado.', fix, verification });
}
function observe(message) { observations.push(message); }
function readText(file) { return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); }
function lineOf(text, index) { return text.slice(0, index).split('\n').length; }

function parseArgs(argv) {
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

function walk(dir, predicate, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  const ignoredDirs = [
    'node_modules', '.git', '.agents',
    'Staff-UI-Designer=deliveries',
    'Senior-Front-End-Engineer=deliveries',
    'DesignQA&Audit-Reviewer=deliveries'
  ];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignoredDirs.includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, predicate, acc);
    else if (predicate(full)) acc.push(full);
  }
  return acc;
}

/* ── Localizar projeto, entrega e site ─────────────── */
let deliveryDir = typeof args.delivery === 'string' ? path.resolve(args.delivery) : null;

const projectRootGuess = (() => {
  if (deliveryDir) {
    const parent = path.dirname(deliveryDir);
    if (path.basename(parent) === 'Staff-UI-Designer=deliveries') return path.dirname(parent);
  }
  return process.cwd();
})();

if (!deliveryDir) {
  const base = path.join(projectRootGuess, 'Staff-UI-Designer=deliveries');
  const candidates = fs.existsSync(base)
    ? fs.readdirSync(base, { withFileTypes: true })
        .filter((e) => e.isDirectory() && fs.existsSync(path.join(base, e.name, 'delivery.json')))
        .map((e) => path.join(base, e.name))
    : [];
  if (candidates.length === 1) {
    deliveryDir = candidates[0];
    observe(`Entrega detectada automaticamente: ${path.basename(deliveryDir)}.`);
  } else {
    add('critical', 'escopo', 'Staff-UI-Designer=deliveries', null, 'Entrega não determinada',
      candidates.length === 0 ? 'Nenhuma entrega com delivery.json foi encontrada.' : `${candidates.length} entregas encontradas; a escolha é ambígua.`,
      'Informe --delivery com a pasta exata da entrega a auditar.',
      'A auditoria começa com uma única entrega identificada.');
  }
}

const siteRoot = path.resolve(typeof args.site === 'string' ? args.site : projectRootGuess);
const rel = (file) => path.relative(projectRootGuess, file) || file;

if (!fs.existsSync(siteRoot) || !fs.statSync(siteRoot).isDirectory()) {
  add('critical', 'escopo', siteRoot, null, 'Raiz do build não encontrada',
    `O caminho ${siteRoot} não existe.`, 'Informar --site com a raiz do projeto.', 'A raiz existe e contém index.html.');
}

/* ── Manifesto, spec e tokens da entrega ───────────── */
let project = '—';
let version = '—';
let manifest = null;
let deliveryTokens = '';
let specText = '';
let specFiles = [];

if (deliveryDir && fs.existsSync(deliveryDir)) {
  const manifestFile = path.join(deliveryDir, 'delivery.json');
  if (!fs.existsSync(manifestFile)) {
    add('critical', 'escopo', rel(manifestFile), null, 'Manifesto da entrega ausente',
      'delivery.json não existe na pasta informada.', 'Confirmar a pasta da entrega ou recriar o manifesto com o Staff UI Designer.',
      'Manifesto lido com projeto, versão e origem.');
  } else {
    try {
      manifest = JSON.parse(readText(manifestFile));
      project = manifest.project || '—';
      version = manifest.version || '—';
      if (manifest.status === 'draft') observe('A entrega está em status draft; a spec pode mudar e invalidar o build.');
      if (!manifest.figma || manifest.figma.url === undefined) observe('Manifesto sem bloco figma; auditoria seguiu apenas com artefatos locais.');
    } catch (error) {
      add('critical', 'escopo', rel(manifestFile), null, 'Manifesto inválido',
        `JSON inválido: ${error.message}`, 'Corrigir o delivery.json na entrega (fora do escopo desta skill).',
        'Manifesto parseável.');
    }
  }

  const specFile = path.join(deliveryDir, 'spec', 'design-spec.md');
  if (fs.existsSync(specFile)) {
    specText = readText(specFile);
    specFiles.push(specFile);
  } else {
    add('critical', 'escopo', rel(specFile), null, 'Spec de design ausente',
      'spec/design-spec.md não existe.', 'A entrega precisa da spec antes de qualquer auditoria de fidelidade.',
      'Spec presente.');
  }

  const tokensFile = path.join(deliveryDir, 'tokens', 'tokens.css');
  if (fs.existsSync(tokensFile)) deliveryTokens = readText(tokensFile);
  else {
    add('critical', 'tokens', rel(tokensFile), null, 'Tokens da entrega ausentes',
      'tokens/tokens.css não existe.', 'A entrega precisa dos tokens antes da auditoria.',
      'tokens/tokens.css presente.');
  }

  const nodeSlug = typeof args.node === 'string' ? args.node : null;
  const nodesDir = path.join(deliveryDir, 'nodes');
  if (nodeSlug) {
    const nodeSpec = path.join(nodesDir, nodeSlug, 'design-spec.md');
    if (fs.existsSync(nodeSpec)) specFiles.push(nodeSpec);
    else {
      add('critical', 'escopo', rel(nodeSpec), null, 'Spec do nó não encontrada',
        `Não existe nodes/${nodeSlug}/design-spec.md.`, 'Informar o node-slug correto ou auditar a spec raiz.',
        'Spec do nó existe.');
    }
  } else if (fs.existsSync(nodesDir)) {
    const nodeSpecs = walk(nodesDir, (f) => path.basename(f) === 'design-spec.md');
    for (const file of nodeSpecs) if (!specFiles.includes(file)) specFiles.push(file);
    if (nodeSpecs.length > 1) observe(`${nodeSpecs.length} specs de nó encontradas; a auditoria considera todas. Use --node para focar uma.`);
  }
}

const combinedSpec = specFiles.map((f) => readText(f)).join('\n\n');

/* ── Arquivos do build ─────────────────────────────── */
const htmlFiles = fs.existsSync(siteRoot)
  ? fs.readdirSync(siteRoot, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.html'))
      // O painel Kanban é uma ferramenta gerada, não uma página do site.
      .filter((e) => e.name.toLowerCase() !== 'pipeline-board.html')
      .map((e) => path.join(siteRoot, e.name))
  : [];
const cssFiles = walk(path.join(siteRoot, 'styles'), (f) => f.toLowerCase().endsWith('.css'));
const jsFiles = walk(path.join(siteRoot, 'scripts'), (f) => f.toLowerCase().endsWith('.js'));

if (!htmlFiles.some((f) => path.basename(f).toLowerCase() === 'index.html')) {
  add('critical', 'execucao', 'index.html', null, 'index.html ausente na raiz',
    'Não há index.html no build.', 'Criar a página inicial na raiz do projeto.', 'index.html abre via file://.');
}
if (cssFiles.length === 0) {
  add('critical', 'execucao', 'styles/', null, 'Nenhum CSS encontrado',
    'A pasta styles/ não contém arquivos CSS.', 'O build precisa dos estilos na estrutura combinada.', 'styles/ contém arquivos CSS.');
}
if (jsFiles.length === 0) observe('Nenhum JS em scripts/. Pode ser correto se a página não exigir interação.');

/* ── Sincronia de tokens ───────────────────────────── */
const siteTokensFile = path.join(siteRoot, 'styles', 'tokens.css');
if (!fs.existsSync(siteTokensFile)) {
  add('critical', 'tokens', rel(siteTokensFile), null, 'tokens.css do build ausente',
    'styles/tokens.css não existe.', 'Copiar tokens/tokens.css da entrega para styles/tokens.css.',
    'styles/tokens.css existe e é cópia fiel.');
} else if (deliveryTokens && readText(siteTokensFile) !== deliveryTokens) {
  add('critical', 'tokens', rel(siteTokensFile), 1, 'tokens.css fora de sincronia com a entrega',
    'O conteúdo de styles/tokens.css difere de tokens/tokens.css.',
    'Recopiar o arquivo da entrega sem editar valores.', 'Comparação byte a byte (normalizada) retorna igual.');
}

/* ── Tokens definidos, usados e órfãos ─────────────── */
const definedTokens = new Set();
for (const match of deliveryTokens.matchAll(/--([a-z0-9-]+)\s*:/gi)) definedTokens.add(match[1]);
const usedTokens = new Map();
const cssText = cssFiles.map((f) => readText(f)).join('\n');
const htmlText = htmlFiles.map((f) => readText(f)).join('\n');
for (const source of [cssText, htmlText]) {
  for (const match of source.matchAll(/var\(\s*--([a-z0-9-]+)/gi)) {
    if (!usedTokens.has(match[1])) usedTokens.set(match[1], true);
  }
}
const undefinedTokens = [...usedTokens.keys()].filter((t) => !definedTokens.has(t));
if (undefinedTokens.length) {
  add('critical', 'tokens', 'styles/**', null, 'Variáveis usadas sem definição na entrega',
    `Tokens referenciados e inexistentes: ${undefinedTokens.join(', ')}.`,
    'Usar apenas tokens definidos em tokens/tokens.css ou corrigir a referência.',
    'Toda ocorrência de var(--token) resolve para um token definido.');
}
const unusedTokens = [...definedTokens].filter((t) => !usedTokens.has(t));
if (unusedTokens.length) observe(`Tokens definidos e não usados nesta auditoria: ${unusedTokens.length} (${unusedTokens.slice(0, 10).join(', ')}${unusedTokens.length > 10 ? ', …' : ''}). Não é achado por si só.`);

/* ── Análise de CSS ────────────────────────────────── */
const colorProps = /^(?:color|background|background-color|border|border-(?:top|right|bottom|left)|border(?:-[a-z]+)?-color|outline|outline-color|fill|stroke|text-decoration-color|caret-color|accent-color)$/;
const spacingProps = /^(?:margin|padding)(?:-[a-z]+)?$|^(?:gap|row-gap|column-gap)$/;
const namedColors = /\b(?:white|black|red|blue|green|yellow|orange|purple|pink|gray|grey|silver|navy|teal|maroon|olive|lime|aqua|cyan|magenta|fuchsia|brown|gold|beige|ivory|khaki|coral|salmon|tomato|violet|indigo)\b/i;
const allowedStructural = /^(?:0|auto|none|inherit|initial|unset|revert|100%|50%|-?1px)$/i;

function declarations(css) {
  const out = [];
  const re = /(?:^|[;{])\s*([a-z-]+)\s*:\s*([^;}]+)/gi;
  let match;
  while ((match = re.exec(css))) {
    const index = match.index + match[0].indexOf(match[1]);
    out.push({ prop: match[1].toLowerCase(), value: match[2].trim(), index });
  }
  return out;
}

function hasHardcodedLength(value) {
  const stripped = value.replace(/var\([^)]*\)/g, 'VAR').trim();
  if (allowedStructural.test(stripped)) return false;
  if (/^(?:calc|clamp|min|max)\(/.test(stripped) && /var\(/.test(value)) return false;
  return /\b\d*\.?\d+(?:px|rem|em|vh|vw)\b/i.test(stripped);
}

let hasVisibleFocus = false;
let hasReducedMotion = false;
let mediaQueryCount = 0;

for (const file of cssFiles) {
  const relative = rel(file);
  if (path.basename(file) === 'tokens.css') continue;
  const raw = readText(file);
  const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');
  const withoutFontFace = css.replace(/@font-face\s*\{[^}]*\}/gi, '');

  if (/:focus(?:-visible)?\b/.test(withoutFontFace)) {
    const focusBlocks = withoutFontFace.match(/:focus(?:-visible)?[^{]*\{[^}]*\}/g) || [];
    if (focusBlocks.some((block) => /outline\s*:\s*(?!none)/i.test(block) || /box-shadow\s*:/i.test(block))) {
      hasVisibleFocus = true;
    }
  }
  if (/prefers-reduced-motion/.test(withoutFontFace)) hasReducedMotion = true;
  mediaQueryCount += (withoutFontFace.match(/@media\b(?!\s*\(\s*prefers-reduced-motion)/gi) || []).length;

  for (const decl of declarations(withoutFontFace)) {
    const { prop, value, index } = decl;
    const line = lineOf(raw, index);
    const stripped = value.replace(/var\([^)]*\)/g, 'VAR');

    if (colorProps.test(prop)) {
      if (/#[0-9a-f]{3,8}\b/i.test(stripped) ||
          /\b(?:rgb|rgba|hsl|hsla)\(/i.test(stripped) ||
          (namedColors.test(stripped) && !/^(?:transparent|currentcolor)$/i.test(stripped))) {
        add('critical', 'tokens', relative, line, `Cor hardcoded em ${prop}`,
          `${prop}: ${value}`, 'Substituir por var(--token) de cor da entrega.', 'Nenhuma cor literal fora de tokens.css.');
      }
    }

    if (prop.startsWith('--') && /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\(/i.test(stripped)) {
      add('critical', 'tokens', relative, line, 'Novo token com valor visual hardcoded',
        `${prop}: ${value}`, 'Não criar tokens no build; usar os tokens da entrega.', 'Nenhum token novo fora da entrega.');
    }

    if (prop === 'font-family' && !/var\(/.test(value) && !/^(?:inherit|initial|unset)$/i.test(value)) {
      add('critical', 'tokens', relative, line, 'font-family hardcoded', `${prop}: ${value}`,
        'Usar o token de tipografia da entrega.', 'Toda font-family resolve para token.');
    }
    if (prop === 'font-size' && !/var\(/.test(value) && !/^(?:inherit|initial|unset)$/i.test(value)) {
      add('critical', 'tokens', relative, line, 'font-size hardcoded', `${prop}: ${value}`,
        'Usar o token de tamanho tipográfico.', 'Todo font-size resolve para token.');
    }
    if (prop === 'font-weight' && !/var\(/.test(value) && !/^(?:inherit|initial|unset)$/i.test(value)) {
      add('critical', 'tokens', relative, line, 'font-weight hardcoded', `${prop}: ${value}`,
        'Usar o token de peso tipográfico.', 'Todo font-weight resolve para token.');
    }
    if (prop === 'line-height' && !/var\(/.test(value) && !/^(?:inherit|normal|initial|unset)$/i.test(value)) {
      add('critical', 'tokens', relative, line, 'line-height hardcoded', `${prop}: ${value}`,
        'Usar o token de altura de linha.', 'Todo line-height resolve para token.');
    }
    if (prop === 'letter-spacing' && !/var\(/.test(value) && !/^(?:inherit|normal|initial|unset)$/i.test(value)) {
      add('critical', 'tokens', relative, line, 'letter-spacing hardcoded', `${prop}: ${value}`,
        'Usar o token de espaçamento tipográfico.', 'Todo letter-spacing resolve para token.');
    }
    if (spacingProps.test(prop) && hasHardcodedLength(value)) {
      add('critical', 'tokens', relative, line, `Espaçamento hardcoded em ${prop}`, `${prop}: ${value}`,
        'Usar token de espaçamento da entrega.', 'Nenhum espaçamento fixo fora de tokens.css.');
    }
    if (prop === 'border-radius' && hasHardcodedLength(value)) {
      add('critical', 'tokens', relative, line, 'Raio hardcoded', `${prop}: ${value}`,
        'Usar token de raio.', 'Todo border-radius resolve para token.');
    }
    if (prop === 'box-shadow' && !/var\(/.test(value) && !/^(?:none|inherit)$/i.test(value)) {
      add('critical', 'tokens', relative, line, 'Sombra hardcoded', `${prop}: ${value}`,
        'Usar token de sombra/elevação.', 'Toda sombra resolve para token.');
    }
    if ((prop === 'transition' || prop === 'animation') && /\b\d+m?s\b/.test(value) && !/var\(/.test(value)) {
      add('critical', 'tokens', relative, line, 'Duração de movimento hardcoded', `${prop}: ${value}`,
        'Usar token de duração/easing.', 'Toda duração resolve para token.');
    }
  }

  const important = (withoutFontFace.match(/!important/g) || []).length;
  if (important > 3) {
    add('low', 'codigo', relative, 1, 'Uso excessivo de !important',
      `${important} ocorrências de !important.`, 'Reduzir e resolver por especificidade/camada.',
      'Até 3 ocorrências justificadas ou nenhuma.');
  }
  if (/@import\b/.test(withoutFontFace)) {
    add('low', 'codigo', relative, 1, '@import em CSS',
      'Uso de @import encontrado.', 'Preferir <link> explícito no HTML.', 'Sem @import no CSS.');
  }

  for (const match of raw.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
    const value = match[1].trim();
    if (/^(?:data:|https?:|\/\/|#)/i.test(value)) {
      if (/^(?:https?:|\/\/)/i.test(value)) {
        add('critical', 'execucao', relative, lineOf(raw, match.index), 'Recurso externo em CSS',
          value, 'Baixar para assets/ ou remover.', 'Nenhum recurso externo no build.');
      }
      continue;
    }
    const target = path.resolve(path.dirname(file), value);
    if (!fs.existsSync(target)) {
      add('critical', 'links', relative, lineOf(raw, match.index), 'Recurso CSS não existe',
        value, 'Corrigir o caminho ou adicionar o arquivo em assets/.', 'Todo url() local resolve.');
    }
  }
}

if (!hasVisibleFocus) {
  add('critical', 'acessibilidade', 'styles/**', null, 'Foco visível não implementado',
    'Nenhuma regra :focus ou :focus-visible com outline/box-shadow visível foi encontrada.',
    'Adicionar foco visível com tokens de cor e espaçamento.', 'Tab mostra foco em todos os interativos.');
}
if (!hasReducedMotion && /transition|animation/.test(cssText)) {
  add('medium', 'acessibilidade', 'styles/**', null, 'prefers-reduced-motion não tratado',
    'Há transições/animações e nenhuma media query de movimento reduzido.',
    'Desligar ou reduzir animações em prefers-reduced-motion: reduce.', 'Com a preferência ativa, não há movimento essencial.');
}
if (mediaQueryCount === 0) {
  add('medium', 'responsividade', 'styles/**', null, 'Nenhum breakpoint de responsividade',
    'Não há @media no CSS do build.', 'Implementar os breakpoints definidos na spec.',
    'Layout íntegro em desktop e mobile.');
}

/* ── Análise de HTML ───────────────────────────────── */
const allSiteFiles = walk(siteRoot, () => true);
for (const file of allSiteFiles) {
  const base = path.basename(file);
  if (base !== base.toLowerCase() && !base.startsWith('.')) {
    add('medium', 'execucao', rel(file), null, 'Nome de arquivo com maiúsculas',
      `${base} pode quebrar no GitHub Pages, que diferencia maiúsculas.`, 'Renomear para minúsculas e atualizar referências.',
      'Todos os arquivos em minúsculas.');
  }
}

for (const file of htmlFiles) {
  const relative = rel(file);
  const html = readText(file);

  if (!/^<!doctype html>/i.test(html.trim())) {
    add('medium', 'semantica', relative, 1, 'Doctype ausente', 'A página não começa com <!doctype html>.',
      'Adicionar <!doctype html>.', 'Documento em modo padrão.');
  }
  if (!/<html[^>]*\blang=["']pt-BR["']/i.test(html)) {
    add('medium', 'acessibilidade', relative, 1, 'Idioma da página não declarado',
      'lang="pt-BR" ausente.', 'Declarar o idioma no elemento html.', 'Leitor de tela pronuncia em português.');
  }
  if (!/<meta[^>]*name=["']viewport["']/i.test(html)) {
    add('critical', 'responsividade', relative, 1, 'Meta viewport ausente',
      'Sem viewport, o mobile renderiza em escala desktop.', 'Adicionar meta viewport com width=device-width.',
      'Layout respeita a largura do dispositivo.');
  }
  if (!/<title>\s*\S+/i.test(html)) {
    add('medium', 'semantica', relative, 1, 'Title ausente ou vazio', 'Não há <title> com texto.',
      'Adicionar título descritivo.', 'Título legível na aba e no histórico.');
  }

  const h1Matches = [...html.matchAll(/<h1\b/gi)];
  if (h1Matches.length === 0) {
    add('critical', 'semantica', relative, 1, 'Nenhum h1 na página', 'A página não possui heading de nível 1.',
      'Definir um h1 que descreva o conteúdo principal.', 'Exatamente um h1 por página.');
  } else if (h1Matches.length > 1) {
    add('critical', 'semantica', relative, lineOf(html, h1Matches[1].index), 'Múltiplos h1 na página',
      `${h1Matches.length} elementos h1 encontrados.`, 'Manter um h1 e rebaixar os demais para h2/h3.',
      'Exatamente um h1 por página.');
  }

  if (!/<main\b/i.test(html)) {
    add('medium', 'semantica', relative, 1, 'Elemento main ausente', 'Não há landmark main.',
      'Envolver o conteúdo principal em <main>.', 'Landmark main presente.');
  }
  if (!/<a[^>]+href=["']#main["']/i.test(html)) {
    add('medium', 'acessibilidade', relative, 1, 'Skip link ausente', 'Não há link para #main.',
      'Adicionar skip link como primeiro elemento focável.', 'Tab revela o link e move o foco ao conteúdo.');
  }

  const headings = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => ({ level: Number(m[1]), index: m.index }));
  let previous = 0;
  for (const heading of headings) {
    if (previous && heading.level > previous + 1) {
      add('medium', 'semantica', relative, lineOf(html, heading.index), 'Salto na hierarquia de headings',
        `h${previous} seguido de h${heading.level}.`, 'Usar o próximo nível sem pular.',
        'Headings em sequência lógica.');
      break;
    }
    previous = heading.level;
  }

  for (const img of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = img[0];
    if (!/\balt\s*=/i.test(tag)) {
      add('critical', 'acessibilidade', relative, lineOf(html, img.index), 'Imagem sem atributo alt',
        tag.slice(0, 120), 'Adicionar alt descritivo ou alt="" se decorativa.', 'Toda imagem tem alt.');
    }
    if (!/\bwidth\s*=/.test(tag) || !/\bheight\s*=/.test(tag)) {
      add('low', 'performance', relative, lineOf(html, img.index), 'Imagem sem dimensões',
        tag.slice(0, 120), 'Declarar width e height para evitar layout shift.', 'Imagens com dimensões explícitas.');
    }
  }

  if (/\son[a-z]+\s*=/i.test(html)) {
    const match = html.match(/\son[a-z]+\s*=/i);
    add('critical', 'acessibilidade', relative, lineOf(html, match.index), 'Handler inline encontrado',
      match[0].trim(), 'Remover onclick/on* e registrar listener no JS clássico.', 'Nenhum handler inline.');
  }
  if (/<script[^>]*type=["']module["']/i.test(html)) {
    add('critical', 'execucao', relative, 1, 'type="module" quebra file://',
      'Módulos ES são bloqueados por CORS ao abrir o HTML diretamente.', 'Usar script clássico com defer.',
      'JS executa via file://.');
  }
  if (/<a[^>]+href=["']#["']/i.test(html)) {
    const match = html.match(/<a[^>]+href=["']#["']/i);
    add('medium', 'semantica', relative, lineOf(html, match.index), 'Link href="#" usado como ação',
      match[0].slice(0, 100), 'Usar button para ação ou href real para navegação.', 'Nenhum href="#" como ação.');
  }

  const ids = new Set([...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((m) => m[1]));
  for (const match of html.matchAll(/href=["']#([^"']+)["']/gi)) {
    if (!ids.has(match[1])) {
      add('medium', 'links', relative, lineOf(html, match.index), 'Âncora interna sem destino',
        `#${match[1]} não existe nesta página.`, 'Criar o id de destino ou corrigir o href.', 'Toda âncora interna resolve.');
    }
  }

  for (const match of html.matchAll(/(?:href|src)=["']([^"']+)["']/gi)) {
    const value = match[1];
    const line = lineOf(html, match.index);
    if (/^(?:https?:)?\/\//i.test(value)) {
      const isAsset = /<script|<link|<img/i.test(html.slice(Math.max(0, match.index - 60), match.index));
      if (isAsset) {
        add('critical', 'execucao', relative, line, 'Dependência externa no build',
          value, 'Baixar para assets/ ou remover; o build deve ser autônomo.', 'Nenhum recurso externo em src/link.');
      } else {
        observe(`${relative}:${line}: link externo de conteúdo (${value}). Não é dependência do build.`);
      }
      continue;
    }
    if (/^(?:mailto:|tel:|data:|#)/i.test(value)) continue;
    if (/^file:\/\//i.test(value) || /^[A-Za-z]:\\/.test(value)) {
      add('critical', 'execucao', relative, line, 'Caminho absoluto de máquina', value,
        'Trocar por caminho relativo com ./', 'Nenhum caminho de máquina no build.');
      continue;
    }
    if (value.startsWith('/')) {
      add('critical', 'execucao', relative, line, 'Caminho absoluto com barra inicial', value,
        'Trocar por ./...', 'Nenhum caminho inicia com /.');
      continue;
    }
    if (!value.startsWith('./')) {
      add('medium', 'execucao', relative, line, 'Caminho local sem ./', value,
        'Prefixar com ./ para funcionar em subpasta e file://.', 'Todos os caminhos locais usam ./');
    }
    const clean = value.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = path.resolve(path.dirname(file), clean);
    if (!fs.existsSync(target)) {
      add('critical', 'links', relative, line, 'Arquivo referenciado não existe', value,
        'Corrigir o caminho ou criar o arquivo.', 'Todo href/src local resolve.');
    }
  }

  for (const match of html.matchAll(/<input\b[^>]*>/gi)) {
    const tag = match[0];
    if (/type=["'](?:hidden|submit|button|reset|image)["']/i.test(tag)) continue;
    const idMatch = tag.match(/\bid=["']([^"']+)["']/i);
    const hasAria = /\baria-label(?:ledby)?\s*=/i.test(tag);
    const wrapped = /<label[^>]*>[^<]*$/i.test(html.slice(Math.max(0, match.index - 200), match.index));
    const hasLabel = idMatch && new RegExp(`<label[^>]+for=["']${idMatch[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`, 'i').test(html);
    if (!hasAria && !wrapped && !hasLabel) {
      add('medium', 'acessibilidade', relative, lineOf(html, match.index), 'Campo sem label associado',
        tag.slice(0, 120), 'Adicionar label com for ou aria-label.', 'Todo campo tem nome acessível.');
    }
  }

  for (const match of html.matchAll(/<button\b(?![^>]*\btype=)[^>]*>/gi)) {
    add('low', 'semantica', relative, lineOf(html, match.index), 'Button sem type explícito',
      match[0].slice(0, 100), 'Adicionar type="button" ou type="submit".', 'Todo button declara type.');
  }

  for (const match of html.matchAll(/target=["']_blank["'][^>]*>/gi)) {
    if (!/rel=["'][^"']*noopener/i.test(match[0])) {
      add('low', 'seguranca', relative, lineOf(html, match.index), 'target="_blank" sem noopener',
        match[0].slice(0, 100), 'Adicionar rel="noopener noreferrer".', 'Links externos seguros.');
    }
  }
}

/* ── Análise de JS ─────────────────────────────────── */
for (const file of jsFiles) {
  const relative = rel(file);
  const js = readText(file);
  if (/^\s*(?:import|export)\s/m.test(js)) {
    add('critical', 'execucao', relative, 1, 'import/export em script clássico',
      'Módulos ES não funcionam no build sem servidor.', 'Converter para script clássico com defer.',
      'JS executa via file://.');
  }
  if (/\bfetch\s*\(/.test(js)) {
    add('critical', 'execucao', relative, 1, 'fetch() no build estático',
      'fetch de recurso local falha em file://.', 'Embutir dados no HTML/JS ou remover a chamada.',
      'Nenhum fetch local.');
  }
  if (/\.innerHTML\s*=/.test(js)) {
    add('low', 'codigo', relative, 1, 'innerHTML em uso', 'Atribuição a innerHTML encontrada.',
      'Preferir textContent/createElement para conteúdo dinâmico.', 'Sem innerHTML com dado não confiável.');
  }
  if (/document\.write\s*\(/.test(js)) {
    add('medium', 'codigo', relative, 1, 'document.write em uso', 'document.write encontrado.',
      'Construir DOM com métodos nativos.', 'Sem document.write.');
  }
}

/* ── Digest da spec para revisão manual ────────────── */
const sections = [...combinedSpec.matchAll(/^##\s+(?:\d+\.\s*)?(.+)$/gm)].map((m) => m[1].trim());
const componentsBlock = combinedSpec.split(/^##\s+(?:\d+\.\s*)?Componentes e estados/im)[1]?.split(/^##\s+/m)[0] || '';
const components = [...componentsBlock.matchAll(/^###\s+(.+)$/gm)].map((m) => m[1].trim());
const acceptance = [...new Set([...combinedSpec.matchAll(/\bAC-\d{3}\b/g)].map((m) => m[0]))];
const breakpoints = [...new Set([...combinedSpec.matchAll(/\b(320|360|375|414|480|768|1024|1280|1440)\s*px\b/gi)].map((m) => m[1]))];
const nodeSpecs = specFiles.slice(1).map((f) => rel(f));

/* ── Achados manuais da revisão de fidelidade ──────── */
if (typeof args['manual-findings'] === 'string') {
  const manualFile = path.resolve(args['manual-findings']);
  if (!fs.existsSync(manualFile)) {
    add('critical', 'escopo', rel(manualFile), null, 'Arquivo de achados manuais não encontrado',
      `Não existe ${manualFile}.`, 'Informar o caminho correto do JSON de achados manuais.',
      'Achados manuais lidos.');
  } else {
    try {
      const manual = JSON.parse(readText(manualFile));
      if (!Array.isArray(manual)) throw new Error('o JSON deve ser um array');
      for (const item of manual) {
        const severity = ['critical', 'medium', 'low'].includes(item.severity) ? item.severity : 'medium';
        add(
          severity,
          'manual',
          item.file || '—',
          Number.isInteger(item.line) ? item.line : null,
          item.title || 'Achado da revisão manual',
          item.evidence || 'Sem evidência registrada no JSON.',
          item.fix || 'Revisar a spec e corrigir no build.',
          item.verification || 'Reauditar após a correção.',
          item.impact
        );
      }
    } catch (error) {
      add('critical', 'escopo', rel(manualFile), null, 'JSON de achados manuais inválido',
        error.message, 'Corrigir o JSON (array de objetos com severity/title/file/evidence/fix).',
        'JSON válido e achados incorporados.');
    }
  }
}

/* ── Consolidar IDs e veredito ─────────────────────── */
const order = { critical: 0, medium: 1, low: 2 };
findings.sort((a, b) => order[a.severity] - order[b.severity] || String(a.file).localeCompare(String(b.file)) || (a.line || 0) - (b.line || 0));
const counters = { critical: 0, medium: 0, low: 0 };
for (const finding of findings) {
  counters[finding.severity]++;
  finding.id = `${SEVERITIES[finding.severity].prefix}-${String(counters[finding.severity]).padStart(2, '0')}`;
}
const total = findings.length;
const manualConfirmed = Boolean(args['manual-confirmed']);
const verdict = total > 0
  ? 'REPROVADO — AGUARDANDO REVISÃO HUMANA'
  : manualConfirmed
    ? 'APROVADO PARA TESTE LOCAL'
    : 'REVISÃO MANUAL PENDENTE';

/* ── Payload ───────────────────────────────────────── */
const generatedAt = new Date().toISOString();
const payload = {
  generatedAt,
  project, version, delivery: deliveryDir, site: siteRoot,
  node: typeof args.node === 'string' ? args.node : null,
  verdict,
  counts: { ...counters, total },
  manualConfirmed,
  findings,
  observations,
  manualReview: { sections, components, acceptance, breakpoints, nodeSpecs },
  coverage: {
    tokensSynchronized: fs.existsSync(siteTokensFile) && deliveryTokens && readText(siteTokensFile) === deliveryTokens,
    tokensDefined: definedTokens.size,
    tokensUsed: usedTokens.size,
    undefinedTokens,
    htmlFiles: htmlFiles.length,
    cssFiles: cssFiles.length,
    jsFiles: jsFiles.length,
    hasVisibleFocus,
    hasReducedMotion,
    mediaQueries: mediaQueryCount,
    figmaCalled: false,
  },
};

/* ── Markdown ──────────────────────────────────────── */
const code = (value) => '`' + String(value).replace(/`/g, '\\`') + '`';
const lines = [];
lines.push(`# Auditoria de Build — ${project}`);
lines.push('');
lines.push(`**Data:** ${generatedAt.slice(0, 10)}  `);
lines.push(`**Entrega:** ${code(deliveryDir || '—')}  `);
lines.push(`**Versão da entrega:** ${version}  `);
lines.push(`**Build auditado:** ${code(siteRoot)}  `);
lines.push(`**Modo:** somente leitura sobre código · **Figma:** não chamado  `);
lines.push('');
lines.push(`**Veredito: ${verdict}**`);
lines.push('');
lines.push('> Este é o resultado mecânico. A revisão manual de fidelidade à spec é obrigatória antes do parecer final.');
lines.push('');
lines.push('## Resumo');
lines.push('');
lines.push('| Severidade | Quantidade |');
lines.push('|---|---|');
lines.push(`| Crítico | ${counters.critical} |`);
lines.push(`| Médio | ${counters.medium} |`);
lines.push(`| Baixo | ${counters.low} |`);
lines.push(`| **Total** | **${total}** |`);
lines.push('');
lines.push(total === 0
  ? (manualConfirmed
      ? 'Nenhum achado mecânico ou manual. O build está liberado para teste local.'
      : 'Nenhum achado mecânico. A revisão manual de fidelidade ainda deve ser confirmada.')
  : `${total} achado(s) impedem a liberação até revisão humana.`);
lines.push('');

if (total) {
  lines.push('## Achados');
  lines.push('');
  for (const severity of ['critical', 'medium', 'low']) {
    const group = findings.filter((f) => f.severity === severity);
    if (!group.length) continue;
    lines.push(`### ${SEVERITIES[severity].label}`);
    lines.push('');
    let number = 0;
    for (const finding of group) {
      number++;
      lines.push(`${number}. **[${finding.id}] ${finding.title}**`);
      lines.push(`   - **Arquivo:** ${code(finding.file + (finding.line ? `:${finding.line}` : ''))}`);
      lines.push(`   - **Evidência:** ${finding.evidence}`);
      lines.push(`   - **Impacto:** ${finding.impact}`);
      lines.push(`   - **Correção sugerida:** ${finding.fix}`);
      lines.push(`   - **Verificação após correção:** ${finding.verification}`);
      lines.push('');
    }
  }
}

if (observations.length) {
  lines.push('## Observações (não são achados)');
  lines.push('');
  for (const message of observations) lines.push(`- ${message}`);
  lines.push('');
}

lines.push('## Revisão manual de fidelidade à spec');
lines.push('');
lines.push('| Dimensão | Status | Evidência |');
lines.push('|---|---|---|');
const manualStatus = manualConfirmed ? 'OK' : (total > 0 ? 'Revisar' : 'Pendente');
const manualEvidence = manualConfirmed
  ? 'Checklist concluída sem achados adicionais.'
  : (total > 0 ? 'Ver achados e revisar a dimensão correspondente.' : 'Executar a checklist antes do parecer final.');
for (const dimension of ['Tokens e valores visuais', 'Componentes e variantes', 'Estados', 'Seções e conteúdo', 'Responsividade desktop/mobile', 'Critérios de aceite']) {
  lines.push(`| ${dimension} | ${manualStatus} | ${manualEvidence} |`);
}
lines.push('');
if (sections.length) lines.push(`- **Seções na spec:** ${sections.map(code).join(', ')}`);
if (components.length) lines.push(`- **Componentes na spec:** ${components.map(code).join(', ')}`);
if (breakpoints.length) lines.push(`- **Breakpoints citados:** ${breakpoints.join(', ')} px`);
if (acceptance.length) lines.push(`- **Critérios de aceite:** ${acceptance.join(', ')}`);
if (nodeSpecs.length) lines.push(`- **Specs de nó consideradas:** ${nodeSpecs.map(code).join(', ')}`);
lines.push('');

lines.push('## Cobertura executada');
lines.push('');
lines.push('| Verificação | Resultado |');
lines.push('|---|---|');
lines.push(`| Tokens sincronizados | ${fs.existsSync(siteTokensFile) && deliveryTokens && readText(siteTokensFile) === deliveryTokens ? 'ok' : 'falha'} |`);
lines.push(`| Tokens definidos / usados | ${definedTokens.size} / ${usedTokens.size} |`);
lines.push(`| Variáveis não definidas | ${undefinedTokens.length ? undefinedTokens.length : 'nenhuma'} |`);
lines.push(`| Arquivos HTML / CSS / JS | ${htmlFiles.length} / ${cssFiles.length} / ${jsFiles.length} |`);
lines.push(`| Foco visível | ${hasVisibleFocus ? 'ok' : 'falha'} |`);
lines.push(`| prefers-reduced-motion | ${hasReducedMotion ? 'ok' : 'ausente'} |`);
lines.push(`| Media queries | ${mediaQueryCount} |`);
lines.push(`| Chamadas ao Figma | 0 |`);
lines.push('');

if (total === 0 && manualConfirmed) {
  lines.push('## Liberação para teste local');
  lines.push('');
  lines.push('**Veredito: APROVADO PARA TESTE LOCAL**');
  lines.push('');
  lines.push('1. Abra `index.html` com duplo clique e navegue pelas páginas.');
  lines.push('2. Teste em 320, 768, 1024 e 1440 px, teclado, zoom de 200% e `prefers-reduced-motion`.');
  lines.push('3. Confirme visualmente antes de commitar.');
  lines.push('');
  lines.push('**Mensagem de commit sugerida** (execute manualmente):');
  lines.push('');
  lines.push('```text');
  lines.push(`test: valida ${project} contra spec e tokens`);
  lines.push('');
  lines.push(`- build abre via file:// e caminhos relativos conferem`);
  lines.push(`- tokens sincronizados com a entrega ${manifest?.figma?.fileKey || version}`);
  lines.push('- semântica, foco e links internos verificados');
  lines.push('```');
  lines.push('');
  lines.push('Não execute o commit. A publicação também é decisão humana.');
} else if (total === 0) {
  lines.push('## Revisão manual pendente');
  lines.push('');
  lines.push('Nenhum achado mecânico foi encontrado, mas a revisão manual de fidelidade à spec ainda não foi confirmada. Nenhum veredito final foi emitido.');
  lines.push('');
  lines.push('Conclua a checklist, registre achados manuais se houver e execute novamente com `--manual-confirmed` (ou `--manual-findings`).');
} else {
  lines.push('## Gate Human-in-the-Loop');
  lines.push('');
  lines.push(`Encontrei **${total} achados** (${counters.critical} críticos, ${counters.medium} médios, ${counters.low} baixos). Nenhum arquivo de código foi alterado.`);
  lines.push('');
  lines.push('Revise os itens numerados acima e responda:');
  lines.push('1. Quais ajustes devem seguir para correção?');
  lines.push('2. Algum item deve ser aceito como risco consciente? Se sim, qual e por quê?');
  lines.push('');
  lines.push('A skill `Senior-Front-End-Engineer` **não foi acionada** e só deve ser após sua aprovação explícita. Depois da correção, esta auditoria precisa ser executada novamente.');
}

const markdown = lines.join('\n');

/* ── Histórico de auditorias ───────────────────────── */
const historyRoot = path.resolve(
  typeof args.out === 'string'
    ? args.out
    : path.join(projectRootGuess, 'DesignQA&Audit-Reviewer=deliveries')
);

function saveAudit(payload, body) {
  if (!deliveryDir) return null;
  const folder = path.basename(deliveryDir);
  const baseDir = path.join(historyRoot, folder);
  const auditsDir = path.join(baseDir, 'audits');
  fs.mkdirSync(auditsDir, { recursive: true });

  const now = new Date();
  const stamp = now.toISOString().replace(/[:.]/g, '-');
  const status = total === 0 ? 'aprovado' : 'reprovado';
  const base = `${stamp}--${status}`;
  const mdPath = path.join(auditsDir, `${base}.md`);
  const jsonPath = path.join(auditsDir, `${base}.json`);
  const latestMd = path.join(baseDir, 'latest.md');
  const latestJson = path.join(baseDir, 'latest.json');
  const manifestPath = path.join(baseDir, 'manifest.json');

  const archive = {
    folder,
    markdown: `audits/${base}.md`,
    json: `audits/${base}.json`,
    latestMarkdown: 'latest.md',
    latestJson: 'latest.json',
    manifest: 'manifest.json',
  };
  payload.archive = archive;

  const footer = `\n\n---\n\n**Relatório arquivado em:** \`${path.relative(historyRoot, mdPath).split(path.sep).join('/')}\`\n`;
  const content = `${body}${footer}`;

  fs.writeFileSync(mdPath, content, 'utf8');
  fs.writeFileSync(jsonPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  fs.writeFileSync(latestMd, content, 'utf8');
  fs.writeFileSync(latestJson, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  let previous = {};
  if (fs.existsSync(manifestPath)) {
    try { previous = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch { previous = {}; }
  }
  const audits = Array.isArray(previous.audits) ? previous.audits : [];
  audits.unshift({
    id: base,
    createdAt: now.toISOString(),
    verdict,
    manualConfirmed,
    counts: { ...payload.counts },
    markdown: `audits/${base}.md`,
    json: `audits/${base}.json`,
  });
  const nextManifest = {
    schemaVersion: 1,
    project,
    version,
    delivery: deliveryDir,
    fileKey: manifest?.figma?.fileKey || null,
    createdAt: previous.createdAt || now.toISOString(),
    updatedAt: now.toISOString(),
    audits,
  };
  fs.writeFileSync(manifestPath, JSON.stringify(nextManifest, null, 2) + '\n', 'utf8');

  return {
    ...archive,
    markdownContent: content,
    mdPath,
    jsonPath,
    manifestPath,
  };
}

const shouldArchive = !args['no-save'] && (manualConfirmed || total > 0);
const archived = shouldArchive ? saveAudit(payload, markdown) : null;

/* ── Saída ─────────────────────────────────────────── */
if (args.json) {
  console.log(JSON.stringify(payload, null, 2));
} else {
  console.log(archived ? archived.markdownContent : markdown);
  if (archived) {
    console.log(`\nRelatório arquivado em: ${archived.mdPath}`);
  } else if (args['no-save']) {
    console.log('\n[modo --no-save] Relatório não arquivado.');
  } else if (total === 0 && !manualConfirmed) {
    console.log('\n[pendente] Revisão manual não confirmada; nada foi arquivado como aprovação. Reexecute com --manual-confirmed após a checklist.');
  }
}
process.exit(total === 0 && manualConfirmed ? 0 : 1);
