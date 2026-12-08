# Writing skills

## What a skill is for

A skill captures a repeatable workflow the model would otherwise improvise:
a house style, a data pipeline, a review checklist, a domain-specific format.
If the task is one-shot and simple, a prompt is enough. Skills pay off when the
same instructions must be applied many times, consistently.

## The description is the product

The body only runs if the description wins the routing decision. Treat it as ad
copy aimed at a model, not at a human skimming a README.

Good description:

> Extract tables and line items from invoices (PDF, image, spreadsheet) into a
> normalized CSV. Use this whenever the user shares an invoice, receipt, or
> billing export, mentions reconciliation, accounts payable, or asks to pull
> amounts and dates out of financial documents, even if they do not say
> "invoice".

Why it works:
- says the job (extract → CSV),
- lists concrete objects (invoice, receipt, spreadsheet),
- lists contexts (reconciliation, accounts payable),
- handles the case where the user never names the artifact.

Bad description:

> Helps with invoices.

It is honest but invisible: no format, no context, no trigger surface.

Keep the description in third person ("Extracts…", not "I extract…"). Do not
claim abilities the skill lacks; over-triggering on the wrong task is worse than
under-triggering.

## Body structure

A reliable shape:

1. **One-paragraph framing** — what problem this solves and the main constraint.
2. **Inputs** — what the agent receives, what to do when something is missing.
3. **Procedure** — ordered steps, with decision points and why they matter.
4. **Output contract** — exact format, file names, required fields.
5. **Failure handling** — what to do on bad input, ambiguity, or tool errors.
6. **Pointers** — which reference file to read for deeper cases.

Do not restate the description. Do not include a table of contents for a
200-line body.

## Progressive disclosure in practice

Move material out of the body when it is:

- only relevant to a minority of tasks (one cloud provider, one file format);
- long reference data (schemas, API fields, checklists);
- code that should be executed, not read.

Each reference file gets a one-line "read this when…" pointer in the body. The
agent should never have to guess which file matters.

## Scripts

Bundle a script when:

- the same computation happens on every run;
- correctness matters more than flexibility (parsing, validation, conversion);
- the code is long enough that regenerating it invites errors.

Script rules:
- zero or minimal dependencies;
- deterministic output;
- clear `--help`;
- non-zero exit code on failure;
- no network access unless the task requires it, and say so.

## Evaluation design

Pick prompts that stress the skill, not prompts that flatter it:

- a typical case;
- an edge case (missing column, weird encoding, ambiguous request);
- a near-miss that should *not* use the skill;
- a case where the skill competes with a general-purpose approach.

Assertions should be binary and evidence-backed. "Output looks good" is not an
assertion. "Header row equals `date,amount,currency`" is.

Measure cost as well as quality. A skill that improves pass rate by 5% while
tripling tokens may still be a regression.

## Improvement heuristics

- If every run rewrites the same helper, bundle it.
- If an instruction is ignored in all transcripts, remove it — it is noise.
- If an instruction is followed too literally on edge cases, explain the intent
  instead of adding exceptions.
- If two rules conflict, the model will pick one arbitrarily; resolve it.
- If the skill only works on the eval set, you have overfit. Add a fresh prompt
  and check again.

## Portability checklist

- No vendor-specific tool names in instructions (or isolate them in a reference).
- No absolute paths.
- No dependence on a chat-only feature (file upload, browser, proprietary API)
  unless documented as a fallback.
- Frontmatter limited to widely supported fields: `name`, `description`, and
  optionally `license`, `compatibility`, `metadata`.
- Test the skill in at least one harness other than the one you wrote it in,
  when possible.
