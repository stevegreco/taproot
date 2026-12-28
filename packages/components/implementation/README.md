# Web components setup

What every web component needs, once per project. Each component's own file in this folder maps its
API; `taproot setup --impl web` prints this one.

## Install

```bash
pnpm add @taproot-ds/web-components @taproot-ds/tokens
pnpm add -D @taproot-ds/spec
```

`@taproot-ds/spec` gives agents the `taproot` command and MCP server. With the other two packages
installed beside it, it finds their API names and token values on its own, with no config file.

## Load the styles

Load the token stylesheet once, at the application root, before any component renders. Without it,
the components have no colors, spacing, or type. The optional base stylesheet styles the page
around them: the base font, text color, background, and a type recipe for each heading level
(`guideline.page-setup`). The components style only themselves.

```js
import "@taproot-ds/tokens/css";
import "@taproot-ds/tokens/base"; // optional page defaults
```

Without a bundler, link the files from the tokens package instead:

```html
<link rel="stylesheet" href="/node_modules/@taproot-ds/tokens/dist/css/tokens.css" />
<link rel="stylesheet" href="/node_modules/@taproot-ds/tokens/dist/css/base.css" />
```

The components read semantic tokens directly, so they follow the active theme. Without
`data-theme` on the root element, the theme follows the person's system setting, so a page can open
dark. A product that wants light by default sets `data-theme="light"`; `"dark"` forces dark:

```html
<html data-theme="light"></html>
```

The tokens a component reads are not a customization API.

## Use another palette (experimental)

The tokens package also has the palettes `fjord`, `flint`, `loam`, `pine`, `spruce`, and
`tidal`. A palette changes color and shadow values and keeps every token name, so components and
styles that use tokens need no changes. Use one only when the project asks for it. Load its
stylesheet with the tokens and name it on the root `<html>` element. Both are needed:

```js
import "@taproot-ds/tokens/css";
import "@taproot-ds/tokens/palettes/pine";
```

```html
<html data-palette="pine"></html>
```

Without a bundler, link `dist/css/palettes/pine.css` from the tokens package.

`data-palette` works only on the root element. It combines with `data-theme`, and every palette has
a light and a dark theme. Without the attribute, the default palette applies.

Token values from `taproot tokens --resolve` are always the default palette's. For a palette's
values, read `dist/css/palettes/<name>.css` in the tokens package.

## Fonts

The font tokens name Lora, Source Sans 3, and JetBrains Mono, with system fallbacks. The packages do
not ship the font files. On the web, load them from Google Fonts in the document head, before the
token stylesheet:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..700&family=Source+Sans+3:wght@300..900&family=JetBrains+Mono:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```

## Register the elements

Import the package root once to register every element under its `ds-` tag:

```js
import "@taproot-ds/web-components";
```

Or import one component's module and call its define function, as each component's Import section
shows. A define function takes another tag name when `ds-` names collide.

The modules are standard ES modules with no runtime dependencies. Without a bundler, import the
package root's file directly, or map the bare package name to it with an import map:

```html
<script type="module" src="/node_modules/@taproot-ds/web-components/src/index.js"></script>
```

One component's module is `src/<name>.js` in the same folder.

## Set up agents

So that every later agent session queries the spec instead of guessing, add the output of
`node_modules/.bin/taproot help agents` to the project's agent instructions (`AGENTS.md`, or the
file your agent reads). For agents without a terminal, register the MCP server. In Claude Code,
that is `.mcp.json`:

```json
{
  "mcpServers": {
    "taproot": {
      "command": "node_modules/.bin/taproot-mcp"
    }
  }
}
```

To check the setup, build one page with a component or two. Read each one with
`taproot get <name> --impl web` first, and review the page with `taproot rules`.

