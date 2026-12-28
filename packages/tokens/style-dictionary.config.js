import { CSS_PREFIX } from "./src/flatten.js";

export const THEMES = ["light", "dark"];

// Optional color palettes. Each file replaces the values of existing color and
// shadow primitives and never adds a token, so light and dark resolve through
// the same semantic files as the default palette.
export const PALETTES = ["fjord", "flint", "loam", "pine", "spruce", "tidal"];

export const PRIMITIVES_SOURCE = "src/tokens/primitives.tokens.json";

export function semanticThemeSource(theme) {
  return `src/tokens/semantic/${theme}.tokens.json`;
}

// Shared by semanticConfig, the meta format, and descriptions.test.js.
// A new semantic file belongs here, so the build and the group-description
// check see it together.
export const SHARED_SEMANTIC_SOURCES = [
  "src/tokens/semantic/shape.tokens.json",
  "src/tokens/semantic/typography.tokens.json",
];

export function semanticDescriptionSources(theme) {
  return [semanticThemeSource(theme), ...SHARED_SEMANTIC_SOURCES];
}

export function semanticSources(theme) {
  return [PRIMITIVES_SOURCE, ...semanticDescriptionSources(theme)];
}

export const primitivesConfig = {
  source: [PRIMITIVES_SOURCE],
  platforms: {
    css: {
      transformGroup: "css",
      prefix: CSS_PREFIX,
      buildPath: "dist/css/",
      files: [
        {
          destination: "primitives.css",
          format: "css/variables",
          // Color primitives stay out of the CSS so consumers reach color only
          // through themed semantic tokens. primitives.json keeps them for the
          // docs swatches and audits.
          filter: (token) => token.path[0] === "primitives" && token.path[1] !== "color",
          options: {
            selector: ":root",
          },
        },
      ],
    },
    tokensJson: {
      transformGroup: "js",
      buildPath: "dist/tokens/",
      files: [
        {
          destination: "primitives.json",
          format: "json/nested",
        },
      ],
    },
  },
};

export function semanticConfig(theme) {
  const cssFiles = [
    {
      destination: `semantic.${theme}.css`,
      format: "css/variables",
      filter: (token) => token.path[0] === "semantic",
      options: {
        selector: theme === "light" ? ":root" : `:root[data-theme="${theme}"]`,
      },
    },
  ];

  if (theme === "dark") {
    cssFiles.push({
      destination: "semantic.dark.system.css",
      format: "css/variables",
      filter: (token) => token.path[0] === "semantic",
      options: {
        selector: ":root:not([data-theme])",
      },
    });
  }

  return {
    source: semanticSources(theme),
    platforms: {
      css: {
        transformGroup: "css",
        prefix: CSS_PREFIX,
        buildPath: "dist/css/",
        files: cssFiles,
      },
      tokensJson: {
        transformGroup: "js",
        buildPath: "dist/tokens/",
        files: [
          {
            destination: `semantic.${theme}.json`,
            format: "json/nested",
            filter: (token) => token.path[0] === "semantic",
          },
          // Descriptions are identical across themes. Emit the map once, from
          // light, so the dark build cannot overwrite it with a second copy.
          ...(theme === "light"
            ? [
                {
                  destination: "semantic.meta.json",
                  format: "json/semantic-meta",
                  filter: (token) => token.path[0] === "semantic",
                },
              ]
            : []),
        ],
      },
    },
  };
}

export function paletteSource(palette) {
  return `src/tokens/palettes/${palette}.tokens.json`;
}

const isPaletteToken = ({ path }) =>
  path[0] === "semantic" && (path[1] === "color" || path[1] === "elevation");

// One palette in one theme. The selectors outrank tokens.css, so a palette
// stylesheet works whichever order the two load in.
export function paletteConfig(palette, theme) {
  const root = `:root[data-palette="${palette}"]`;
  const file = (name, selector, filter) => ({
    destination: `${name}.css`,
    format: "css/variables",
    filter,
    options: { selector },
  });

  return {
    include: [PRIMITIVES_SOURCE],
    source: [paletteSource(palette), ...semanticDescriptionSources(theme)],
    platforms: {
      css: {
        transformGroup: "css",
        prefix: CSS_PREFIX,
        buildPath: `dist/css/palettes/${palette}/`,
        files:
          theme === "light"
            ? [
                file(
                  "light",
                  root,
                  (token) =>
                    isPaletteToken(token) ||
                    (token.path[0] === "primitives" && token.path[1] === "shadow"),
                ),
              ]
            : [
                file("dark.system", `${root}:not([data-theme])`, isPaletteToken),
                file("dark", `${root}[data-theme="dark"]`, isPaletteToken),
              ],
      },
      // Read by the audits, not exported from the package.
      tokensJson: {
        transformGroup: "js",
        buildPath: `dist/tokens/palettes/${palette}/`,
        files: [
          {
            destination: `semantic.${theme}.json`,
            format: "json/nested",
            filter: (token) => token.path[0] === "semantic",
          },
          ...(theme === "light"
            ? [
                {
                  destination: "primitives.json",
                  format: "json/nested",
                  filter: (token) => token.path[0] === "primitives",
                },
              ]
            : []),
        ],
      },
    },
  };
}

export function getAllConfigs() {
  return [
    primitivesConfig,
    ...THEMES.map(semanticConfig),
    ...PALETTES.flatMap((palette) => THEMES.map((theme) => paletteConfig(palette, theme))),
  ];
}
