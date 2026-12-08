#!/usr/bin/env node
/**
 * Valida mecanicamente uma entrega do Staff UI Designer.
 *
 * Uso:
 *   node scripts/validate_delivery.mjs "<pasta-da-entrega>"
 *
 * Verifica: manifesto, 16 seções da spec, critérios de aceite,
 * tokens nas três camadas, referências entre tokens e sincronia JSON → CSS.
 * Zero dependências. Exit 1 em falha.
 */
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target || target === '--help' || target === '-h') {
  console.log('Uso: node scripts/validate_delivery.mjs "<pasta-da-entrega>"');
  process.exit(target ? 0 : 2);
}

const dir = path.resolve(target);
let failures = 0;
let warnings = 0;
const ok = (m) => console.log(`[ok]   ${m}`);
const warn = (m) => { warnings++; console.log(`[warn] ${m}`); };
const fail = (m) => { failures++; console.log(`[fail] ${m}`); };

if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
  console.error(`[fail] pasta não encontrada: ${dir}`);
  process.exit(1);
}

function read(file) {
  const full = path.join(dir, file);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf8');
}

/* ── Manifesto ─────────────────────────────────────── */
const manifestRaw = read('delivery.json');
if (!manifestRaw) {
  fail('delivery.json ausente');
} else {
  try {
    const m = JSON.parse(manifestRaw);
    const required = ['schemaVersion', 'project', 'version', 'status', 'figma', 'artifacts'];
    const missing = required.filter((k) => !(k in m));
    if (missing.length) fail(`delivery.json sem campos: ${missing.join(', ')}`);
    else ok('delivery.json válido na estrutura mínima');
    if (!['draft', 'review', 'approved', 'deprecated'].includes(m.status)) {
      warn(`status incomum: ${m.status}`);
    }
    if (!m.figma || typeof m.figma !== 'object') fail('delivery.json: figma deve ser objeto (url/fileKey/nodeIds)');
    else if (m.figma.url && !m.figma.fileKey) fail('delivery.json: figma.url presente sem fileKey');
    else ok('origem Figma registrada');
  } catch (error) {
    fail(`delivery.json inválido: ${error.message}`);
  }
}

/* ── Spec ──────────────────────────────────────────── */
const spec = read('spec/design-spec.md');
const requiredSections = [
  'Contexto e objetivos',
  'Público, jobs e cenários',
  'Escopo e não-escopo',
  'Arquitetura de informação e fluxos',
  'Layout, grid e responsividade',
  'Tipografia e hierarquia',
  'Cor, superfícies e elevação',
  'Componentes e estados',
  'Conteúdo e microcopy',
  'Acessibilidade',
  'Movimento e interação',
  'Estados de sistema',
  'Mapeamento HTML/CSS',
  'Critérios de aceite (QA)',
  'Decisões, suposições e riscos',
  'Anexos e referências',
];

if (!spec) {
  fail('spec/design-spec.md ausente');
} else {
  const headings = [...spec.matchAll(/^##\s+(?:\d+\.\s*)?(.+)$/gm)].map((m) => m[1].trim());
  const missing = requiredSections.filter((title) => !headings.some((h) => h.toLowerCase().startsWith(title.toLowerCase())));
  if (missing.length) fail(`seções ausentes na spec: ${missing.join(' | ')}`);
  else ok(`spec com as ${requiredSections.length} seções obrigatórias`);

  const acCount = (spec.match(/\bAC-\d{3}\b/g) || []).length;
  if (acCount === 0) fail('nenhum critério de aceite AC-### na spec');
  else ok(`critérios de aceite encontrados: ${acCount}`);

  if (/lorem ipsum/i.test(spec)) fail('lorem ipsum encontrado na spec');
  else ok('sem lorem ipsum');

  const componentSection = spec.split(/^##\s+(?:\d+\.\s*)?Componentes e estados/im)[1]?.split(/^##\s+/m)[0] || '';
  if (componentSection.replace(/###/g, '').trim().length < 80) {
    fail('seção 8 (Componentes e estados) vazia ou superficial');
  } else {
    const stateHits = ['default', 'hover', 'focus', 'disabled', 'loading', 'vazio', 'erro']
      .filter((s) => new RegExp(s, 'i').test(componentSection));
    if (stateHits.length < 4) warn(`poucos estados citados nos componentes (${stateHits.join(', ') || 'nenhum'})`);
    else ok(`estados citados nos componentes: ${stateHits.join(', ')}`);
  }
}

/* ── Tokens JSON ───────────────────────────────────── */
const tokensRaw = read('tokens/tokens.json');
let tokens = null;
if (!tokensRaw) {
  fail('tokens/tokens.json ausente');
} else {
  try {
    tokens = JSON.parse(tokensRaw);
    if (!tokens.meta || !tokens.meta.name) fail('tokens.json: meta.name ausente');
    if (!tokens.primitive || typeof tokens.primitive !== 'object') fail('tokens.json: camada primitive ausente');
    if (!tokens.semantic || typeof tokens.semantic !== 'object') fail('tokens.json: camada semantic ausente');
    if (tokens.primitive && tokens.semantic) ok('tokens.json com primitive e semantic');

    if (tokens.semantic) {
      const dangling = [];
      let refs = 0;
      const walk = (obj, trail) => {
        for (const [key, value] of Object.entries(obj || {})) {
          if (value && typeof value === 'object' && !Array.isArray(value)) walk(value, [...trail, key]);
          else if (typeof value === 'string' && /^\{[^}]+\}$/.test(value)) {
            refs++;
            const refPath = value.slice(1, -1).split('.');
            let cursor = tokens;
            for (const segment of refPath) cursor = cursor?.[segment];
            if (cursor === undefined) dangling.push(`${trail.concat(key).join('.')} → ${value}`);
          }
        }
      };
      walk(tokens.semantic, ['semantic']);
      if (dangling.length) fail(`referências semânticas quebradas: ${dangling.join('; ')}`);
      else if (refs) ok(`referências semânticas resolvidas: ${refs}`);
      else warn('nenhuma referência {primitive.*} nos tokens semânticos');
    }

    const semanticHex = [];
    const walkHex = (obj, trail) => {
      for (const [key, value] of Object.entries(obj || {})) {
        if (value && typeof value === 'object' && !Array.isArray(value)) walkHex(value, [...trail, key]);
        else if (typeof value === 'string' && /^#[0-9a-f]{3,8}$/i.test(value)) semanticHex.push(trail.concat(key).join('.'));
      }
    };
    walkHex(tokens.semantic, ['semantic']);
    if (semanticHex.length) warn(`valores hex diretamente na camada semântica: ${semanticHex.join(', ')}`);
  } catch (error) {
    fail(`tokens.json inválido: ${error.message}`);
  }
}

/* ── Tokens CSS ────────────────────────────────────── */
const css = read('tokens/tokens.css');
if (!css) {
  fail('tokens/tokens.css ausente');
} else if (!/:root\s*\{/.test(css)) {
  fail('tokens.css sem bloco :root');
} else {
  ok('tokens.css com :root');

  const expected = new Set();
  const collect = (groupName, group) => {
    if (!group || typeof group !== 'object') return;
    for (const [key, value] of Object.entries(group)) {
      if (value && typeof value === 'object' && !Array.isArray(value)) continue;
      expected.add(`--${groupName}-${key}`);
    }
  };
  if (tokens?.semantic) {
    for (const [groupName, group] of Object.entries(tokens.semantic)) collect(groupName, group);
  }
  if (tokens?.primitive) {
    for (const [groupName, group] of Object.entries(tokens.primitive)) collect(groupName, group);
  }
  const missingCss = [...expected].filter((name) => !css.includes(`${name}:`));
  if (missingCss.length > 5) fail(`tokens.css não cobre ${missingCss.length} custom properties (ex.: ${missingCss.slice(0, 8).join(', ')})`);
  else if (missingCss.length) warn(`custom properties ausentes no CSS: ${missingCss.join(', ')}`);
  else ok(`tokens.css sincronizado com ${expected.size} custom properties`);

  if (/#[0-9a-f]{3,8}/i.test(css.replace(/\/\*[\s\S]*?\*\//g, ''))) {
    const hexOutsidePrimitive = css.split('/* ── Semantic')[1] || '';
    if (/#[0-9a-f]{3,8}/i.test(hexOutsidePrimitive)) fail('hex direto fora da camada primitiva no CSS');
  }
}

/* ── README ────────────────────────────────────────── */
if (!read('README.md')) warn('README.md ausente');
else ok('README.md presente');

console.log('');
if (failures) {
  console.log(`RESULTADO: FALHOU (${failures} falha(s), ${warnings} aviso(s))`);
  process.exit(1);
}
console.log(`RESULTADO: PASSOU (${warnings} aviso(s))`);
