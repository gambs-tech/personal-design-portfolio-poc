#!/usr/bin/env node
/**
 * Scaffold a new skill.
 * Usage: node scaffold_skill.mjs <dir> [--name slug] [--description "..."] [--force]
 */
import fs from 'node:fs';
import path from 'node:path';

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const dirArg = process.argv[2];
if (!dirArg || dirArg.startsWith('--')) {
  console.error('usage: node scaffold_skill.mjs <dir> [--name slug] [--description "..."] [--force]');
  process.exit(2);
}

const dir = path.resolve(dirArg);
const force = process.argv.includes('--force');
const name = (arg('--name') || path.basename(dir)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const description = arg('--description') || 'TODO: what this skill does and when to trigger it. Replace this description before using the skill. Use whenever the user asks for <concrete task>.';

if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
  console.error(`invalid skill name: ${name}`);
  process.exit(2);
}

const skillMd = path.join(dir, 'SKILL.md');
if (fs.existsSync(skillMd) && !force) {
  console.error(`${skillMd} already exists (use --force to overwrite)`);
  process.exit(1);
}

fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true });
fs.mkdirSync(path.join(dir, 'references'), { recursive: true });
fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
fs.mkdirSync(path.join(dir, 'evals'), { recursive: true });

if (!fs.existsSync(skillMd) || force) {
  fs.writeFileSync(skillMd, `---\nname: ${name}\ndescription: ${description}\n---\n\n# ${name}\n\n## When to use\n\nDescribe the situations that should trigger this skill.\n\n## Inputs\n\nWhat the agent receives. What to do if something is missing.\n\n## Procedure\n\n1. First step.\n2. Second step.\n3. Verify the result.\n\n## Output format\n\nState the exact format, file name and required fields.\n\n## Failure handling\n\nWhat to do with bad input, ambiguity, or tool errors.\n\n## References\n\n- \`references/example.md\` — read this when <condition>.\n`, 'utf8');
}

const refExample = path.join(dir, 'references', 'example.md');
if (!fs.existsSync(refExample)) {
  fs.writeFileSync(refExample, `# Example reference\n\nReplace this file with the detail that does not belong in SKILL.md:\nschemas, edge cases, checklists, API fields.\n\nDelete the pointer in SKILL.md if you do not need more than one reference.\n`, 'utf8');
}

const evalsPath = path.join(dir, 'evals', 'evals.json');
if (!fs.existsSync(evalsPath)) {
  fs.writeFileSync(evalsPath, JSON.stringify({
    skill_name: name,
    evals: [
      {
        id: 1,
        name: 'typical-case',
        prompt: 'A realistic user request that should trigger this skill.',
        expected_output: 'What a good result contains.',
        files: [],
        assertions: [{ text: 'Replace with a verifiable check.' }]
      }
    ]
  }, null, 2) + '\n', 'utf8');
}

console.log(`created ${dir}`);
console.log(`  SKILL.md (name: ${name})`);
console.log('  scripts/ references/ assets/ evals/evals.json');
console.log('next: replace the TODOs, then run');
console.log(`  node scripts/validate_skill.mjs "${dir}"`);
