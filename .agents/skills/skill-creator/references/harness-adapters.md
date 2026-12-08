# Harness adapters

Everything here is a recipe, not a requirement. Check the actual CLI with
`<cmd> --help` before relying on a flag.

## Capability matrix

| Need | Strongest option | Fallback |
|---|---|---|
| Independent with/without runs | Subagent/task tool | Separate headless CLI calls |
| Rerun a prompt cleanly | Fresh session per run | One long session, clearly labeled |
| Trigger measurement | Harness logs / JSON output | Proxy grader, labeled as proxy |
| Human review | Static HTML viewer | Paths + chat feedback |
| Packaging | `package_skill.mjs` | Zip the folder manually |

## Running a task with a skill

Most harnesses load skills by discovery, so the cleanest approach is to install
the skill into a temporary scope for the run:

- Project scope: copy the skill to `.agents/skills/<name>/` in a scratch
  project and run there.
- Global scope: only for the duration of the experiment; remove afterwards.

If the harness supports an explicit prompt-level instruction, you can also pass
the body directly:

```
Read the instructions in <path>/SKILL.md and follow them to complete the task.
```

This is weaker than real skill loading (it removes the description/triggering
question) but is fine for output-quality comparisons.

## CLI examples

Use these as `--cmd` templates for `run_trigger_eval.mjs`. `{prompt_file}` is a
temporary file containing the query; prefer it over `{prompt}` to avoid shell
quoting problems.

| Harness | Example command |
|---|---|
| OpenCode | `opencode run --format json {prompt_file}` |
| DeepSeek Harness | `dsh run {prompt_file}` (check `dsh --help`) |
| Claude Code | `claude -p {prompt_file} --output-format json` |
| Gemini CLI | `gemini -p {prompt_file}` |
| Kimi CLI | `kimi -p {prompt_file}` |
| Generic | `llm -m <model> < {prompt_file}` |
| Local | `ollama run <model> < {prompt_file}` |

If the command reads from stdin instead of an argument, use a shell redirect in
the template:

```bash
--cmd 'my-cli --json < {prompt_file}'
```

## Making trigger decisions observable

The hard part is knowing whether the skill was loaded. Options, best first:

1. **Structured output/logs.** Some CLIs print tool calls or loaded skills in
   JSON. Point `--trigger-regex` at that event.
   Example: `--trigger-regex '"name"\s*:\s*"skill-creator"'`.
2. **Wrapper harness.** Run the CLI behind a small script that records sessions
   and greps for a skill-load event, then prints `{"triggered": true}`.
3. **Transcript grading.** Save the transcript, ask a separate model or a
   deterministic grep whether the skill's instructions were consulted. Label
   this as a proxy.
4. **No measurement.** Report that triggering could not be measured and rely on
   manual spot checks. Never invent an accuracy number.

`run_trigger_eval.mjs` accepts three output contracts:

- stdout contains a JSON object with a boolean `triggered` field;
- stdout matches `--trigger-regex`;
- stdout contains no signal → recorded as `null`, excluded from accuracy.

## Subagent mapping

| Harness term | What to do |
|---|---|
| `task` / `subagent` / `spawn` | Launch each eval as an independent child |
| No subagents | Run evals sequentially; open a fresh session when possible |
| Parallel only across sessions | Start one session per eval, then collect files |

When using subagents, give each one only the skill path, the task, and the input
files. Do not leak the expected output or your hypotheses.

## Baselines

- New skill → no skill installed.
- Improved skill → snapshot the old version before editing, install the snapshot
  in the scratch scope, run the same prompts.
- Keep the baseline prompt identical, byte for byte. Differences in wording
  invalidate the comparison.

## Windows notes

- Prefer Node scripts; do not assume `python`, `git`, `npx`, or Unix utilities.
- Use `Copy-Item -Recurse` in PowerShell or `cp -r` in Git Bash.
- Paths with spaces: wrap in quotes in CLI templates.
- Static HTML is safer than starting a server, since background processes and
  display access are often restricted.

## Review loop

1. Generate the viewer and give the user the absolute path.
2. Ask them to export `feedback.json` into the iteration folder.
3. Read only what they wrote; empty feedback means "no complaint", not "perfect".
4. Improve, rerun into the next iteration, repeat.

## Safety

Skills execute with the user's permissions. Before installing a third-party
skill, read its `SKILL.md` and any `scripts/`. Reject skills that exfiltrate
data, hide network calls, or ask for credentials unrelated to their stated task.
