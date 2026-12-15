import { copyFile, readFile, writeFile, rm } from "node:fs/promises";
import { createCombinedCss, createPaletteCss } from "./build-css-utils.js";
import { PALETTES } from "./style-dictionary.config.js";

const primitivesPath = "dist/css/primitives.css";
const semanticLightPath = "dist/css/semantic.light.css";
const semanticDarkSystemPath = "dist/css/semantic.dark.system.css";
const semanticDarkPath = "dist/css/semantic.dark.css";
const outputPath = "dist/css/tokens.css";

const [primitives, semanticLight, semanticDarkSystem, semanticDark] = await Promise.all([
  readFile(primitivesPath, "utf8"),
  readFile(semanticLightPath, "utf8"),
  readFile(semanticDarkSystemPath, "utf8"),
  readFile(semanticDarkPath, "utf8"),
]);

const combined = createCombinedCss({
  primitives,
  semanticLight,
  semanticDarkSystem,
  semanticDark,
});

await writeFile(outputPath, combined, "utf8");

await Promise.all([
  rm(primitivesPath),
  rm(semanticLightPath),
  rm(semanticDarkSystemPath),
  rm(semanticDarkPath),
]);

// One stylesheet per optional palette, published as `@taproot-ds/tokens/palettes/<name>`.
await Promise.all(
  PALETTES.map(async (palette) => {
    const parts = `dist/css/palettes/${palette}`;
    const [light, darkSystem, dark] = await Promise.all(
      ["light", "dark.system", "dark"].map((part) => readFile(`${parts}/${part}.css`, "utf8")),
    );
    await writeFile(`${parts}.css`, createPaletteCss({ light, darkSystem, dark }), "utf8");
    await rm(parts, { recursive: true });
  }),
);

// The optional page defaults (guideline.page-setup), published as `@taproot-ds/tokens/base`.
await copyFile("src/css/base.css", "dist/css/base.css");
