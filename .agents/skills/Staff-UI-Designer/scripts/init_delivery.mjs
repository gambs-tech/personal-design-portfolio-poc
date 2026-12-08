#!/usr/bin/env node
/**
 * Cria a estrutura de uma entrega do Staff UI Designer.
 *
 * Uso:
 *   node scripts/init_delivery.mjs --figma "<url>" --title "Checkout"
 *   node scripts/init_delivery.mjs --project "meu-produto" --title "Landing"
 *   node scripts/init_delivery.mjs --figma "<url>" --root "<pasta>" --node "1:23"
 *
 * Nunca sobrescreve arquivos existentes. Zero dependências.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, '..');
const DEFAULT_ROOT = 'Staff-UI-Designer=deliveries';

function fail(message) {
  console.error(`[erro] ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) args[key] = true;
    else { args[key] = next; i++; }
  }
  return args;
}

function slugify(value, max = 40) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .replace(/-+$/g, '');
}

function parseFigma(url) {
  if (!url || url === true) return null;
  let parsed;
  try { parsed = new URL(url); } catch { fail(`URL do Figma inválida: ${url}`); }
  const parts = parsed.pathname.split('/').filter(Boolean);
  // /design/<fileKey>/...  |  /file/<fileKey>/...  |  /board/<fileKey>/...  |  /make/<key>/...
  const keyIndex = parts.findIndex((p) => ['design', 'file', 'board', 'make', 'slides', 'spec'].includes(p));
  const fileKey = keyIndex >= 0 ? parts[keyIndex + 1] : parts[0];
  if (!fileKey) fail('Não foi possível extrair o fileKey da URL do Figma.');
  const rawNode = parsed.searchParams.get('node-id');
  const nodeId = rawNode ? rawNode.replace(/-/g, ':') : null;
  return { url, fileKey, nodeId, fileName: parts[parts.length - 1] || '' };
}

function writeIfMissing(file, content) {
  if (fs.existsSync(file)) {
    console.log(`[skip] já existe: ${path.relative(process.cwd(), file)}`);
    return false;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
  console.log(`[ok]   criado: ${path.relative(process.cwd(), file)}`);
  return true;
}

function templateSpec({ project, figma, nodeId }) {
  const source = figma ? `${figma.url}` : 'nenhuma';
  return `# ${project} — Especificação de UI

**Versão:** 0.1.0  
**Status:** draft  
**Última atualização:** ${new Date().toISOString().slice(0, 10)}  
**Origem Figma:** ${source}  
**Nó:** ${nodeId || '—'}  
**Responsável:** Staff UI Designer

> Rascunho gerado automaticamente. Preencha as 16 seções obrigatórias descritas em SKILL.md e remova esta nota.

## 1. Contexto e objetivos

- **Problema:**
- **Objetivo de negócio:**
- **Objetivos de experiência:**
- **Restrições:**

## 2. Público, jobs e cenários

| Persona | Contexto de uso | Job principal | Frequência | Dispositivo |
|---|---|---|---|---|
|  |  |  |  |  |

## 3. Escopo e não-escopo

**Entra**

-

**Não entra**

-

## 4. Arquitetura de informação e fluxos

\`\`\`text
[Entrada] → [Tela A] → [Confirmação]
\`\`\`

## 5. Layout, grid e responsividade

| Faixa | Largura | Colunas | Gutter | Margem | Container máx. |
|---|---|---|---|---|---|
| Compacta | 320–767 px | 4 | 16 px | 16 px | livre |
| Média | 768–1023 px | 8 | 24 px | 24 px | 960 px |
| Ampla | 1024–1439 px | 12 | 24 px | 32 px | 1120 px |
| Extra | ≥1440 px | 12 | 32 px | 48 px | 1280 px |

## 6. Tipografia e hierarquia

| Token | Tamanho / linha | Peso | Uso |
|---|---|---|---|
| \`text-h1\` |  |  |  |
| \`text-body\` |  |  |  |

## 7. Cor, superfícies e elevação

| Token | Uso | Contraste mínimo |
|---|---|---|
| \`bg-canvas\` |  |  |
| \`text-primary\` |  | 4.5:1 |

## 8. Componentes e estados

### [Componente]

- **Anatomia:**
- **Variantes:**
- **Estados:** default, hover, focus-visible, active, disabled, loading, erro, vazio (remova os não aplicáveis)
- **Conteúdo extremo:**
- **Responsivo:**
- **Semântica:**
- **Teclado:**
- **Tokens:**

## 9. Conteúdo e microcopy

| Contexto | Texto | Observação |
|---|---|---|
| CTA primário |  |  |
| Erro de validação |  |  |

## 10. Acessibilidade

- **Nível alvo:** WCAG 2.2 AA
- **Contraste:**
- **Teclado:**
- **Leitor de tela:**
- **Reflow/zoom:**
- **Movimento:**

## 11. Movimento e interação

| Interação | Duração | Easing | Propriedade | Reduced motion |
|---|---|---|---|---|
|  |  |  |  |  |

## 12. Estados de sistema

| Estado | Quando ocorre | UI | Ação do usuário | Acessibilidade |
|---|---|---|---|---|
| Loading |  |  | — |  |
| Vazio |  |  |  |  |
| Erro |  |  |  |  |

## 13. Mapeamento HTML/CSS

\`\`\`html
<!-- [Componente] -->
\`\`\`

\`\`\`css
/* consume tokens via var(--...) */
\`\`\`

## 14. Critérios de aceite (QA)

| ID | Requisito | Verificação | Prioridade |
|---|---|---|---|
| AC-001 |  |  | Must |

## 15. Decisões, suposições e riscos

**Decisões**

| # | Decisão | Alternativas descartadas | Motivo |
|---|---|---|---|
| D-01 |  |  |  |

**Suposições**

-

**Questões abertas**

-

## 16. Anexos e referências

- Figma: ${figma ? figma.url : '—'}
- Tokens: \`tokens/tokens.json\`, \`tokens/tokens.css\`
`;
}

function templateTokens({ project, figma, nodeId }) {
  return JSON.stringify({
    meta: {
      name: project,
      version: '0.1.0',
      source: {
        figmaFileKey: figma?.fileKey || null,
        nodeIds: nodeId ? [nodeId] : [],
      },
    },
    primitive: {
      color: {
        'gray-50': '#fafafa',
        'gray-100': '#f3f4f6',
        'gray-500': '#6b7280',
        'gray-900': '#111827',
        'gray-950': '#030712',
        white: '#ffffff',
        'blue-600': '#2563eb',
        'blue-700': '#1d4ed8',
        'red-600': '#dc2626',
        'green-600': '#16a34a',
      },
      space: {
        1: '0.25rem',
        2: '0.5rem',
        3: '0.75rem',
        4: '1rem',
        6: '1.5rem',
        8: '2rem',
        12: '3rem',
        16: '4rem',
      },
      font: {
        sans: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      },
      size: {
        100: '0.75rem',
        200: '0.875rem',
        300: '1rem',
        500: '1.25rem',
        700: '1.75rem',
        800: '2rem',
        900: '2.5rem',
      },
      weight: { regular: 400, medium: 500, semibold: 600, bold: 700 },
      leading: { tight: 1.2, normal: 1.5, relaxed: 1.7 },
      radius: { none: '0px', sm: '0.25rem', md: '0.5rem', lg: '0.75rem', full: '9999px' },
      shadow: {
        sm: '0 1px 2px rgb(0 0 0 / 0.06)',
        md: '0 4px 12px rgb(0 0 0 / 0.10)',
        lg: '0 12px 32px rgb(0 0 0 / 0.16)',
      },
      duration: { fast: '120ms', base: '180ms', slow: '280ms' },
      easing: { standard: 'cubic-bezier(0.2, 0, 0, 1)', exit: 'ease-in' },
    },
    semantic: {
      color: {
        'bg-canvas': '{primitive.color.gray-50}',
        'bg-surface': '{primitive.color.white}',
        'bg-subtle': '{primitive.color.gray-100}',
        'text-primary': '{primitive.color.gray-900}',
        'text-secondary': '{primitive.color.gray-500}',
        'text-on-accent': '{primitive.color.white}',
        'border-subtle': '{primitive.color.gray-100}',
        'border-strong': '{primitive.color.gray-500}',
        accent: '{primitive.color.blue-600}',
        'accent-hover': '{primitive.color.blue-700}',
        'focus-ring': '{primitive.color.blue-600}',
        danger: '{primitive.color.red-600}',
        success: '{primitive.color.green-600}',
      },
      typography: {
        body: {
          fontFamily: '{primitive.font.sans}',
          fontSize: '{primitive.size.300}',
          fontWeight: '{primitive.weight.regular}',
          lineHeight: '{primitive.leading.normal}',
        },
        h1: {
          fontFamily: '{primitive.font.sans}',
          fontSize: '{primitive.size.800}',
          fontWeight: '{primitive.weight.bold}',
          lineHeight: '{primitive.leading.tight}',
        },
      },
      radius: { control: '{primitive.radius.md}', card: '{primitive.radius.lg}' },
      shadow: { raised: '{primitive.shadow.md}' },
      motion: {
        hover: '{primitive.duration.fast}',
        enter: '{primitive.duration.base}',
        exit: '{primitive.duration.base}',
      },
    },
    component: {},
  }, null, 2) + '\n';
}

function templateCss() {
  return `:root {
  /* ── Primitive: color ───────────────────────────── */
  --color-gray-50: #fafafa;
  --color-gray-100: #f3f4f6;
  --color-gray-500: #6b7280;
  --color-gray-900: #111827;
  --color-gray-950: #030712;
  --color-white: #ffffff;
  --color-blue-600: #2563eb;
  --color-blue-700: #1d4ed8;
  --color-red-600: #dc2626;
  --color-green-600: #16a34a;

  /* ── Primitive: space ───────────────────────────── */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;

  /* ── Primitive: type ────────────────────────────── */
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
  --size-100: 0.75rem;
  --size-200: 0.875rem;
  --size-300: 1rem;
  --size-500: 1.25rem;
  --size-700: 1.75rem;
  --size-800: 2rem;
  --size-900: 2.5rem;
  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;
  --leading-tight: 1.2;
  --leading-normal: 1.5;
  --leading-relaxed: 1.7;

  /* ── Primitive: shape & motion ──────────────────── */
  --radius-none: 0px;
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-full: 9999px;
  --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.06);
  --shadow-md: 0 4px 12px rgb(0 0 0 / 0.10);
  --shadow-lg: 0 12px 32px rgb(0 0 0 / 0.16);
  --duration-fast: 120ms;
  --duration-base: 180ms;
  --duration-slow: 280ms;
  --easing-standard: cubic-bezier(0.2, 0, 0, 1);
  --easing-exit: ease-in;

  /* ── Semantic: color ────────────────────────────── */
  --color-bg-canvas: var(--color-gray-50);
  --color-bg-surface: var(--color-white);
  --color-bg-subtle: var(--color-gray-100);
  --color-text-primary: var(--color-gray-900);
  --color-text-secondary: var(--color-gray-500);
  --color-text-on-accent: var(--color-white);
  --color-border-subtle: var(--color-gray-100);
  --color-border-strong: var(--color-gray-500);
  --color-accent: var(--color-blue-600);
  --color-accent-hover: var(--color-blue-700);
  --color-focus-ring: var(--color-blue-600);
  --color-danger: var(--color-red-600);
  --color-success: var(--color-green-600);

  /* ── Semantic: space ────────────────────────────── */
  --space-inline-sm: var(--space-2);
  --space-stack-md: var(--space-4);
  --space-section-lg: var(--space-12);

  /* ── Semantic: type ─────────────────────────────── */
  --text-body-family: var(--font-sans);
  --text-body-size: var(--size-300);
  --text-body-weight: var(--weight-regular);
  --text-body-leading: var(--leading-normal);
  --text-h1-family: var(--font-sans);
  --text-h1-size: var(--size-800);
  --text-h1-weight: var(--weight-bold);
  --text-h1-leading: var(--leading-tight);

  /* ── Semantic: shape & motion ───────────────────── */
  --radius-control: var(--radius-md);
  --radius-card: var(--radius-lg);
  --shadow-raised: var(--shadow-md);
  --motion-hover: var(--duration-fast);
  --motion-enter: var(--duration-base);
  --motion-exit: var(--duration-base);

  /* ── Component: adicione apenas com necessidade real ── */
}
`;
}

const args = parseArgs(process.argv.slice(2));
if (args.help || args.h) {
  console.log(`Uso:
  node scripts/init_delivery.mjs --figma "<url>" --title "<nome>"
  node scripts/init_delivery.mjs --project "<slug>" --title "<nome>"
Opções:
  --figma <url>     URL do arquivo/nó do Figma
  --title <nome>    Nome legível do produto/entrega (recomendado)
  --project <slug>  Nome do projeto quando não há Figma
  --node <id>       node-id adicional (1:23)
  --root <pasta>    Raiz de entregas (padrão: ${DEFAULT_ROOT})
  --help            Esta ajuda`);
  process.exit(0);
}

const figma = parseFigma(args.figma);
const title = typeof args.title === 'string' ? args.title : (args.project || figma?.fileName || 'entrega');
const project = slugify(typeof args.project === 'string' ? args.project : title, 40) || 'projeto';
const root = path.resolve(typeof args.root === 'string' ? args.root : DEFAULT_ROOT);

const fileSlug = figma
  ? (slugify(title, 40) || 'figma')
  : `sem-figma`;
const deliveryDir = figma
  ? path.join(root, `${fileSlug}--${figma.fileKey}`)
  : path.join(root, `${fileSlug}--${project}`);

const nodeId = (typeof args.node === 'string' ? args.node : figma?.nodeId) || null;
const nodeSlug = nodeId ? `node-${nodeId.replace(/[:.]/g, '-')}` : 'visao-geral';
const nodeDir = path.join(deliveryDir, 'nodes', nodeSlug);

fs.mkdirSync(nodeDir, { recursive: true });

const now = new Date().toISOString();
const manifest = {
  schemaVersion: 1,
  project,
  version: '0.1.0',
  status: 'draft',
  createdAt: now,
  updatedAt: now,
  figma: {
    url: figma?.url || null,
    fileKey: figma?.fileKey || null,
    nodeIds: nodeId ? [nodeId] : [],
  },
  artifacts: [
    'spec/design-spec.md',
    'tokens/tokens.json',
    'tokens/tokens.css',
    'README.md',
  ],
  openQuestions: [],
};

writeIfMissing(path.join(deliveryDir, 'delivery.json'), JSON.stringify(manifest, null, 2) + '\n');
writeIfMissing(path.join(deliveryDir, 'spec', 'design-spec.md'), templateSpec({ project: title, figma, nodeId }));
writeIfMissing(path.join(deliveryDir, 'tokens', 'tokens.json'), templateTokens({ project: title, figma, nodeId }));
writeIfMissing(path.join(deliveryDir, 'tokens', 'tokens.css'), templateCss());
writeIfMissing(path.join(nodeDir, 'design-spec.md'), templateSpec({ project: `${title} — ${nodeSlug}`, figma, nodeId }));

writeIfMissing(path.join(deliveryDir, 'README.md'), `# ${title}

**Versão:** 0.1.0 · **Status:** draft

- Origem: ${figma?.url || 'sem Figma'}
- Especificação: [spec/design-spec.md](spec/design-spec.md)
- Tokens: [tokens/tokens.json](tokens/tokens.json) · [tokens/tokens.css](tokens/tokens.css)
- Nó: [nodes/${nodeSlug}/design-spec.md](nodes/${nodeSlug}/design-spec.md)

## Questões abertas

-
`);

console.log(`\nEntrega em: ${deliveryDir}`);
console.log('Próximo passo: preencha a spec e rode "node scripts/validate_delivery.mjs <pasta-da-entrega>".');
