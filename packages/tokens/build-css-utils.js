export const SYSTEM_DARK_QUERY = "prefers-color-scheme: dark";

function indent(css) {
  return css
    .split("\n")
    .map((line) => (line ? `  ${line}` : line))
    .join("\n");
}

export function wrapInMediaQuery(css, query) {
  return `@media (${query}) {\n${indent(css.trim())}\n}`;
}

export function createCombinedCss({ primitives, semanticLight, semanticDarkSystem, semanticDark }) {
  const colorScheme = `:root {
  color-scheme: light;
}

@media (${SYSTEM_DARK_QUERY}) {
  :root:not([data-theme]) {
    color-scheme: dark;
  }
}

:root[data-theme="dark"] {
  color-scheme: dark;
}`;

  return [
    primitives,
    colorScheme,
    semanticLight,
    wrapInMediaQuery(semanticDarkSystem, SYSTEM_DARK_QUERY),
    semanticDark,
  ]
    .map((css) => css.trim())
    .join("\n\n")
    .concat("\n");
}

// Only the colors and shadows that differ by palette. tokens.css still supplies
// everything else, including color-scheme.
export function createPaletteCss({ light, darkSystem, dark }) {
  return [light, wrapInMediaQuery(darkSystem, SYSTEM_DARK_QUERY), dark]
    .map((css) => css.trim())
    .join("\n\n")
    .concat("\n");
}
