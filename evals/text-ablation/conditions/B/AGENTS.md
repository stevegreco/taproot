# Agent guidance

Taproot is a design system. `packages/spec` is the source of truth for what each component is: a
technology-neutral record (anatomy, parameters, states, rules, tokens), edited in
`packages/spec/content/`. Query it with the CLI, not by reading files:
`node packages/spec/bin/taproot.js help agents` says how. `validate` checks every record.

Implementations: hand-written web components in `packages/components` (each has
`implementation/<name>.md` mapping its API to the spec), and React in `packages/react`.

Checks catch most mistakes, and their messages say what to do. Run them, and never make one pass by
weakening it (no skipped tests, loosened assertions, or new entries in `untested-rules.json`):
`pnpm build`, `pnpm test`, `pnpm lint`, `pnpm format:check`. `pnpm --filter <pkg> test` does not
build workspace dependencies; use `pnpm exec turbo run test --filter=<pkg>`.

## New components

Read `taproot get guideline.compose-or-propose` first. A component is built in two phases, one
commit each: `pnpm component:new <name> --phase spec|implementation` scaffolds a phase, and
`pnpm component:status <name> --phase spec|implementation` checks it.

What the checks cannot judge:

- **Draft (spec phase).** Only purpose, usage, and anatomy. Parameters, rules, tokens, and
  rationale wait for the implementation phase. Most of the thinking goes into `avoid` entries:
  where this component stops and each neighbor starts. Give every grouping container its own
  anatomy part (a header row, a footer of actions), in reading order. Do not point other records
  at a draft.
- **Implementation phase.** Decide every item `component:status` lists, as a parameter, state,
  token condition, rule, or a `rationale` entry with `covers`. Narrow an inherited rule with
  `extends` rather than restating it. Copy the shape of a close component: Link (one inner
  control), Checkbox (form-associated), Badge (non-interactive). Write each MUST rule's test before
  the runtime and watch it fail; start negative tests with `expectRendered()`, and read role and
  name with `exposedNodes()`. Nothing checks behavior or styling against the spec, so review them
  together. When done, remove `status: draft` and point neighbors' `avoid[].instead` at it.
- **Tokens.** Pick the semantic token whose role matches, not one whose value looks right. A token
  condition that combines states (`variant.primary + hover`) is its own entry; states do not
  combine on their own. Geometry is a rule, not a token.
