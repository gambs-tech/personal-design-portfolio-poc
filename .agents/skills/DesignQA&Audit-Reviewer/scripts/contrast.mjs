#!/usr/bin/env node
/**
 * Calcula contraste WCAG entre dois tokens (ou cores) de tokens.css.
 *
 * Uso:
 *   node scripts/contrast.mjs --tokens "<entrega>/tokens/tokens.css" --fg text-primary --bg bg-canvas
 *   node scripts/contrast.mjs --tokens tokens.css --fg "#111827" --bg "#fafafa" --large
 *
 * Somente leitura. Exit 0 = passa; 1 = falha; 2 = erro de uso.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = parse(process.argv.slice(2));
if (args.help || args.h || !args.tokens || !args.fg || !args.bg) {
  console.log(`Uso:
  node scripts/contrast.mjs --tokens "<tokens.css>" --fg <token|#hex> --bg <token|#hex> [--large] [--ui] [--json]

  --large    texto grande (mínimo 3:1)
  --ui       componente/interface (mínimo 3:1)
  --json     saída estruturada`);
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

const file = path.resolve(String(args.tokens));
if (!fs.existsSync(file)) {
  console.error(`[erro] tokens não encontrado: ${file}`);
  process.exit(2);
}

const css = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '');
const defs = new Map();
for (const match of css.matchAll(/--([a-z0-9-]+)\s*:\s*([^;{}]+);/gi)) {
  defs.set(match[1], match[2].trim());
}

function resolve(value, seen = new Set()) {
  let current = String(value).trim();
  const varMatch = current.match(/^var\(\s*--([a-z0-9-]+)\s*\)$/i);
  if (varMatch) {
    const name = varMatch[1];
    if (seen.has(name)) throw new Error(`referência circular em --${name}`);
    if (!defs.has(name)) throw new Error(`token --${name} não definido`);
    seen.add(name);
    return resolve(defs.get(name), seen);
  }
  const inline = current.match(/^var\(\s*--([a-z0-9-]+)\s*\)$/i);
  if (inline) return resolve(`var(--${inline[1]})`, seen);
  return current;
}

function parseColor(input) {
  const value = input.trim().toLowerCase();
  const named = {
    white: '#ffffff', black: '#000000', red: '#ff0000', blue: '#0000ff',
    green: '#008000', gray: '#808080', grey: '#808080', transparent: null,
  };
  if (value in named) return named[value] ? parseColor(named[value]) : null;
  if (/^#[0-9a-f]{3}$/.test(value)) {
    return { r: parseInt(value[1] + value[1], 16), g: parseInt(value[2] + value[2], 16), b: parseInt(value[3] + value[3], 16), alpha: 1 };
  }
  if (/^#[0-9a-f]{6}$/.test(value)) {
    return { r: parseInt(value.slice(1, 3), 16), g: parseInt(value.slice(3, 5), 16), b: parseInt(value.slice(5, 7), 16), alpha: 1 };
  }
  if (/^#[0-9a-f]{8}$/.test(value)) {
    return {
      r: parseInt(value.slice(1, 3), 16), g: parseInt(value.slice(3, 5), 16), b: parseInt(value.slice(5, 7), 16),
      alpha: parseInt(value.slice(7, 9), 16) / 255,
    };
  }
  const rgb = value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/);
  if (rgb) {
    let alpha = 1;
    if (rgb[4] !== undefined) alpha = rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
    return { r: +rgb[1], g: +rgb[2], b: +rgb[3], alpha };
  }
  return null;
}

function channel(value) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function luminance(color) {
  return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
}
function ratio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const light = Math.max(la, lb);
  const dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

function tokenRef(input) {
  const raw = String(input).trim();
  if (raw.startsWith('#') || /^(?:rgb|rgba|hsl|hsla)\(/i.test(raw)) return raw;
  const name = raw.replace(/^--/, '');
  if (defs.has(name)) return `var(--${name})`;
  const candidates = [...defs.keys()].filter((key) => key.endsWith(`-${name}`));
  if (candidates.length === 1) return `var(--${candidates[0]})`;
  if (candidates.length > 1) throw new Error(`"${input}" é ambíguo: ${candidates.join(', ')}. Use o nome completo com --.`);
  throw new Error(`token "${input}" não encontrado em ${path.basename(file)}`);
}

let fgValue;
let bgValue;
try {
  fgValue = resolve(tokenRef(args.fg));
  bgValue = resolve(tokenRef(args.bg));
} catch (error) {
  console.error(`[erro] ${error.message}`);
  process.exit(2);
}

const fg = parseColor(fgValue);
const bg = parseColor(bgValue);
if (!fg || !bg) {
  console.error(`[erro] cor não suportada: fg=${fgValue} bg=${bgValue}. Use hex/rgb opaco.`);
  process.exit(2);
}
if (fg.alpha < 1 || bg.alpha < 1) {
  console.error('[erro] alpha não é suportado com precisão; meça a cor composta no navegador.');
  process.exit(2);
}

const minimum = args.large || args.ui ? 3 : 4.5;
const result = ratio(fg, bg);
const pass = result >= minimum;
const payload = {
  fg: { input: String(args.fg), resolved: fgValue, hex: toHex(fg) },
  bg: { input: String(args.bg), resolved: bgValue, hex: toHex(bg) },
  ratio: Number(result.toFixed(2)),
  minimum,
  pass,
  level: result >= 7 ? 'AAA' : result >= 4.5 ? 'AA' : result >= 3 ? 'AA large/UI' : 'fail',
};

function toHex(color) {
  return '#' + [color.r, color.g, color.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

if (args.json) {
  console.log(JSON.stringify(payload, null, 2));
} else {
  console.log(`fg ${args.fg} (${fgValue}) × bg ${args.bg} (${bgValue})`);
  console.log(`Contraste: ${payload.ratio}:1 · mínimo ${minimum}:1 · ${pass ? 'PASSA' : 'FALHA'} · ${payload.level}`);
}
process.exit(pass ? 0 : 1);
