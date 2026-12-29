# Changelog

## 0.6.1

### Patch Changes

- 39c4496: Muted and brand text are readable on the selected fill. `foreground.muted` and `foreground.brand.default` now meet 4.5:1 on `background.selected` in every palette, light and dark, and the build checks both. The selected fill is slightly lighter in the default light theme, and slightly darker in the dark themes of the default, `pine`, `spruce`, and `tidal` palettes.

## 0.6.0

### Minor Changes

- 785fd9e: Add three experimental color palettes: `fjord` (deep teal-blue), `flint` (near-black), and `loam` (rust). Each sits on a neutral page with white surfaces. Load `@taproot-ds/tokens/palettes/<name>` with the tokens and set `data-palette="<name>"` on `<html>`.
- 483e84b: A cleaner default look, in every palette:
  
  - Headings use Source Sans 3 at semibold weight instead of Lora. `--ds-primitives-font-display` is still Lora, for a logotype or editorial text, and nothing else needs that font now.
  - New `background.selected` and `foreground.selected` colors mark the selected item in navigation, lists, and rows. They look different from every status color. Use them instead of `background.brand.muted`.
  - In the dark theme, primary actions have a light fill with dark text, so the button is easy to see. Hover and pressed get lighter. The solid brand fill changes the same way, so the bar of a Progress bar stands out from its track.
  - Corners are tighter: `radius.control` is 8px (was 10px) and `radius.surface` is 12px (was 14px).

### Patch Changes

- a54c2cc: The published package includes its `CHANGELOG.md`.

## 0.5.0

### Minor Changes

- 6838a6d: Add three experimental color palettes: `pine`, `spruce`, and `tidal`. Load `@taproot-ds/tokens/palettes/<name>` with the tokens and set `data-palette="<name>"` on `<html>`. Each works in light and dark and keeps every token name. The default colors do not change.

## 0.4.0

### Minor Changes

- d010113: The dark theme uses neutral grays instead of the green-tinted `blueSmoke` scale, with a new `gray.975` primitive for sunken wells. The brand and primary-action fill is the same rust (`robRoy.700`, stepping to `.800` and `.900`) with white content in both themes; dark primary borders use `robRoy.500`, `.400` and `.300`, and dark focus uses `robRoy.500`. Light `background.muted` is `gray.100`.

### Patch Changes

- bda70d4: Motion and press feedback. Button shrinks slightly while pressed. Switch slides its thumb between the ends of the track. Dialog fades and grows in on opening and closes at once. Progress bar moves its fill with a transform instead of resizing it. Under reduced motion, Button does not shrink, Switch and Progress bar move at once, and Dialog only fades. Hover styles apply only where a pointer can hover, so a tap on a touch screen no longer leaves a control looking hovered. The `primitives.ease.out` token is now a stronger ease-out, `cubic-bezier(0.23, 1, 0.32, 1)`, and `primitives.duration.slow` is 280ms instead of 360ms.

## 0.3.0

### Minor Changes

- 3e35235: Control sizes come from tokens. A new semantic token, `semantic.indicator.width` (2px), sets the
  thickness of a selection bar such as the selected tab's underline. Checkbox, Radio group, Switch,
  and Tabs bind their box, dot, track, thumb, and indicator sizes in their spec records, and the web
  components read those tokens instead of fixed pixel values. The Switch track is now 32 by 20
  instead of 32 by 18, with the thumb centered; the other controls look the same.
- 032a7c8: Add `guideline.page-setup`, which says what the page around the components needs: the base font, text color, background, and a type recipe for each heading level. The agent instructions point to it. `@taproot-ds/tokens` adds an optional base stylesheet, `@taproot-ds/tokens/base`, that applies those defaults with zero specificity.

### Patch Changes

- 2ffce15: Raise the dark theme's `border.subtle` from `gray.800` to `gray.700`, so it measures 1.38:1 on
  `background.surface` instead of 1.06:1 and a Divider inside a Card is visible. On
  `background.default` it goes from 1.45:1 to 1.89:1. Divider's spec drops the known issue.

## 0.2.0

### Minor Changes

- 01250c2: Rename the system to Taproot. `@stevegreco/design-system` is now `@taproot-ds/tokens`, `@stevegreco/web-components` is now `@taproot-ds/web-components`, and `@stevegreco/design-system-spec` is now `@taproot-ds/spec`. The `ds-spec` and `ds-spec-mcp` commands are now `taproot` and `taproot-mcp`, and the `design-system-spec` MCP server is now `taproot`. CSS variables, element tags, and class names keep the `ds` prefix.

## 0.1.1

### Patch Changes

- 319b0cf: First release through Changesets. Tokens ship their DTCG source files and web components ship their
  implementation mappings, so an installed `ds-spec` can answer `tokens --resolve` and `get --impl web`.

## 0.1.0

Breaking. The CSS prefix, color primitives, the component tier, and several token names change in
one release.
The reasons are in [ADR 0003](docs/adr/0003-token-tier-consumption.md) and the
[semantic naming plan](docs/semantic-naming-plan.md).

- **New recipe: `semantic.typography.title`.** Body-size, semibold text for the title above body copy.
  Alert and Dialog use it.
- **New shape roles:** `semantic.radius.compact`, `semantic.border.width`, `semantic.focus.width`, and
  `semantic.focus.offset`. Every component border and focus ring uses them.
- Every semantic color role now has a description.
- **Every CSS variable starts with `--ds-`.** `--semantic-*` is now `--ds-semantic-*` and
  `--primitives-*` is now `--ds-primitives-*`, so a consumer's own variables cannot collide with
  ours. Token paths in JSON are unchanged. `CSS_PREFIX` from `./flatten` holds the prefix.
- **Color primitives are no longer CSS variables.** `tokens.css` drops every
  `--primitives-color-*` variable. Use the semantic color token for the role instead. The palette is
  still in `primitives.json`.
- **The package's main entry is the CSS.** `main` and the `.` export now point at
  `dist/css/tokens.css` instead of `dist/tokens/primitives.json`. Import
  `@stevegreco/design-system/tokens/primitives` for the primitive JSON.
- **The component tier is gone.** `--component-button-*`, `components.json`, and the
  `./tokens/components` export are removed. Each Button token aliased a semantic or primitive token,
  so use that token directly. `pnpm spec tokens button` lists them.
- **Typography recipes use the `sm`, `md`, `lg` size words.**
- **`foreground.on.brand.default` is now `foreground.on.brand`**, matching
  `foreground.on.action.primary`.

### Renamed tokens

The CSS variable follows the same rename: `semantic.typography.body.default.fontSize` was
`--semantic-typography-body-default-font-size` and is now `--ds-semantic-typography-body-md-font-size`.

| Before                                       | After                                |
| -------------------------------------------- | ------------------------------------ |
| `semantic.typography.heading.large.*`        | `semantic.typography.heading.lg.*`   |
| `semantic.typography.heading.default.*`      | `semantic.typography.heading.md.*`   |
| `semantic.typography.heading.small.*`        | `semantic.typography.heading.sm.*`   |
| `semantic.typography.body.default.*`         | `semantic.typography.body.md.*`      |
| `semantic.typography.body.small.*`           | `semantic.typography.body.sm.*`      |
| `semantic.typography.label.default.*`        | `semantic.typography.label.md.*`     |
| `semantic.typography.label.small.*`          | `semantic.typography.label.sm.*`     |
| `semantic.typography.code.default.*`         | `semantic.typography.code.md.*`      |
| `semantic.typography.code.small.*`           | `semantic.typography.code.sm.*`      |
| `semantic.color.foreground.on.brand.default` | `semantic.color.foreground.on.brand` |
