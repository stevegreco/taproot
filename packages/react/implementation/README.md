# React components setup

What every React component needs, once per project. Each component's own file in this folder maps
its API; `taproot setup --impl react` prints this one.

## Install

```bash
pnpm add @taproot-ds/react-components @taproot-ds/tokens
pnpm add -D @taproot-ds/spec
```

The components need React 19. `@taproot-ds/spec` gives agents the `taproot` command and MCP server.
With the other two packages installed beside it, it finds their API names and token values on its
own, with no config file.

## Load the styles

Load the token stylesheet and the component stylesheet once, before rendering. Without the tokens,
the components have no colors, spacing, or type. The optional base stylesheet styles the page
around them: the base font, text color, background, and a type recipe for each heading level
(`guideline.page-setup`). The components style only themselves.

```tsx
import "@taproot-ds/tokens/css";
import "@taproot-ds/tokens/base"; // optional page defaults
import "@taproot-ds/react-components/style.css";
```

The components read semantic tokens directly, so they follow the active theme. Without
`data-theme` on the root element, the theme follows the person's system setting, so a page can open
dark. A product that wants light by default sets `data-theme="light"`; `"dark"` forces dark:

```html
<html data-theme="light"></html>
```

## Use another palette (experimental)

The tokens package also has the palettes `fjord`, `flint`, `loam`, `pine`, `spruce`, and
`tidal`. A palette changes color and shadow values and keeps every token name, so components and
styles that use tokens need no changes. Use one only when the project asks for it. Load its
stylesheet with the tokens and name it on the root `<html>` element. Both are needed:

```tsx
import "@taproot-ds/tokens/css";
import "@taproot-ds/tokens/palettes/pine";
```

```html
<html data-palette="pine"></html>
```

`data-palette` works only on the root element. It combines with `data-theme`, and every palette has
a light and a dark theme. Without the attribute, the default palette applies.

Token values from `taproot tokens --resolve` are always the default palette's. For a palette's
values, read `dist/css/palettes/<name>.css` in the tokens package.

## Fonts

The font tokens name Lora, Source Sans 3, and JetBrains Mono, with system fallbacks. The packages do
not ship the font files. The tokens package's readme has the links to load them.
