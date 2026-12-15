import { test } from "vitest";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PALETTES } from "../style-dictionary.config.js";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf-8");
const names = (css) => new Set([...css.matchAll(/^\s*(--[\w-]+):/gm)].map(([, name]) => name));

function leafPaths(node, path = []) {
  if ("$value" in node) return [path.join(".")];
  return Object.entries(node).flatMap(([key, child]) => leafPaths(child, [...path, key]));
}

test("every palette source file is built", () => {
  const files = readdirSync(new URL("../src/tokens/palettes", import.meta.url));
  assert.deepEqual(files.sort(), PALETTES.map((name) => `${name}.tokens.json`).sort());
});

for (const palette of PALETTES) {
  test(`${palette} only replaces values of existing primitives`, () => {
    const base = new Set(leafPaths(JSON.parse(read("src/tokens/primitives.tokens.json"))));
    const own = leafPaths(JSON.parse(read(`src/tokens/palettes/${palette}.tokens.json`)));
    assert.deepEqual(
      own.filter((path) => !base.has(path)),
      [],
    );
  });

  test(`${palette} covers every color in light, system dark, and explicit dark`, () => {
    const published = names(read("dist/css/tokens.css"));
    const colors = [...published].filter((name) => name.startsWith("--ds-semantic-color-"));
    const css = read(`dist/css/palettes/${palette}.css`);

    assert.deepEqual(
      [...names(css)].filter((name) => !published.has(name)),
      [],
      "a palette must not add a variable",
    );

    const root = `:root[data-palette="${palette}"]`;
    for (const selector of [root, `${root}:not([data-theme])`, `${root}[data-theme="dark"]`]) {
      const start = css.indexOf(`${selector} {`);
      assert.notEqual(start, -1, `${selector} is missing`);
      const block = names(css.slice(start, css.indexOf("}", start)));
      assert.deepEqual(
        colors.filter((name) => !block.has(name)),
        [],
        `${selector} leaves a default color showing`,
      );
    }
  });
}
