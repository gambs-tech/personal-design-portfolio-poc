# skill-creator (harness-agnostic)

Create, evaluate and package Agent Skills in any harness that implements the
`SKILL.md` standard — OpenCode, DeepSeek Harness, Claude Code, Gemini CLI, Kimi,
and others.

## Why this version exists

The original `skill-creator` from `anthropics/skills` assumes Claude-specific
tooling: `claude -p`, subagents named in prompts, `present_files`, Cowork rules,
and Python scripts. This version keeps the methodology and removes the lock-in:

- No `claude` command, no vendor APIs.
- All helper scripts are **Node.js ESM, zero dependencies** (works where Python
  is not installed).
- Evaluation commands are configurable per harness.
- The viewer is a static HTML file, no server or display required.
- Trigger testing is explicit about what the harness can and cannot observe.

## Requirements

- Node.js 18 or newer (for the optional scripts only).
- Nothing else.

## Install

```bash
# shared location, read by DeepSeek Harness and many other tools
mkdir -p ~/.agents/skills
cp -r skill-creator ~/.agents/skills/
```

Other common locations:

- DeepSeek Harness: `~/.dsh/skills/skill-creator/`
- OpenCode: `~/.config/opencode/skill/skill-creator/`
- Claude Code: `~/.claude/skills/skill-creator/`
- Project scoped: `.agents/skills/skill-creator/`

The folder must contain `SKILL.md` at its root.

## Quick start

```bash
# scaffold a new skill
node scripts/scaffold_skill.mjs ~/skills/my-skill --description "..."

# validate it
node scripts/validate_skill.mjs ~/skills/my-skill

# after running evals in a workspace
node scripts/aggregate_benchmark.mjs ./my-skill-workspace/iteration-1 --skill-name my-skill
node scripts/eval_viewer.mjs ./my-skill-workspace/iteration-1 --skill-name my-skill

# package
node scripts/package_skill.mjs ~/skills/my-skill --out ./dist
```

## Credits

Inspired by Anthropic's `skill-creator` in `anthropics/skills` (Apache-2.0).
This implementation is independent and vendor-neutral. See `NOTICE.md`.
