# Changelog

## 0.8.0

### Minor Changes

- d6c72fd: Table fits more columns. Mark a column of IDs, codes, or dates as short (`data-short` on its `th`, or `short` in React) and it can be as narrow as its longest value, instead of at least 8rem. Set `stack-width` (`stackWidth` in React) to choose the width, in rem, at which a table with the `stack` layout stacks. It defaults to 40, as before.

## 0.7.0

### Minor Changes

- 32e7a6e: Add three patterns for AI text: Citation (`pattern.citation`), AI-generated label (`pattern.ai-label`), and Approval (`pattern.approval`). Each has rules to review against, and `example.ai-summary.refund` shows all three on one page with its markup and CSS.
- f9a2a0b: Button takes a `name` and `value`, so a form with several submit buttons, such as Approve and Reject, can tell which one was pressed. Only the pressed button's pair is in the submitted data (`component.button#pressed-button-in-data`).
- 442fe31: Add Field row, which places a few short fields and their button side by side. The controls stay lined up when a label wraps or a field shows a hint or an error, and fields that do not fit wrap to the next line. The form field pattern now says that controls in a row line up (`pattern.form-field#align-row-controls`).
- a1154ee: Add Meter, which shows an amount within a known range, such as 23 of 30 tests passed, with a visible label and value text. Progress bar and Slider now point to it for measurements.
- 8063be9: Add the navigation pattern (`pattern.navigation`), for a sidebar, a breadcrumb, and a row of page links built from Link. It says how to mark the current item with the new selected colors and a second cue, how to name each set, and what to do on a narrow screen. A release page example shows it with web markup and styles.
- 72d1c66: Add the page structure pattern (`pattern.page-structure`), for a page header, key numbers, list rows, a key-value list, and an empty state, all built from existing components and tokens. A release overview example shows them on one page with web markup and styles.
- 07a1ae3: Add a small `size` to Select, Text field, and Text area for dense views, such as filters above a table. A small Select or Text field is as tall as a small Button, and Field row makes its actions match. Medium stays the default.
- 613c10d: Add Table, which shows records in rows and columns. It has a caption, column headers, optional row headers, numeric columns that line up, and cells that can hold a Badge or a Link. When the columns do not fit, the table scrolls sideways in its own keyboard-reachable region. Set `narrowLayout` to `stack` to show each record as a block with labeled values in a narrow container instead. Sorting, row selection, pagination, sticky headers, and editing are not included.

### Patch Changes

- a54c2cc: The published package includes its `CHANGELOG.md`.

## 0.6.0

### Minor Changes

- cc201f5: Accordion expands a collapsed section when a link, or the address the page opens at, points to the section or to content inside it. It reports `toggle` and scrolls the destination into view.
- d905ae2: Enter in Text field submits its form, as it does in a native input. The spec adds the `enter-submits` rule.
- d12249d: Link marks the current page or section in navigation. The spec adds a `current` parameter, and `<ds-link>` passes `aria-current` to the anchor inside it so assistive technology announces it. Link draws no current style; the navigation around it does.

## 0.5.0

### Minor Changes

- 7f28dc0: MCP tools return Markdown text only, without `structuredContent`, so clients such as Claude Code show agents the Markdown instead of JSON. Components waive the accessibility guideline's `not-a-control` or `visible-focus` rule, whichever does not fit them, so `rules` lists only the rules that apply.
- dbef635: The MCP server runs on the v2 MCP SDK (`@modelcontextprotocol/server`) and serves clients on protocol `2026-07-28` as well as the 2025 revisions, over stdio and HTTP. Tools and their answers do not change. Code that connects the server from `createServer` or `createSpecServer` to its own transport must use v2 SDK transports.
- 743de86: `taproot validate` reports text in a component record that names an element, ARIA attribute, slot, shadow DOM part, framework, or CSS, or holds code. A spec is technology-neutral; rationale, tokens, links, sources, and known issues are not checked.
  
  `taproot validate` also reports a link or `instead` from a built record to a draft, since a draft is not built yet. `taproot links` and `taproot get` label a link to a draft with "(draft)", including links derived from a draft's own links.
- c785f4b: With no config file, `taproot` finds an installed `@taproot-ds/react-components` the same way it finds `@taproot-ds/web-components`, so `get --impl react` and `setup --impl react` work in a project that depends on it.

### Patch Changes

- 5267b4c: `get <address> --json` and `spec.section()` give a rule that extends another the `level` and `topic` it inherits, as `rules` does. Before, the JSON had only `id`, `extends`, and `statement`, so a reader could not tell how strong the rule was.
- b8f9072: Link uses the text color instead of the brand color, at rest and on hover. An inline link's underline thickens on hover, so hover still shows. A standalone link keeps no underline at rest and an underline on hover.
- b01dfa7: Long and odd data. A long string with no spaces, such as an email address, now wraps inside Card's title and body, Alert's label and body, Link, and the label, hint, and error of the form controls, instead of running past the edge. Avatar initials keep an emoji whole, skip a suffix such as Jr or III when picking the last word, and show the placeholder when the name is an email address or has no letters.
- 11f67bc: Progress bar's label wraps a long string with no spaces instead of running past the edge. A tab is never wider than its tab row: a label longer than the whole row wraps inside its tab. Shorter labels stay on one line, and a row of tabs that does not fit still scrolls sideways.
- bda70d4: Motion and press feedback. Button shrinks slightly while pressed. Switch slides its thumb between the ends of the track. Dialog fades and grows in on opening and closes at once. Progress bar moves its fill with a transform instead of resizing it. Under reduced motion, Button does not shrink, Switch and Progress bar move at once, and Dialog only fades. Hover styles apply only where a pointer can hover, so a tap on a touch screen no longer leaves a control looking hovered. The `primitives.ease.out` token is now a stronger ease-out, `cubic-bezier(0.23, 1, 0.32, 1)`, and `primitives.duration.slow` is 280ms instead of 360ms.
- 5dde22a: The README says `spec.config.json` is optional: with no file, the tools configure themselves from the installed `@taproot-ds/web-components`, `@taproot-ds/react-components`, and `@taproot-ds/tokens`, and a config file replaces that detection.
- 026ed5d: Select draws its own arrow, inset by the control's padding. Before, the browser drew it, and Chrome placed it against the border. A disabled Select also shows its disabled colors at full strength, without the fade Chrome adds. The spec adds the `indicator` part, and the web component exposes it as `part="indicator"`.

## 0.4.0

### Minor Changes

- 3e35235: Control sizes come from tokens. A new semantic token, `semantic.indicator.width` (2px), sets the
  thickness of a selection bar such as the selected tab's underline. Checkbox, Radio group, Switch,
  and Tabs bind their box, dot, track, thumb, and indicator sizes in their spec records, and the web
  components read those tokens instead of fixed pixel values. The Switch track is now 32 by 20
  instead of 32 by 18, with the thumb centered; the other controls look the same.
- ca95092: An implementation folder's `README.md` now holds the setup every component of that implementation shares: installing the package, loading its styles and the optional page defaults, fonts, and registering elements. `taproot setup --impl <name>` and the MCP `setup` tool print it, the hosted snapshot carries it, and `get --impl` ends with a line pointing to it. The web implementation files no longer repeat the token stylesheet paragraph.
- 032a7c8: Add `guideline.page-setup`, which says what the page around the components needs: the base font, text color, background, and a type recipe for each heading level. The agent instructions point to it. `@taproot-ds/tokens` adds an optional base stylesheet, `@taproot-ds/tokens/base`, that applies those defaults with zero specificity.
- e17930a: Patterns and guidelines can declare `rules`, and a component inherits the rules of each record in its `links.follows`. A component rule narrows an inherited one with `extends` or sets it aside with `waived`, and `validate` checks both. `rules --id <component>` and `get` list inherited rules at their own addresses. `pattern.form-field` now carries the shared form rules, so every form component, Text field included, has rules to review against.
- 60c774f: With no `spec.config.json`, the `taproot` CLI and local MCP server now configure themselves from the installed `@taproot-ds/web-components` and `@taproot-ds/tokens` packages, so `get --impl web`, `setup --impl web`, and `tokens --resolve` work in a new project with no config file. The web setup (`taproot setup --impl web`) now also installs `@taproot-ds/spec` and connects the project's agents: their instructions and the MCP server.
- 6ca3993: A new `guideline.accessibility` defines the shared accessibility rules once: `visible-focus`,
  `forced-colors`, `not-color-alone`, and `not-a-control`. Every component follows it and narrows a
  rule with `extends` only to name its own parts. Rules that restated the guideline are gone, and
  some addresses changed: `component.checkbox#state-not-color-alone`,
  `component.switch#state-not-color-alone`, and `component.badge#text-communicates-state` are now
  each component's `#not-color-alone`, and `pattern.form-field#visible-focus` is
  `guideline.accessibility#visible-focus`.
  
  Button, Badge, and Text field gain forced-colors rules, and the web components meet them. Under
  forced colors, Button's primary and destructive variants fill with the system highlight, secondary
  is outlined, and tertiary is text alone, so emphasis no longer disappears. Badge keeps a visible
  boundary, and Text field draws its boundary, focus, and disabled state in system colors like Text
  area.
- 70c6026: Smaller fixes from a review of the spec package.
  
  - `spec.config.json` is checked against a JSON Schema, exported as `@taproot-ds/spec/schema/spec-config.json`. Point `$schema` at it for checks and completion in an editor. Every problem in the file is reported at once, and some messages are worded differently, such as `"content" must be a string`.
  - `taproot rules` takes a record id or name as an argument, as `get`, `links`, and `tokens` do: `taproot rules checkbox`. `--id` still works.
  - `TOKEN_KEYWORDS` and `TOKEN_PROPERTIES` are exported from the package root.
- ecdaee8: `spec.config.json` takes a `vocabulary`: concepts such as size or status, each with its words, an
  optional parameter name limited to them, and aliases that point other words at the word to use.
  `validate` reports an enum value that strays from it, with the file, line, and the word to use.
- bba0eb5: One set of checks for `validate` and the snapshot build, and answers that say when they are incomplete.
  
  - `taproot validate` now also checks every implementation file against its component record, and the snapshot build for the hosted MCP server now also checks token references, vocabulary, and constants. Both run the same checks through the new `checkFromConfig`, so a deploy can no longer serve a token that does not exist, and `validate` catches a broken mapping.
  - A record whose only issues are `TODO:` placeholders, or links to a record that was left out, now loads instead of being left out. `get` says which fields are unfinished and which linked records are missing. Issues of these kinds carry `kind: "placeholder"` or `kind: "dependency"`.
  - When a pattern or guideline a component follows is left out, `rules` starts with `INCOMPLETE:`, names the missing rules, and fails with the new `ERR_INCOMPLETE_RULES` (exit code 1 from the CLI, with the rules found under `results` in JSON), instead of returning a shorter list as if it were complete.
  - The local MCP server starts and reloads with invalid record files left out and named in a warning on every answer, as the CLI does, instead of refusing to start or serving the last valid version.
  - New exports: `checkFromConfig` from `@taproot-ds/spec/config`; `findImplementationProblems` and `readImplementationFolder` from `@taproot-ds/spec/implementation`; `spec.gaps(id)` on a loaded spec.

### Patch Changes

- 2ffce15: Raise the dark theme's `border.subtle` from `gray.800` to `gray.700`, so it measures 1.38:1 on
  `background.surface` instead of 1.06:1 and a Divider inside a Card is visible. On
  `background.default` it goes from 1.45:1 to 1.89:1. Divider's spec drops the known issue.
- 4484a22: Select and Text area now state a `forced-colors` rule. Tooltip's rationale records its maximum
  width. The action hierarchy example image says Taproot instead of Ember & Sage. The web
  implementation files for Button, Icon, Spinner, and Tabs explain why Button names itself with
  `aria-label` and the others with `label`.
- b7cf5ff: Slider's invalid fill and thumb now use `semantic.color.border.status.danger.default`. The danger status background they used before is a pale tint, so an invalid slider's position was hard to see.

## 0.3.0

### Minor Changes

- 01250c2: Rename the system to Taproot. `@stevegreco/design-system` is now `@taproot-ds/tokens`, `@stevegreco/web-components` is now `@taproot-ds/web-components`, and `@stevegreco/design-system-spec` is now `@taproot-ds/spec`. The `ds-spec` and `ds-spec-mcp` commands are now `taproot` and `taproot-mcp`, and the `design-system-spec` MCP server is now `taproot`. CSS variables, element tags, and class names keep the `ds` prefix.

## 0.2.0

### Minor Changes

- 1d6f517: `validate` no longer rejects a token reference for naming a color, radius, or border primitive. The
  format leaves token tiers to the adopter, so this system's rule moved to its own content test. Button's
  implementation guidance now leaves variant and disabled guidance to the spec.

### Patch Changes

- 2f27473: `get --impl web` now tells agents to install the tokens package and load its stylesheet, for every
  component. The web implementation files also cover validating a form in your own code and building
  a select-all checkbox, and the form field pattern says a reset leaves an error set.
- cbf6aa3: The docs site no longer has a page per component, so the format reference and READMEs no longer
  mention those pages.

## 0.1.0

### Minor Changes

- 319b0cf: First release through Changesets. Tokens ship their DTCG source files and web components ship their
  implementation mappings, so an installed `ds-spec` can answer `tokens --resolve` and `get --impl web`.

## 0.0.2

- Add the `repository` field, which npm trusted publishing checks.
- Add `@stevegreco/design-system-spec/http` and a snapshot build for hosted deploys. The local CLI and
  MCP server still read the source files.
- The MCP server reports its package version.

## 0.0.1

First version under this name. The package was renamed from the knowledge package and rebuilt as a
library over the authored files, so there is no compile step or compiled output. Nothing from earlier
versions carries over. [SPEC.md](SPEC.md) describes record format version 1.

- `loadSpec` and `validateSpec` read and check the content folder, with `list`, `get`, `section`,
  `search`, `links`, `rules`, `tokens`, and `render` over an index in memory.
- The `ds-spec` CLI and `ds-spec-mcp` stdio server call that library, and each record is a
  `spec://<id>` resource. `spec.config.json` names the content, implementations, constants, and
  token sets.
- Component records can have `parts` and `items`. Implementation files map their API per technology
  and are served by `get --impl <name>`.
