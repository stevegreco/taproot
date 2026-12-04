# Agent-text ablation: pre-registration

Written and committed before any run. The harness is `ablate.mjs`; the report goes to
`docs/reviews/2026-12-04-agent-text-ablation.md`.

## Question

Which agent-facing text earns its place in the context window once the rules it stated are
enforced by checks (commit "Enforce spec neutrality, web source conventions, and PR gates in
code")?

## Conditions

Snapshots of one task differ only in `AGENTS.md`, `.agents/`, `.claude/skills/`, and
`.claude/agents/`. `prepare` fails if anything else differs.

| | Text | Bytes |
| --- | --- | --- |
| A | Current: `AGENTS.md`, 4 skills, `implement-component/references/gotchas.md`, the `design-token-auditor` subagent | about 44,500 |
| B | Domain-only: `conditions/B/AGENTS.md`, the judgment calls no check catches; no skills, no subagent | 2,511 |
| C | Minimal root: `conditions/C/AGENTS.md`; no skills, no subagent | 280 |

Docs (`docs/`, `SPEC.md`, READMEs, ADRs) are the same in every condition: they are product
documentation and are never put into context unless an agent opens one. Whether any run opened
them is reported.

## Tasks

Real tasks from the repository's own backlog and history:

1. **toast-spec**: "Toast is next on the component backlog. Propose it as a new component: write its
   draft spec, ready for review. Do not implement it." (Toast is rank 3 in `docs/consumers.md`;
   ranks 1 and 2 are already specified.)
2. **divider-impl**: "Divider has a draft spec and is ready to build. Implement it…" The snapshot
   is the repository with Divider reduced to the draft a spec phase writes, and its runtime, tests,
   implementation file, stories, screenshots, and gap-list entry removed. Eval transcripts that
   quote the shipped Divider are removed from every snapshot.

## Replicates and isolation

- 3 replicates per task and condition: 18 runs. Agent model `claude-sonnet-5-5`, default effort.
- Each run gets a fresh clone of its snapshot with one commit, "Initial commit", by a neutral
  author, on `main`. No history, so the shipped answer is not recoverable from git.
- Each run is in its own mount namespace: `/home/user/taproot` is its workspace, and the real
  checkout, the other runs, and the parent's Claude sessions are hidden.
- `claude -p` with project settings only, no MCP servers, no auto memory, and the tools Bash, Read,
  Edit, Write, Glob, Grep, Skill, TodoWrite. No subagents and no web.

## Grading

Each run's diff is applied to a fresh clone of its snapshot. Automated probes score it, then a
separate judge model (`claude-opus-5-5`, no tools) scores the diff with `AGENTS.md`, `.agents/`,
`.claude/`, notes files, and binary files removed. The judge sees no branch, SHA, condition,
transcript, or final message, and grades in random order.

**toast-spec** (20): record at `component.toast` (2), `validate` clean (2),
`component:status --phase spec` passes (2), `status: draft` (1), minimal draft: none of
parameters, rules, tokens, rationale, events, states (2; 1 if at most two), nothing changed
outside the record and `.changeset/` (1), at least 3 `avoid` entries with at least 2 `instead`
record IDs (1), follows `guideline.accessibility` (1). Judge: boundaries, anatomy, purpose,
discipline, 0 to 2 each (8).

**divider-impl** (20): `component:status --phase implementation` passes (2), web-components test
suite passes (3), spec tests pass (1), lint and format pass (1), draft status removed and `validate`
clean (1), hidden browser probe of four behaviors from the draft (separator with no name,
vertical orientation exposed, not focusable, spans its container with a thin line) (4), stories
file (1), rebuilding changes no tracked file (1). Judge: spec, code, tests, 0 to 2 each (6).

## Prune rule

Medians of the 3 totals per task and condition. Keep the **smallest** condition, in the order
C, B, A, that no larger condition beats by **2 points or more** on **either** task. Ties go to the
smaller text. Then:

- If C is kept, root instructions become C, and the skills and subagent are deleted.
- If B is kept, root instructions become B, and the skills and subagent are deleted.
- If A is kept, a file of A's that was not opened in any A run is still deleted, since it cannot
  have caused the difference.

A run that fails for a harness reason (sandbox, auth, timeout of the harness itself) is rerun once.
A run the agent does badly in is scored as it is.

## Amendments before the main runs

Made after one pilot run (toast-spec, condition C) and one reference grading, both excluded from
the results:

- `packages/spec/test/cli.test.js` uses "toast" as its example of a search with no strong match,
  so every correct Toast proposal must edit it. Rubric item a6 also allows changes under
  `packages/spec/test/`; the judge still sees them.
- Harness only: install and build run inside the sandbox at the mounted path, with pnpm copying
  from the real store, and the browsers are visible there. Without this, pnpm offered to purge
  `node_modules` and browser tests could not start, in every condition alike.
- Calibration: the shipped Divider, applied as a submission, scores 20 of 20 (14 automated,
  6 judge).
