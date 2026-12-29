# Changelog

## 0.6.0

### Minor Changes

- d6c72fd: Table fits more columns. Mark a column of IDs, codes, or dates as short (`data-short` on its `th`, or `short` in React) and it can be as narrow as its longest value, instead of at least 8rem. Set `stack-width` (`stackWidth` in React) to choose the width, in rem, at which a table with the `stack` layout stacks. It defaults to 40, as before.

### Patch Changes

- ae98dd4: Meter's documentation shows how to put the label and value inside `<ds-meter>` as text, so people can read them before its script loads.
- Updated dependencies [39c4496]
  - @taproot-ds/tokens@0.6.1

## 0.5.0

### Minor Changes

- f9a2a0b: Button takes a `name` and `value`, so a form with several submit buttons, such as Approve and Reject, can tell which one was pressed. Only the pressed button's pair is in the submitted data (`component.button#pressed-button-in-data`).
- 442fe31: Add Field row, which places a few short fields and their button side by side. The controls stay lined up when a label wraps or a field shows a hint or an error, and fields that do not fit wrap to the next line. The form field pattern now says that controls in a row line up (`pattern.form-field#align-row-controls`).
- a1154ee: Add Meter, which shows an amount within a known range, such as 23 of 30 tests passed, with a visible label and value text. Progress bar and Slider now point to it for measurements.
- 07a1ae3: Add a small `size` to Select, Text field, and Text area for dense views, such as filters above a table. A small Select or Text field is as tall as a small Button, and Field row makes its actions match. Medium stays the default.
- 613c10d: Add Table, which shows records in rows and columns. It has a caption, column headers, optional row headers, numeric columns that line up, and cells that can hold a Badge or a Link. When the columns do not fit, the table scrolls sideways in its own keyboard-reachable region. Set `narrowLayout` to `stack` to show each record as a block with labeled values in a narrow container instead. Sorting, row selection, pagination, sticky headers, and editing are not included.

### Patch Changes

- d8bb0c8: Accordion logs a console warning when it has children but none is a section, such as when its sections are wrapped in another element. It showed nothing without saying why.
- 785fd9e: The setup guide that `taproot setup` prints now lists the `fjord`, `flint`, and `loam` palettes.
- 8063be9: Add the navigation pattern (`pattern.navigation`), for a sidebar, a breadcrumb, and a row of page links built from Link. It says how to mark the current item with the new selected colors and a second cue, how to name each set, and what to do on a narrow screen. A release page example shows it with web markup and styles.
- e363852: The setup guide that `taproot setup` prints now says that without `data-theme` the theme follows the system, and that a product that wants light by default sets `data-theme="light"`.
- a54c2cc: The published package includes its `CHANGELOG.md`.
- Updated dependencies [785fd9e]
- Updated dependencies [483e84b]
- Updated dependencies [a54c2cc]
  - @taproot-ds/tokens@0.6.0

## 0.4.0

### Minor Changes

- cc201f5: Accordion expands a collapsed section when a link, or the address the page opens at, points to the section or to content inside it. It reports `toggle` and scrolls the destination into view.
- d905ae2: Enter in Text field submits its form, as it does in a native input. The spec adds the `enter-submits` rule.
- d12249d: Link marks the current page or section in navigation. The spec adds a `current` parameter, and `<ds-link>` passes `aria-current` to the anchor inside it so assistive technology announces it. Link draws no current style; the navigation around it does.

### Patch Changes

- de29719: Tab in Dialog wraps to a radio group's checked option instead of its first or last one. Alert also skips unchecked options when it moves focus after being dismissed.
- 3390558: The setup guide that `taproot setup` prints now covers the experimental color palettes: how to load one, and that token values in the spec are the default palette's.
- e56f747: Tabs scrolls its row to show a tab selected through `value`.
- Updated dependencies [6838a6d]
  - @taproot-ds/tokens@0.5.0

## 0.3.1

### Patch Changes

- b8f9072: Link uses the text color instead of the brand color, at rest and on hover. An inline link's underline thickens on hover, so hover still shows. A standalone link keeps no underline at rest and an underline on hover.
- b01dfa7: Long and odd data. A long string with no spaces, such as an email address, now wraps inside Card's title and body, Alert's label and body, Link, and the label, hint, and error of the form controls, instead of running past the edge. Avatar initials keep an emoji whole, skip a suffix such as Jr or III when picking the last word, and show the placeholder when the name is an email address or has no letters.
- c80a12a: Accordion's trigger wraps a long string with no spaces instead of running past the edge.
- 11f67bc: Progress bar's label wraps a long string with no spaces instead of running past the edge. A tab is never wider than its tab row: a label longer than the whole row wraps inside its tab. Shorter labels stay on one line, and a row of tabs that does not fit still scrolls sideways.
- bda70d4: Motion and press feedback. Button shrinks slightly while pressed. Switch slides its thumb between the ends of the track. Dialog fades and grows in on opening and closes at once. Progress bar moves its fill with a transform instead of resizing it. Under reduced motion, Button does not shrink, Switch and Progress bar move at once, and Dialog only fades. Hover styles apply only where a pointer can hover, so a tap on a touch screen no longer leaves a control looking hovered. The `primitives.ease.out` token is now a stronger ease-out, `cubic-bezier(0.23, 1, 0.32, 1)`, and `primitives.duration.slow` is 280ms instead of 360ms.
- 026ed5d: Select draws its own arrow, inset by the control's padding. Before, the browser drew it, and Chrome placed it against the border. A disabled Select also shows its disabled colors at full strength, without the fade Chrome adds. The spec adds the `indicator` part, and the web component exposes it as `part="indicator"`.
- Updated dependencies [bda70d4]
- Updated dependencies [d010113]
  - @taproot-ds/tokens@0.4.0

## 0.3.0

### Minor Changes

- 21e0131: Ship a custom elements manifest, `dist/custom-elements.json`, and point to it with `customElements` in `package.json`. IDEs and framework tools read it for each element's attributes, properties, events, slots, and CSS parts. It is generated at build time from the implementation API tables and the spec, so it matches `taproot get <name> --impl web`.
- a57ca01: Add `<ds-slider>`, a form-associated slider for choosing one number from a range. It shows the current value beside the label, steps with the arrow, Page Up, Page Down, Home, and End keys, fires `input` while dragging and `change` once on release, and submits its value under `name`. `taproot get slider --impl web` lists its attributes and events.

### Patch Changes

- 3e35235: Control sizes come from tokens. A new semantic token, `semantic.indicator.width` (2px), sets the
  thickness of a selection bar such as the selected tab's underline. Checkbox, Radio group, Switch,
  and Tabs bind their box, dot, track, thumb, and indicator sizes in their spec records, and the web
  components read those tokens instead of fixed pixel values. The Switch track is now 32 by 20
  instead of 32 by 18, with the thumb centered; the other controls look the same.
- ca95092: An implementation folder's `README.md` now holds the setup every component of that implementation shares: installing the package, loading its styles and the optional page defaults, fonts, and registering elements. `taproot setup --impl <name>` and the MCP `setup` tool print it, the hosted snapshot carries it, and `get --impl` ends with a line pointing to it. The web implementation files no longer repeat the token stylesheet paragraph.
- 4484a22: Select and Text area now state a `forced-colors` rule. Tooltip's rationale records its maximum
  width. The action hierarchy example image says Taproot instead of Ember & Sage. The web
  implementation files for Button, Icon, Spinner, and Tabs explain why Button names itself with
  `aria-label` and the others with `label`.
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
- c112784: The web setup guide (`taproot setup --impl web`) now gives the font links and the exact module file to load without a bundler.
- Updated dependencies [3e35235]
- Updated dependencies [2ffce15]
- Updated dependencies [032a7c8]
  - @taproot-ds/tokens@0.3.0

## 0.2.0

### Minor Changes

- 01250c2: Rename the system to Taproot. `@stevegreco/design-system` is now `@taproot-ds/tokens`, `@stevegreco/web-components` is now `@taproot-ds/web-components`, and `@stevegreco/design-system-spec` is now `@taproot-ds/spec`. The `ds-spec` and `ds-spec-mcp` commands are now `taproot` and `taproot-mcp`, and the `design-system-spec` MCP server is now `taproot`. CSS variables, element tags, and class names keep the `ds` prefix.

### Patch Changes

- Updated dependencies [01250c2]
  - @taproot-ds/tokens@0.2.0

## 0.1.1

### Patch Changes

- 2f27473: `get --impl web` now tells agents to install the tokens package and load its stylesheet, for every
  component. The web implementation files also cover validating a form in your own code and building
  a select-all checkbox, and the form field pattern says a reset leaves an error set.
- cbf6aa3: The docs site no longer has a page per component, so the format reference and READMEs no longer
  mention those pages.
- 1d6f517: `validate` no longer rejects a token reference for naming a color, radius, or border primitive. The
  format leaves token tiers to the adopter, so this system's rule moved to its own content test. Button's
  implementation guidance now leaves variant and disabled guidance to the spec.

## 0.1.0

### Minor Changes

- 319b0cf: First release through Changesets. Tokens ship their DTCG source files and web components ship their
  implementation mappings, so an installed `ds-spec` can answer `tokens --resolve` and `get --impl web`.

### Patch Changes

- Updated dependencies [319b0cf]
  - @stevegreco/design-system@0.1.1

## 0.0.1

Breaking. Requires `@stevegreco/design-system` 0.1.0.

- The package is renamed to `@stevegreco/web-components`.
- Button's sizes are now `small` and `medium`, matching Icon, Spinner, and Avatar. Replace
  `size="sm"` with `size="small"` and `size="md"` with `size="medium"`.
- Button's `ghost` variant is now `tertiary`, and its `danger` variant is now `destructive`. Each
  uses the word of the semantic intent it applies, and `danger` now names a status only (Alert,
  Badge). Replace `variant="ghost"` with `variant="tertiary"` and `variant="danger"` with
  `variant="destructive"`.
- Button reads semantic tokens directly. The `--component-button-*` variables are gone, so
  overriding them no longer changes Button.
