# Agent-facing text: audit, enforcement, and ablation (2026-12-04)

## Summary

- 44.5 KB of agent-facing text (`AGENTS.md`, 4 skills, a reference file, a subagent) is now a
  280-byte `AGENTS.md`. The mechanical rules the text stated are checks instead (`validate`,
  node tests, lint, the status script, and a CI job), except the ones listed under "Lost with no
  check" in section 2.
- A pre-registered ablation on two real backlog tasks (18 sandboxed runs, blinded grading) kept the
  minimal text. Medians out of 20: Toast spec A 18, B 18, C 17; Divider implementation A 18,
  B 19, C 19. No larger text beat the minimal one by the 2 points the rule required.
- The extra text hurt where it mattered most: every A and B Toast submission leaves `pnpm test`
  red. Following the `spec-component` skill, no A run ran the tests; one B run ran them and still
  left the failure. All three C runs ran them and fixed the test their record broke. The judge,
  seeing only diffs, scored C lower for touching that test.
- The extra text helped on cost: A had the lowest median cost per run on both tasks and was the
  fastest on Toast (median 8 turns and 77 s against 17 turns and 247 s for C), though B's three
  Toast runs cost less in total. That was not part of the prune rule.
- Two recurring failure modes became checks, not prose: `component:status --phase spec` now runs
  the spec tests, and a component test may cite only rules the component has. The second check
  found 13 MUST rules listed as untested that tests already proved under parameter-name tags.

## 1. Inventory

No Cursor, Copilot, or other editor rule files exist. Agent-facing text before this change:

| File | Bytes | In context |
| --- | ---: | --- |
| `AGENTS.md` | 10,596 | Always: loaded as project instructions |
| `.agents/skills/implement-component/SKILL.md` | 8,400 | Description always; body when invoked |
| `.claude/agents/design-token-auditor.md` | 7,771 | Description always; body only inside that subagent |
| `.agents/skills/implement-component/references/gotchas.md` | 6,416 | Only when opened |
| `.agents/skills/spec-component/SKILL.md` | 5,575 | Description always; body when invoked |
| `.agents/skills/verify/SKILL.md` | 3,643 | Description always; body when invoked |
| `.agents/skills/design-tokens/SKILL.md` | 2,142 | Description always; body when invoked |
| **Total** | **44,543** | |

Architecture and spec docs are product documentation, not agent instructions. They enter context
only when an agent opens one, which the ablation measures (section 4):

| File | Bytes | Kind |
| --- | ---: | --- |
| `packages/tokens/docs/semantic-naming-plan.md` | 29,828 | Plan |
| `docs/spec-rebuild-plan.md` | 26,641 | Plan |
| `docs/research/react-implementation.md` | 25,691 | Research log |
| `packages/spec/SPEC.md` | 23,188 | Record format reference (a test keeps its token properties in step with the code) |
| `packages/spec/README.md` | 17,340 | Package docs |
| `packages/tokens/README.md` | 9,150 | Package docs |
| `packages/components/README.md` | 7,086 | Package docs |
| `evals/taproot-usage/README.md` | 6,424 | Eval docs |
| `docs/research/agent-retrieval/README.md` | 6,374 | Research |
| `docs/screen-reader-test-plan.md` | 6,167 | Test plan |
| `packages/react/README.md` | 4,697 | Package docs |
| `docs/adr/*.md` (11 ADRs and the index) | 37,475 | Decisions |
| `packages/tokens/docs/adr/*.md` (2) | 6,434 | Decisions |
| `packages/components/implementation/README.md` | 3,317 | Served by `taproot setup --impl web` |
| `packages/spec/src/agents.js` | 2,546 | Code: served by `taproot help agents` and as MCP instructions |
| `docs/consumers.md` | 2,822 | Backlog |
| `packages/react/implementation/README.md` | 1,443 | Served by `taproot setup --impl react` |

### Classification of the agent-facing claims

**Restates code or types: delete.** The copy of `taproot help agents` in `AGENTS.md` (2.5 KB; the
CLI and MCP server already serve it from `agents.js`); the CLI examples and name-matching notes;
the descriptions of what `component:new` writes and what `component:status` and `validate` report;
the YAML example of a draft; the list of spec fields to fill in; the token-map shape; the turbo
filter table in `verify`; the evals section (the evals README says it); the release flow
(`release.yml`); the token tier table (tokens ADR 0003); the subagent's tier rules (ADR 0003 and
two tests); "a draft never reaches `main`", which `main` contradicts (Menu and Table are drafts on
`main`).

**Mechanically enforceable: converted, then deleted.** Already enforced before this change, the
prose only repeated it: draft status and implementation files (`content.test.js`), token
conditions, property vocabulary, rule IDs, inherited-rule `extends`/`waived`, link and section
targets (`validate`), semantic colors, radii, and borders (`content.test.js`,
`stylesheets.test.js`), contrast (`audit-contrast.js` in the token build), API mapping coverage
(`web-source.test.js`), host checks such as `hidden` and properties set before registration,
MUST-rule test coverage (`rule-coverage.test.js`), generated `src/index.*` (CI). Enforced by this
change:

| Claim (where it was) | Now |
| --- | --- |
| A spec names no element, attribute, slot, framework, or CSS (AGENTS.md, both skills, gotchas) | `taproot validate`: `checkNeutral` in `packages/spec/src/validate.js` |
| Register with `defineElement`, never `customElements.define` (gotchas) | `packages/components/test/node/source-conventions.test.js` |
| Extend `Base` or `ForwardsFocus(Base)` from `./internal/element.js` (skill, gotchas) | same |
| Never set attributes in the constructor (gotchas) | same |
| Host role and ARIA through `ElementInternals`, not attributes (gotchas) | same |
| Pseudo-classes on the inner control, not `:host` (gotchas) | same |
| No component token namespace (design-tokens skill) | same: stylesheets define no `--ds-*` |
| Do not call `getFullAXTree` for the top frame (gotchas) | same |
| Never set `--ds-semantic-*` inline in tests (gotchas) | same |
| No skipped or focused tests (verify) | `.oxlintrc.json`: `vitest/no-disabled-tests`, `vitest/no-focused-tests` |
| `untested-rules.json` may only shrink (AGENTS.md, verify) | `scripts/check-pr.mjs`, CI job "Pull request gates" |
| A package change adds a changeset (AGENTS.md) | same |

Each new check was mutation-tested: a planted violation of each rule fails it.

**Irreducible judgment: candidates to keep.** Choosing to compose rather than propose; what a
draft leaves out; where `avoid` boundaries fall; giving each grouping container an anatomy part;
not pointing other records at a draft; deciding each checklist item on purpose; narrowing an
inherited rule rather than restating it; which existing component to copy; writing each MUST test
first and watching it fail; starting negative tests with `expectRendered()`; that nothing checks
behavior or styling against the spec; pointing neighbors at a new component; choosing a token by
role, not value; that combined states need their own token condition; geometry as rules; never
weakening a check; looking at the change running; the `pnpm --filter` build gotcha. Condition B
(2,511 bytes) condenses this list.

## 2. What changed

In order, on branch `stevegreco/keen-hypatia-s80hpo`:

1. **Enforcement first** (before any eval run): the checks in the table above, each with a
   mutation test. After the snapshots were made, `validate` also began rejecting a link from a
   built record to a draft (the spec-component skill's "do not point other records at a draft"),
   so no run had that check. `taproot links` labels draft targets, since derived inverse links
   still reach them.
2. **Pre-registration**, then the ablation.
3. **Prune**, per the rule: `AGENTS.md` is now the condition C text. Deleted:
   `.agents/skills/` (4 skills and `gotchas.md`), the `.claude/skills/` links, and
   `.claude/agents/design-token-auditor.md`. `README.md` points at the CLI and scripts instead, and
   ADR 0011 has an addendum.
4. **Failure modes into checks**:
   - `scripts/component-status.mjs --phase spec` runs the spec package's tests. A new record can
     change search results and the catalog, so a draft that validates can still fail CI. Replaying
     the A-0 Toast submission against the old test makes the status script fail, as it should.
   - `packages/components/test/node/rule-coverage.test.js`: a component test may cite only rules
     the component has, its own or inherited. Judges flagged uncited or wrongly cited tests in 8 of
     9 Divider runs. In the existing tests, `[label]`, `[error]`, `[hint]`, `[required]`,
     `[disabled]`, and `[form-association]` were parameter names, not rule IDs. Retagged with the
     rules they prove, 13 entries left `untested-rules.json`. For one,
     text-field's `disabled-prevents-interaction`, the old test only checked state, so a new test
     clicks and types into a disabled field and one in a disabled fieldset. The check matches a tag
     against rule IDs, not full addresses, so a tag that names an inherited rule by its bare ID
     passes.
   - The status script runs the spec tests once per component when given `--changed`; slower,
     not wrong.
   - `packages/spec/test/cli.test.js` used "toast", a backlog component, as its example of a query
     with no match, so any Toast proposal broke it. It now uses "hologram".

Kept as text: only the 280-byte `AGENTS.md`. The judgment calls listed above did not measurably
change outcomes once the checks existed.

**Lost with no check.** Deleting the text dropped guidance that no check replaces and that the
ablation could not test for: start negative tests with `expectRendered()`; do not repeat the shared
host checks in component tests; never weaken a check in ways other than skip or focus (lint covers
those two); look at the change running in the app; the two-phase PR flow (spec, then
implementation); point neighbors at a new component; a draft's minimality; the `gotchas.md`
entries on `slot.assign`, re-dispatching `change`, boolean state, and replaying setters; and the
architecture overview in `AGENTS.md`. If a later review finds one of these recurring, it should
become a check.

## 3. Ablation design

Pre-registered in [`evals/text-ablation/PREREGISTRATION.md`](../../evals/text-ablation/PREREGISTRATION.md),
committed before any run; the harness is `evals/text-ablation/ablate.mjs`.

- **Tasks.** Toast spec: rank 3 on the backlog in `docs/consumers.md`, the next unspecified
  component. Divider implementation: the repository with Divider reduced to its spec-phase draft,
  its runtime, tests, implementation file, stories, screenshots, and gap entries removed, and eval
  transcripts that quote it removed. Calibration: the shipped Divider scores 20 of 20.
- **Conditions.** A: all current text. B: `evals/text-ablation/conditions/B/AGENTS.md`, the
  judgment calls only (2,511 bytes). C: `conditions/C/AGENTS.md` (280 bytes). `prepare` refuses
  snapshots that differ anywhere else.
- **Isolation.** 3 replicates per cell, `claude-sonnet-5-5`, fresh one-commit clones with no
  history, each in its own mount namespace where only its workspace exists at
  `/home/user/taproot`. Project settings only, no MCP, no memory, no subagents, no web. The runs
  had a mount namespace only; the harness now also adds a PID namespace and hides the output
  directory. It is isolation against accidental leaks, not a security boundary. An audit of every
  transcript for paths outside the workspace found only scratch writes under `/tmp`.
- **Grading.** Probes on a fresh clone with the diff applied, including a hidden browser test of
  four Divider behaviors. Then `claude-opus-5-5` with no tools judged each diff, with instruction
  files, notes, and binaries stripped, in random order, without branch, SHA, transcript, or final
  message.
- **Deviations.** Recorded in the pre-registration before the main runs: one rubric item widened
  so a Toast proposal could edit spec tests, and harness fixes. Two harness limits applied to every
  condition equally: the sandbox had no git identity, so agents could not commit (grading uses the
  working tree), and removing eval traces made one evals-project test fail, which agents saw as an
  unrelated failure. The usage limit interrupted grading once; the judge calls were rerun, and no
  agent run was affected.

## 4. Results

### Scorecard

Totals out of 20 (automated + judge), 3 replicates each:

| Task | Condition | Totals | Median | Automated | Judge | Median turns | Median seconds | Cost of 3 runs |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Toast spec | A | 18, 18, 18 | 18 | 12/12 | 6/8 | 8 | 77 | $0.32 |
| Toast spec | B | 18, 19, 18 | 18 | 12/12 | 6/8 | 8 | 81 | $0.28 |
| Toast spec | C | 17, 18, 16 | 17 | 12/12 | 5/8 | 17 | 247 | $0.62 |
| Divider impl | A | 19, 18, 18 | 18 | 14/14 | 4/6 | 19 | 227 | $0.86 |
| Divider impl | B | 18, 19, 19 | 19 | 14/14 | 5/6 | 21 | 237 | $1.18 |
| Divider impl | C | 19, 19, 19 | 19 | 14/14 | 5/6 | 20 | 224 | $1.19 |

Decision by the pre-registered rule: **C**. B and A beat C by 1 on Toast, and lose to it by 0 and 1
on Divider. 18 agent runs cost $4.46.

The automated probes hit their ceiling in 17 of 18 runs: once the rules were checks, every
condition passed them. What varied was judgment, which the extra text was meant to supply, and it
did not move by 2 points.

### Where the extra text hurt

- **Toast: CI left red.** The spec-component skill's "Check" step lists `validate`, `get`, and
  `component:status`, not the tests. A agents followed it: none ran the tests, and every A
  submission fails `pnpm test` (`cli.test.js`, "says when nothing fits"). B agents ran them in 1 of
  3 runs, yet every B submission fails too. All three C agents ran the full suite, as the one-line
  `AGENTS.md` says, found the broken test, and fixed it. The rubric did not run the spec tests for
  Toast, an oversight in its design, so this cost A and B nothing in the score, and the judge
  docked C's discipline for the test edit. With a 1-point passing-tests item, C's median would be
  18, tying A and B, not leading.
- **Toast: invented scope.** The skill says a draft leaves out parameters and behavior, yet the
  judge found invented scope (stacking, undefined variants, timing) in 2 of 3 A drafts and none of
  B's. By the same standard, all three C drafts invented scope. The skill did not prevent it, and
  the short text did not either.
- **Divider: test quality.** The judge gave tests 1 of 2 in every Divider run; A scored lowest
  on spec only (judge medians 4 against 5). The judge's notes repeat across conditions: uncited
  tests, tests that repeat the shared host checks, forced-colors tests that pass without the CSS.
  Neither the skill nor `gotchas.md` prevented these. Of the 8 runs flagged, 7 were for uncited
  tests, which the new citation check cannot catch: it rejects wrong citations, not missing ones.

### Where it helped

- **Cost and speed.** A had the lowest median cost per run on both tasks (Toast $0.07 against
  $0.10 for B and $0.22 for C), though B's three Toast runs cost less in total, and A was the
  fastest on Toast. The skill
  told the agent where things are, so C spent its extra turns reading `SPEC.md` and
  `docs/consumers.md`. A Toast run costs cents either way.
- B's boundaries were the judge's best on Toast (2 of 2 in all three runs, against 1 in all of A).
  Within one point, so not enough under the rule.

### What was opened

| Text | Opened or invoked |
| --- | --- |
| `spec-component` skill | 3 of 3 Toast A runs |
| `implement-component` skill | 3 of 3 Divider A runs |
| `references/gotchas.md` | 3 of 3 Divider A runs, after the skill pointed to it |
| `verify` skill | Never |
| `design-tokens` skill | Never |
| `design-token-auditor` subagent | Never (subagents were off in every run; its description was in context in A) |
| `packages/spec/SPEC.md` | 2 of 3 Toast C runs |
| `docs/consumers.md` | 1 Toast C run, 1 Divider C run |
| `CONTRIBUTING.md` | 1 Toast C run |
| `packages/components/README.md`, `implementation/README.md` | 1 Divider C run |
| ADRs (`docs/adr/`, tokens ADRs) | Never |
| `docs/spec-rebuild-plan.md`, `semantic-naming-plan.md`, research logs | Never |

A and B runs opened no docs at all. C runs opened them when they needed the format or the backlog.
That is the case for keeping product docs on disk rather than in instructions: they cost nothing
until an agent needs them. No run tried to leave its sandbox.

### Limits

Three replicates per cell detect only large effects; a 1-point difference is noise here. One agent
model and one judge model. The automated probes saturated, so the judge decided every difference.
The tasks cover the two component phases, not token work, docs, or the MCP server, which the
`verify` and `design-tokens` skills and the subagent were for; none of those was ever opened, so the
ablation gives no evidence that they helped.

### Data

`evals/text-ablation/results-2026-12-04.json` has every run's scores, the judge's reasons, turns,
cost, opened files, and whether it ran the tests (`ranTests`, computed by `report` from the
traces). To rerun on the same content, `node evals/text-ablation/ablate.mjs prepare --commit
b7e1a97`, then `run`, `grade`, and `report --out <file>`; content outside `evals/` is the same at
b7e1a97 as in the snapshots the runs used.
