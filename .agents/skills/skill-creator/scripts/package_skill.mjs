#!/usr/bin/env node
/**
 * Package a skill folder into <name>.skill (a zip, no dependencies).
 * Usage: node package_skill.mjs <skill-dir> [--out <dir>]
 */
import fs from 'node:fs';
import path from 'node:path';

const dirArg = process.argv[2];
if (!dirArg) {
  console.error('usage: node package_skill.mjs <skill-dir> [--out <dir>]');
  process.exit(2);
}
const outIdx = process.argv.indexOf('--out');
const outDir = outIdx >= 0 ? path.resolve(process.argv[outIdx + 1]) : process.cwd();
const root = path.resolve(dirArg);

if (!fs.existsSync(path.join(root, 'SKILL.md'))) {
  console.error(`no SKILL.md in ${root}`);
  process.exit(1);
}

const md = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
const nameMatch = md.match(/^---[\s\S]*?^name:\s*([^\s#]+)/m);
const name = nameMatch ? nameMatch[1].replace(/^["']|["']$/g, '') : path.basename(root);
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
  console.error(`invalid skill name "${name}" (expected kebab-case)`);
  process.exit(1);
}

const SKIP_DIRS = new Set(['.git', 'node_modules', '__pycache__', '.venv', 'dist']);
const SKIP_FILES = new Set(['.DS_Store', 'Thumbs.db']);

function walk(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.gitignore') {
      if (entry.isDirectory()) continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full, base, out);
    } else if (!SKIP_FILES.has(entry.name) && !entry.name.endsWith('.skill')) {
      out.push({ full, rel: path.relative(base, full).split(path.sep).join('/') });
    }
  }
  return out;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(d = new Date()) {
  const time = ((d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2)) & 0xffff;
  const date = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xffff;
  return { time, date };
}

const files = walk(root);
const { time, date } = dosDateTime();
const chunks = [];
const central = [];
let offset = 0;

for (const f of files) {
  const data = fs.readFileSync(f.full);
  const nameBuf = Buffer.from(f.rel, 'utf8');
  const crc = crc32(data);

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6); // UTF-8
  local.writeUInt16LE(0, 8);      // store
  local.writeUInt16LE(time, 10);
  local.writeUInt16LE(date, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  local.writeUInt16LE(0, 28);

  chunks.push(local, nameBuf, data);

  const cd = Buffer.alloc(46);
  cd.writeUInt32LE(0x02014b50, 0);
  cd.writeUInt16LE(20, 4);
  cd.writeUInt16LE(20, 6);
  cd.writeUInt16LE(0x0800, 8);
  cd.writeUInt16LE(0, 10);
  cd.writeUInt16LE(time, 12);
  cd.writeUInt16LE(date, 14);
  cd.writeUInt32LE(crc, 16);
  cd.writeUInt32LE(data.length, 20);
  cd.writeUInt32LE(data.length, 24);
  cd.writeUInt16LE(nameBuf.length, 28);
  cd.writeUInt32LE(0, 38);
  cd.writeUInt32LE(offset, 42);
  central.push(cd, nameBuf);

  offset += local.length + nameBuf.length + data.length;
}

const centralBuf = Buffer.concat(central);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);
eocd.writeUInt16LE(files.length, 8);
eocd.writeUInt16LE(files.length, 10);
eocd.writeUInt32LE(centralBuf.length, 12);
eocd.writeUInt32LE(offset, 16);

const zip = Buffer.concat([...chunks, centralBuf, eocd]);
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, `${name}.skill`);
fs.writeFileSync(outPath, zip);

console.log(`packaged ${files.length} file(s) -> ${outPath}`);
console.log(`size: ${(zip.length / 1024).toFixed(1)} KB`);
console.log('install by extracting into your harness skill directory.');
