# Agent-facing text: audit, enforcement, and ablation (2026-12-04)

## Summary

RESULTS_SUMMARY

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
(2,511 bytes) is exactly this list.

## 2. What changed

ENFORCEMENT_AND_PRUNE

## 3. Ablation design

Pre-registered in [`evals/text-ablation/PREREGISTRATION.md`](../../evals/text-ablation/PREREGISTRATION.md),
committed before any run; the harness is `evals/text-ablation/ablate.mjs`.

DESIGN_NOTES

## 4. Results

RESULTS
