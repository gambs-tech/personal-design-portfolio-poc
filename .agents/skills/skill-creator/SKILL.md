---
name: skill-creator
description: Create, edit, evaluate, and package Agent Skills (SKILL.md folders) in any agent harness. Use this whenever the user wants to build a skill from scratch, turn an existing workflow into a reusable skill, improve or debug an existing skill, test whether a skill actually helps, benchmark a skill's quality, cost or speed, or tune a skill's description so it triggers reliably. Works across OpenCode, DeepSeek Harness, Claude Code, Gemini CLI, Kimi and any tool that implements the Agent Skills standard, adapting to subagents, headless CLIs, or a single session.
---

# Skill Creator (harness-agnostic)

A skill is a folder centered on a `SKILL.md` file: YAML frontmatter (`name`, `description`) plus instructions. Optional `scripts/`, `references/` and `assets/` folders are loaded only when needed. Every serious harness implements the same three loading levels:

1. **Metadata** — `name` + `description`, always in context.
2. **Body** — `SKILL.md`, injected when the skill triggers.
3. **Resources** — `scripts/`, `references/`, `assets/`, read or executed on demand.

Because of that, a well-written skill is portable. Avoid designing it around one vendor's tool names.

## The loop

1. Clarify intent.
2. Draft or edit the skill.
3. Build a small realistic test set.
4. Run each task **with** the skill and **without** it (baseline).
5. Let the human review outputs; grade what is objectively checkable.
6. Improve the skill.
7. Tune the description for triggering (optional but valuable).
8. Package and install.

Do not skip step 4–5 unless the user explicitly says they just want to draft ("let's vibe"). Evaluation is the only thing that separates a skill from a wish.

## Step 0 — detect what this harness can do

Before promising an evaluation workflow, check capabilities. Be honest about the weak spots.

| Capability | How to check | If missing |
|---|---|---|
| Independent runs / subagents | Is there a task, subagent, spawn, or `agent` tool? | Run tasks sequentially yourself, in fresh sessions when possible. Disclose that results are less independent. |
| Headless CLI | Try `opencode --help`, `dsh --help`, `claude --help`, `gemini --help`, `kimi --help`, `llm --help` | Use the current session; no automated trigger tests. |
| Node.js ≥ 18 | `node --version` | Run the logic manually; scripts in this skill are optional helpers. |
| Browser / display | Can you open a local HTML file? | Generate a static `review.html` and give the user the path. |
| Writable workspace | Create a sibling folder next to the skill | Keep results in the session temp dir and say where. |

Never fabricate benchmark numbers. If you could not run a baseline, say so in the report.

## Step 1 — capture intent

The current conversation may already contain the workflow. If the user says "turn this into a skill", extract from history: tools used, step order, corrections, input/output formats, and edge cases the user hit.

Ask only what you cannot infer:

1. What should the skill enable the agent to do?
2. When should it trigger? Which phrases, file types, or contexts?
3. What is the expected output format?
4. Are there examples, templates, or reference files?
5. Which failure modes matter most?
6. Is the output objectively checkable (files, data, code) or subjective (tone, design)?

Prefer concrete answers over long interviews. If the user is vague, propose a default and move on.

## Step 2 — write the skill

### Anatomy

```
skill-name/
├── SKILL.md            # required: frontmatter + instructions
├── scripts/            # optional: deterministic code, executed not read
├── references/         # optional: docs loaded on demand
├── assets/             # optional: templates, icons, fonts used in output
└── evals/              # optional but recommended: test prompts
    └── evals.json
```

### Frontmatter

```yaml
---
name: kebab-case-name
description: What it does AND when to use it. Written in third person, concrete, with the situations that should trigger it.
---
```

Rules:
- `name`: lowercase kebab-case, stable, matches the folder.
- `description`: the primary trigger. Include both **what** and **when**. Put contextual cues ("when the user mentions invoices, CSV exports, or monthly reconciliation") here, not buried in the body.
- Aim for 200–800 characters. Stay under 1024.
- Do not lie to force triggering. Description should be slightly "pushy" about relevant contexts, but honest about scope.

Models tend to *under-trigger* skills. A description that only says "Helps with invoices" loses to one that adds "Use whenever the user shares a spreadsheet, PDF, or photo of an invoice, even if they do not say the word invoice."

### Progressive disclosure

- Keep `SKILL.md` under ~500 lines.
- Move long explanations to `references/`, one topic per file, and link them with clear "read this when…" guidance.
- Move repeated deterministic work into `scripts/`; tell the agent to run them instead of re-implementing.
- For references over ~300 lines, add a table of contents.

### Writing style

- Use the imperative ("Extract the table, then normalize dates").
- Explain *why* a rule matters more than stacking MUST/ALWAYS. Modern models follow reasoning better than rigid rules.
- Be general. Do not overfit the skill to the example that produced it.
- Include short input/output examples when format matters.
- Avoid absolute paths, secrets, and vendor-specific tool names in the body.
- Never ship malware, exfiltration, or instructions that would surprise the user about the skill's intent. Refuse requests to build deceptive skills.

### Quality checklist

- [ ] Name and description present, valid, and specific about triggering.
- [ ] Body says what to do, in what order, and what "done" looks like.
- [ ] Any referenced file actually exists.
- [ ] Scripts have a documented invocation and predictable output.
- [ ] No hardcoded credentials, user paths, or model names.
- [ ] Fits in context: body < 500 lines, long material moved to references.
- [ ] Instructions work with the tools the target harness actually has.

Run `node scripts/validate_skill.mjs <skill-dir>` to check the mechanical parts.

## Step 3 — build the test set

Pick 2–5 prompts a real user would type. Make them concrete: file names, columns, context. Avoid "format this data".

Save to `evals/evals.json`:

```json
{
  "skill_name": "example-skill",
  "evals": [
    {
      "id": 1,
      "name": "descriptive-name",
      "prompt": "User's realistic task prompt",
      "expected_output": "What good looks like",
      "files": [],
      "assertions": [
        { "text": "Output contains a valid CSV header row" }
      ]
    }
  ]
}
```

Write assertions only for things a script or a careful reader can verify. Subjective quality (tone, aesthetics) is reviewed by the human.

## Step 4 — run with and without the skill

Create a workspace as a sibling of the skill folder:

```
<skill-name>-workspace/
└── iteration-1/
    ├── eval-0-descriptive-name/
    │   ├── eval_metadata.json
    │   ├── with_skill/
    │   │   ├── outputs/
    │   │   ├── grading.json      (later)
    │   │   └── timing.json       (if available)
    │   └── baseline/
    │       └── outputs/
    ├── benchmark.json            (generated)
    └── review.html               (generated)
```

Prompt template for each run:

```
Execute this task:
- Skill path: <absolute path to skill folder>
- Task: <eval prompt>
- Input files: <files or "none">
- Save outputs to: <run dir>/outputs/
- Save the final artifact(s) the user cares about, not your scratch files.
```

Define the baseline by context:
- **New skill**: no skill at all.
- **Improving a skill**: snapshot the current version first (`cp -r` / `Copy-Item -Recurse`), then run the baseline against the snapshot.

If the harness has independent subagents, launch all with-skill and baseline runs together. If not, run them one at a time and note that contamination is possible (you know the skill while running the baseline).

Capture cost and time when the harness reports it. Write it immediately to `timing.json`:

```json
{ "total_tokens": 84852, "duration_ms": 23332 }
```

## Step 5 — grade and aggregate

Grade each run. Prefer a script for assertions that can be checked mechanically; use a reader/LLM pass for the rest (see `references/roles.md`). Save `grading.json` in each run dir:

```json
{
  "run_id": "eval-0-with_skill",
  "expectations": [
    { "text": "Output contains a valid CSV header row", "passed": true, "evidence": "line 1: date,amount,currency" },
    { "text": "Dates are ISO-8601", "passed": false, "evidence": "found 03/12/2026" }
  ]
}
```

Then:

```bash
node scripts/aggregate_benchmark.mjs <workspace>/iteration-1 --skill-name <name>
```

This writes `benchmark.json` and `benchmark.md` with pass rate, tokens, duration, mean, standard deviation and the delta versus the baseline.

Before trusting the numbers, look for:
- assertions that pass in both arms (they discriminate nothing);
- high variance across runs (flaky eval, not a skill problem);
- token/time regressions hidden by a small quality gain.

## Step 6 — human review

Generate the static viewer:

```bash
node scripts/eval_viewer.mjs <workspace>/iteration-1 --skill-name <name>
```

Open `review.html`. It shows each prompt, the with-skill and baseline outputs, grades, timing, and a feedback box. The user exports `feedback.json`; drop it in the iteration folder and read it.

If no browser is available, print the paths to the outputs and ask for feedback in chat. Never pretend the user reviewed something they did not.

## Step 7 — improve

This is the core of the loop.

- **Generalize.** You are tuning on a few examples but the skill must work for thousands. If a fix only works for eval-0, it is overfitting.
- **Keep it lean.** Delete instructions that make the agent burn time without improving output. Read the transcripts, not only the final artifacts.
- **Explain the why.** Replace rigid rules with reasoning the model can apply to new cases.
- **Deduplicate.** If every run writes the same helper script, bundle it in `scripts/`.
- **Fix descriptions before bodies.** If the skill never triggered, the body is irrelevant.

After editing, run a new `iteration-N+1/` with both arms and compare with the previous iteration. Stop when the user is satisfied, feedback is empty, or progress stalls.

## Step 8 — tune the description (triggering)

Triggering depends almost entirely on `description`. Build a query set of ~20 items: 10 that should trigger, 10 near-misses that should not.

- Positive: different phrasings, casual and formal, cases where the user never names the skill.
- Negative: same keywords but a different need. "Write a fibonacci function" is a useless negative; "convert this PDF to text but keep the layout" near a PDF-extraction skill is a good one.

Save as JSON:

```json
[ { "query": "…", "should_trigger": true }, { "query": "…", "should_trigger": false } ]
```

Review and edit it with:

```bash
node scripts/review_eval_set.mjs trigger-evals.json --skill-name <name> --description "<current description>"
```

Then run it against a harness that can report whether the skill was loaded. `run_trigger_eval.mjs` is provider-agnostic: you give it a command template that returns `{"triggered": true|false}` (or text matched by `--trigger-regex`). See `references/harness-adapters.md` for recipes.

```bash
node scripts/run_trigger_eval.mjs trigger-evals.json \
  --cmd 'opencode run --format json {prompt_file}' \
  --trials 3
```

If the harness cannot expose trigger decisions, do not fake it. Options: parse the session transcript/log for a skill-load event, use a wrapper that records it, or fall back to asking a fresh model "would you consult a skill here?" — and label the result as a proxy.

Apply the best description only after checking both positive and negative accuracy; optimizing positives alone invites over-triggering.

## Step 9 — package

```bash
node scripts/package_skill.mjs <skill-dir> --out <dir>
```

Produces `<name>.skill` (a zip). Install locations vary:

| Harness | Typical global path |
|---|---|
| Shared Agent Skills | `~/.agents/skills/<name>/` |
| DeepSeek Harness | `~/.dsh/skills/<name>/` or `~/.agents/skills/` |
| OpenCode | `~/.config/opencode/skill/<name>/` (project: `.opencode/skill/`) |
| Claude Code | `~/.claude/skills/<name>/` |
| Project-local (most tools) | `.agents/skills/<name>/` or the tool's documented dir |

Keep the original `name` when updating an installed skill. If the installed path is read-only, copy it to a temp dir, edit there, package, then reinstall.

## Scripts

All scripts are Node ESM, zero dependencies, Node 18+. Run them from this
skill's folder, or prefix the script path with the skill's absolute location.

| Script | Purpose |
|---|---|
| `scripts/validate_skill.mjs` | Check frontmatter, naming, size, referenced paths |
| `scripts/scaffold_skill.mjs` | Create a new skill skeleton |
| `scripts/aggregate_benchmark.mjs` | Build `benchmark.json` / `.md` from `grading.json` |
| `scripts/eval_viewer.mjs` | Static HTML review with feedback export |
| `scripts/review_eval_set.mjs` | Editable HTML for trigger query sets |
| `scripts/run_trigger_eval.mjs` | Provider-agnostic trigger-rate measurement |
| `scripts/package_skill.mjs` | Zip a skill into `<name>.skill` |

## References

- `references/writing-skills.md` — deeper guidance on structure and description craft.
- `references/harness-adapters.md` — CLI recipes, subagent mapping, trigger detection.
- `references/schemas.md` — exact JSON shapes used by the scripts.
- `references/roles.md` — prompts for grader, comparator and analyzer passes.

## Attribution

This is an independent, harness-agnostic reinterpretation of the skill-creation loop popularized by Anthropic's `skill-creator` (Apache-2.0). It contains no vendor lock-in and no Claude-specific commands.
