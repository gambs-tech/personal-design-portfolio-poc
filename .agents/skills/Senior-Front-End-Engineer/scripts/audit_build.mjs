#!/usr/bin/env node
/**
 * Auditoria do build do Senior Front-End Engineer.
 *
 * Uso:
 *   node scripts/audit_build.mjs --delivery "<pasta-da-entrega>"
 *   node scripts/audit_build.mjs --delivery "<pasta>" --site "<raiz-do-site>"
 *
 * Verifica: tokens sincronizados, variáveis órfãs, valores hardcoded,
 * caminhos relativos, arquivos referenciados, semântica básica e JS clássico.
 * Zero dependências. Exit 1 em falha.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = parseArgs(process.argv.slice(2));
if (args.help || args.h) {
  console.log(`Uso:
  node scripts/audit_build.mjs --delivery "<pasta-da-entrega>" [--site "<raiz>"]

Opções:
  --delivery <pasta>  Entrega em Staff-UI-Designer=deliveries/<...>
  --site <raiz>       Raiz do site (padrão: raiz do projeto inferida)
  --help              Esta ajuda`);
  process.exit(0);
}

let failures = 0;
let warnings = 0;
let infos = 0;
const ok = (m) => console.log(`[ok]    ${m}`);
const info = (m) => { infos++; console.log(`[info]  ${m}`); };
const warn = (m) => { warnings++; console.log(`[aviso] ${m}`); };
const fail = (m) => { failures++; console.log(`[falha] ${m}`); };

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

function readText(file) {
  return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
}

function walk(dir, predicate, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.agents') continue;
    if (entry.name === 'Staff-UI-Designer=deliveries') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, predicate, acc);
    else if (predicate(full)) acc.push(full);
  }
  return acc;
}

/* ── Entrega ───────────────────────────────────────── */
const projectRootGuess = (() => {
  if (typeof args.delivery === 'string') {
    const resolved = path.resolve(args.delivery);
    const parent = path.dirname(resolved);
    if (path.basename(parent) === 'Staff-UI-Designer=deliveries') {
      return path.dirname(parent);
    }
  }
  return process.cwd();
})();

let deliveryDir = typeof args.delivery === 'string' ? path.resolve(args.delivery) : null;

if (!deliveryDir) {
  const base = path.join(projectRootGuess, 'Staff-UI-Designer=deliveries');
  const candidates = fs.existsSync(base)
    ? fs.readdirSync(base, { withFileTypes: true })
        .filter((e) => e.isDirectory() && fs.existsSync(path.join(base, e.name, 'delivery.json')))
        .map((e) => path.join(base, e.name))
    : [];
  if (candidates.length === 1) {
    deliveryDir = candidates[0];
    info(`entrega detectada automaticamente: ${path.basename(deliveryDir)}`);
  } else if (candidates.length === 0) {
    fail('nenhuma entrega encontrada; informe --delivery');
  } else {
    fail(`múltiplas entregas encontradas (${candidates.length}); informe --delivery. Opções: ${candidates.map((c) => path.basename(c)).join(', ')}`);
  }
}

if (!deliveryDir || !fs.existsSync(deliveryDir)) {
  console.log('');
  console.log(`RESULTADO: FALHOU (${failures} falha(s))`);
  process.exit(1);
}

const manifestPath = path.join(deliveryDir, 'delivery.json');
if (!fs.existsSync(manifestPath)) fail('delivery.json ausente na entrega');
else {
  try {
    const manifest = JSON.parse(readText(manifestPath));
    if (!manifest.project) warn('delivery.json sem project');
    if (manifest.status === 'draft') warn('entrega em status draft; mudanças na spec podem invalidar o build');
    ok(`entrega: ${manifest.project || path.basename(deliveryDir)} (${manifest.version || 'sem versão'})`);
  } catch (error) {
    fail(`delivery.json inválido: ${error.message}`);
  }
}

const deliveryTokensFile = path.join(deliveryDir, 'tokens', 'tokens.css');
if (!fs.existsSync(deliveryTokensFile)) fail('tokens/tokens.css ausente na entrega');
const deliveryTokens = fs.existsSync(deliveryTokensFile) ? readText(deliveryTokensFile) : '';

const deliverySpec = path.join(deliveryDir, 'spec', 'design-spec.md');
if (!fs.existsSync(deliverySpec)) fail('spec/design-spec.md ausente na entrega');
else ok('spec de design presente');

/* ── Site ──────────────────────────────────────────── */
const siteRoot = path.resolve(typeof args.site === 'string' ? args.site : projectRootGuess);
if (!fs.existsSync(siteRoot)) {
  console.log(`[falha] raiz do site não encontrada: ${siteRoot}`);
  process.exit(1);
}

const htmlFiles = fs.readdirSync(siteRoot, { withFileTypes: true })
  .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.html'))
  // O painel Kanban é uma ferramenta gerada, não uma página do site.
  .filter((e) => e.name.toLowerCase() !== 'pipeline-board.html')
  .map((e) => path.join(siteRoot, e.name));

if (!htmlFiles.some((f) => path.basename(f).toLowerCase() === 'index.html')) {
  fail('index.html ausente na raiz do site');
} else {
  ok('index.html presente na raiz');
}

const cssTokensSite = path.join(siteRoot, 'styles', 'tokens.css');
if (!fs.existsSync(cssTokensSite)) {
  fail('styles/tokens.css ausente');
} else if (deliveryTokens && readText(cssTokensSite) !== deliveryTokens) {
  fail('styles/tokens.css difere da entrega; recopie tokens/tokens.css sem editar');
} else {
  ok('styles/tokens.css sincronizado com a entrega');
}

const cssFiles = walk(path.join(siteRoot, 'styles'), (f) => f.toLowerCase().endsWith('.css'));
const jsFiles = walk(path.join(siteRoot, 'scripts'), (f) => f.toLowerCase().endsWith('.js'));
if (cssFiles.length === 0) fail('nenhum CSS em styles/');
else ok(`arquivos CSS: ${cssFiles.length}`);
if (jsFiles.length === 0) warn('nenhum JS em scripts/ (ok se a página não exigir interação)');

/* ── Tokens definidos e usados ─────────────────────── */
const definedTokens = new Set();
for (const match of deliveryTokens.matchAll(/--([a-z0-9-]+)\s*:/gi)) definedTokens.add(match[1]);
if (definedTokens.size === 0) fail('nenhum token encontrado em tokens.css');
else ok(`tokens definidos na entrega: ${definedTokens.size}`);

const usedTokens = new Set();
const allCssText = cssFiles.map((f) => readText(f)).join('\n');
const htmlText = htmlFiles.map((f) => readText(f)).join('\n');
for (const source of [allCssText, htmlText]) {
  for (const match of source.matchAll(/var\(\s*--([a-z0-9-]+)/gi)) usedTokens.add(match[1]);
}

const orphans = [...usedTokens].filter((t) => !definedTokens.has(t));
if (orphans.length) fail(`variáveis usadas mas não definidas em tokens.css: ${orphans.join(', ')}`);
else if (usedTokens.size) ok(`variáveis consumidas com definição válida: ${usedTokens.size}`);

const unused = [...definedTokens].filter((t) => !usedTokens.has(t));
if (unused.length) {
  info(`tokens definidos e não usados nesta página: ${unused.length}${unused.length ? ` (ex.: ${unused.slice(0, 8).join(', ')})` : ''}`);
}

/* ── Auditoria de CSS ──────────────────────────────── */
const colorProps = /^(?:color|background|background-color|border|border-(?:top|right|bottom|left)|border(?:-[a-z]+)?-color|outline|outline-color|fill|stroke|text-decoration-color|caret-color|accent-color)$/;
const spacingProps = /^(?:margin|padding)(?:-[a-z]+)?$|^(?:gap|row-gap|column-gap)$/;
const namedColors = /\b(?:white|black|red|blue|green|yellow|orange|purple|pink|gray|grey|silver|navy|teal|maroon|olive|lime|aqua|cyan|magenta|fuchsia|brown|gold|beige|ivory|khaki|coral|salmon|tomato|violet|indigo)\b/i;
const allowedStructural = /^(?:0|auto|none|inherit|initial|unset|revert|100%|50%|-?1px)$/i;

function declarations(css) {
  const out = [];
  const re = /(?:^|[;{])\s*([a-z-]+)\s*:\s*([^;}]+)/gi;
  for (const match of css.matchAll(re)) out.push({ prop: match[1].toLowerCase(), value: match[2].trim() });
  return out;
}

function hasHardcodedLength(value) {
  const stripped = value.replace(/var\([^)]*\)/g, 'VAR').trim();
  if (allowedStructural.test(stripped)) return false;
  if (/^(?:calc|clamp|min|max)\(/.test(stripped) && /var\(/.test(value)) return false;
  return /\b\d*\.?\d+(?:px|rem|em|vh|vw)\b/i.test(stripped);
}

for (const file of cssFiles) {
  const relative = path.relative(siteRoot, file);
  if (path.basename(file) === 'tokens.css') continue;
  let css = readText(file).replace(/\/\*[\s\S]*?\*\//g, '');
  const fontFace = /@font-face\s*\{[^}]*\}/gi;
  const cssWithoutFontFace = css.replace(fontFace, '');

  for (const decl of declarations(cssWithoutFontFace)) {
    const { prop, value } = decl;
    const stripped = value.replace(/var\([^)]*\)/g, 'VAR');

    if (colorProps.test(prop)) {
      if (/#[0-9a-f]{3,8}\b/i.test(stripped) ||
          /\b(?:rgb|rgba|hsl|hsla)\(/i.test(stripped) ||
          (namedColors.test(stripped) && !/^(?:transparent|currentcolor)$/i.test(stripped))) {
        fail(`${relative}: cor hardcoded em "${prop}: ${value}"`);
      }
    }

    if (prop.startsWith('--') && /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\(/i.test(stripped)) {
      fail(`${relative}: novo token com valor de cor hardcoded "${prop}: ${value}"`);
    }

    if (prop === 'font-family' && !/var\(/.test(value) && !/^(?:inherit|initial|unset)$/i.test(value)) {
      fail(`${relative}: font-family hardcoded em "${value}"`);
    }
    if (prop === 'font-size' && !/var\(/.test(value) && !/^(?:inherit|initial|unset)$/i.test(value)) {
      fail(`${relative}: font-size hardcoded em "${value}"`);
    }
    if (prop === 'font-weight' && !/var\(/.test(value) && !/^(?:inherit|initial|unset)$/i.test(value)) {
      fail(`${relative}: font-weight fora de token em "${value}"`);
    }
    if (prop === 'line-height' && !/var\(/.test(value) && !/^(?:inherit|normal|initial|unset)$/i.test(value)) {
      fail(`${relative}: line-height fora de token em "${value}"`);
    }
    if (prop === 'letter-spacing' && !/var\(/.test(value) && !/^(?:inherit|normal|initial|unset)$/i.test(value)) {
      fail(`${relative}: letter-spacing fora de token em "${value}"`);
    }

    if (spacingProps.test(prop) && hasHardcodedLength(value)) {
      fail(`${relative}: espaçamento hardcoded em "${prop}: ${value}"`);
    }
    if (prop === 'border-radius' && hasHardcodedLength(value)) {
      fail(`${relative}: border-radius hardcoded em "${value}"`);
    }
    if (prop === 'box-shadow' && !/var\(/.test(value) && !/^(?:none|inherit)$/i.test(value)) {
      fail(`${relative}: box-shadow hardcoded em "${value}"`);
    }
    if ((prop === 'transition' || prop === 'animation') &&
        /\b\d+m?s\b/.test(value) && !/var\(/.test(value)) {
      fail(`${relative}: duração hardcoded em "${prop}: ${value}"`);
    }
  }

  const important = (cssWithoutFontFace.match(/!important/g) || []).length;
  if (important > 3) warn(`${relative}: ${important} usos de !important`);
}

/* ── Auditoria de HTML ─────────────────────────────── */
for (const file of htmlFiles) {
  const relative = path.relative(siteRoot, file);
  const html = readText(file);

  if (!/^<!doctype html>/i.test(html.trim())) fail(`${relative}: doctype ausente`);
  if (!/<html[^>]*\blang=["']pt-BR["']/i.test(html)) fail(`${relative}: lang="pt-BR" não encontrado`);
  if (!/<meta[^>]*name=["']viewport["']/i.test(html)) fail(`${relative}: meta viewport ausente`);
  if (!/<title>\s*\S+/i.test(html)) fail(`${relative}: title vazio ou ausente`);

  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count === 0) fail(`${relative}: nenhum h1`);
  else if (h1Count > 1) fail(`${relative}: ${h1Count} h1 encontrados (deve haver um)`);

  if (!/<main\b/i.test(html)) fail(`${relative}: elemento main ausente`);
  if (!/<a[^>]+href=["']#main["']/i.test(html)) fail(`${relative}: skip link para #main não encontrado`);

  for (const img of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt\s*=/i.test(img[0])) fail(`${relative}: img sem alt`);
  }

  if (/\son[a-z]+\s*=/i.test(html)) fail(`${relative}: handler inline (onclick etc.) encontrado`);
  if (/<script[^>]*type=["']module["']/i.test(html)) fail(`${relative}: type="module" quebra file://; use script clássico`);
  if (/<a[^>]+href=["']#["']/i.test(html)) fail(`${relative}: link href="#" encontrado`);

  for (const match of html.matchAll(/(?:href|src)=["']([^"']+)["']/gi)) {
    const value = match[1];
    if (/^(?:https?:)?\/\//i.test(value)) {
      if (/\bsrc=/i.test(match[0])) fail(`${relative}: dependência externa em ${match[0]}`);
      else warn(`${relative}: link externo ${value}`);
      continue;
    }
    if (/^(?:mailto:|tel:|data:|#)/i.test(value)) continue;
    if (value.startsWith('/')) {
      fail(`${relative}: caminho absoluto "${value}" (quebre no GitHub Pages)`);
      continue;
    }
    if (!value.startsWith('./')) warn(`${relative}: caminho sem "./" — ${value}`);
    const clean = value.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = path.resolve(path.dirname(file), clean);
    if (!fs.existsSync(target)) fail(`${relative}: arquivo referenciado não existe: ${value}`);
  }

  for (const match of html.matchAll(/target=["']_blank["'][^>]*>/gi)) {
    if (!/rel=["'][^"']*noopener/i.test(match[0])) warn(`${relative}: target="_blank" sem rel="noopener"`);
  }
}

/* ── Referências em CSS e JS ───────────────────────── */
for (const file of [...cssFiles, ...jsFiles]) {
  const relative = path.relative(siteRoot, file);
  const text = readText(file);
  for (const match of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
    const value = match[1].trim();
    if (/^(?:data:|https?:|\/\/|#)/i.test(value)) {
      if (/^https?:|^\/\//i.test(value)) warn(`${relative}: recurso externo em url(${value})`);
      continue;
    }
    const target = path.resolve(path.dirname(file), value);
    if (!fs.existsSync(target)) fail(`${relative}: recurso não existe: ${value}`);
  }
}

for (const file of jsFiles) {
  const relative = path.relative(siteRoot, file);
  const js = readText(file);
  if (/^\s*(?:import|export)\s/m.test(js)) fail(`${relative}: import/export em script clássico`);
  if (/\bfetch\s*\(/.test(js)) warn(`${relative}: fetch() pode falhar em file://`);
  if (/\.innerHTML\s*=/.test(js)) warn(`${relative}: innerHTML encontrado; prefira textContent/createElement`);
}

/* ── Resumo ────────────────────────────────────────── */
console.log('');
console.log(`Site: ${siteRoot}`);
console.log(`Entrega: ${deliveryDir}`);
if (failures) {
  console.log(`RESULTADO: FALHOU (${failures} falha(s), ${warnings} aviso(s), ${infos} info)`);
  process.exit(1);
}
console.log(`RESULTADO: PASSOU (${warnings} aviso(s), ${infos} info)`);
console.log('');
console.log('Próximo passo: conclua os gates manuais e acione a skill DesignQA&Audit-Reviewer antes do teste final.');
