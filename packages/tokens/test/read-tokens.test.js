// Public token-loading contracts for the fixed primitive tier and the
// theme-specific semantic tier.

import { test } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadTokens } from "../src/read-tokens.js";

const byPath = (tokens) => new Map(tokens.map((t) => [t.path, t.value]));

const readJson = (url) => JSON.parse(readFileSync(url, "utf-8"));

function sourceLeaves(object, parts = []) {
  const leaves = [];
  for (const [key, value] of Object.entries(object)) {
    const path = [...parts, key];
    if (value && typeof value === "object" && "$value" in value) {
      leaves.push([path.join("."), value.$value]);
    } else if (value && typeof value === "object") {
      leaves.push(...sourceLeaves(value, path));
    }
  }
  return leaves;
}

function hueDegrees(hex) {
  const [r, g, b] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  if (delta === 0) return 0;
  const sector =
    max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return (sector * 60 + 360) % 360;
}

test("loadTokens returns tokens for both themes", () => {
  for (const theme of ["light", "dark"]) {
    const tokens = loadTokens(theme);
    assert.ok(tokens.length > 0, `${theme} loaded no tokens — is dist/ built?`);
    assert.ok(
      tokens.some((t) => t.tier === "primitive"),
      `${theme} loaded no primitive tokens`,
    );
    assert.ok(
      tokens.some((t) => t.tier === "semantic"),
      `${theme} loaded no semantic tokens`,
    );
    assert.equal(
      tokens.some((t) => t.tier === "component"),
      false,
      `${theme} loaded component tokens, but the package publishes none`,
    );
  }
});

test("the theme argument changes semantic values", () => {
  const light = byPath(loadTokens("light"));
  const dark = byPath(loadTokens("dark"));

  for (const path of [
    "semantic.color.background.default",
    "semantic.color.background.surface",
    "semantic.color.foreground.default",
  ]) {
    assert.ok(light.has(path), `light: missing ${path}`);
    assert.ok(dark.has(path), `dark: missing ${path}`);
    assert.notEqual(light.get(path), dark.get(path), `${path} is identical across themes`);
  }
});

// ADR 0002: the rust primary fill is shared by both themes, but in dark the
// border takes lighter stops so it clears 3:1 against the dark page.
test("light primary action borders track their background in every interaction state", () => {
  for (const theme of ["light"]) {
    const semantic = readJson(
      new URL(`../src/tokens/semantic/${theme}.tokens.json`, import.meta.url),
    );
    const values = new Map(sourceLeaves(semantic));

    for (const state of ["default", "hover", "pressed"]) {
      assert.equal(
        values.get(`semantic.color.border.action.primary.${state}`),
        values.get(`semantic.color.background.action.primary.${state}`),
        `${theme}: primary ${state} border should match its background`,
      );
    }
  }
});

test("light is the default theme", () => {
  assert.deepEqual(loadTokens(), loadTokens("light"));
});

test("status colors expose only the accepted application contracts", () => {
  for (const theme of ["light", "dark"]) {
    const tokens = byPath(loadTokens(theme));

    for (const status of ["success", "warning", "info", "danger"]) {
      for (const application of ["background", "foreground", "border"]) {
        const path = `semantic.color.${application}.status.${status}.default`;
        assert.ok(tokens.has(path), `${theme}: missing ${path}`);
      }
    }

    const interactiveStatusPaths = [...tokens.keys()].filter(
      (path) =>
        path.startsWith("semantic.color.") &&
        path.includes(".status.") &&
        /\.(hover|pressed)$/.test(path),
    );
    assert.deepEqual(
      interactiveStatusPaths,
      [],
      `${theme}: status colors must not expose unaccepted interaction states`,
    );
  }
});

// ─── Secondary action background contracts ──────────────────────────────────

test("neutral actions publish one semantic token per interaction state", () => {
  for (const theme of ["light", "dark"]) {
    const tokens = byPath(loadTokens(theme));
    for (const state of ["default", "hover", "pressed"]) {
      const path = `semantic.color.background.action.secondary.${state}`;
      assert.ok(tokens.has(path), `${theme}: missing ${path}`);
    }
    for (const state of ["hover", "pressed"]) {
      const path = `semantic.color.background.action.tertiary.${state}`;
      assert.ok(tokens.has(path), `${theme}: missing ${path}`);
    }
    assert.equal(tokens.has("semantic.color.background.action.tertiary.default"), false);
    assert.equal(
      [...tokens.keys()].some((path) =>
        path.startsWith("semantic.color.background.action.stateLayer"),
      ),
      false,
      `${theme}: state layers must not leak into the semantic consumer API`,
    );
  }
});

test("secondary action bases use stable opaque neutral surfaces", () => {
  const semantic = readJson(new URL("../src/tokens/semantic/light.tokens.json", import.meta.url));
  const darkSemantic = readJson(
    new URL("../src/tokens/semantic/dark.tokens.json", import.meta.url),
  );
  const lightValues = new Map(sourceLeaves(semantic));
  const darkValues = new Map(sourceLeaves(darkSemantic));

  assert.equal(
    lightValues.get("semantic.color.background.action.secondary.default"),
    "{primitives.color.gray.25}",
  );
  assert.equal(
    darkValues.get("semantic.color.background.action.secondary.default"),
    "{primitives.color.gray.900}",
  );
});

test("tertiary actions publish direct hover and pressed tokens", () => {
  const expected = {
    light: {
      hover: "{primitives.color.grayAlpha.950.5}",
      pressed: "{primitives.color.grayAlpha.950.9}",
    },
    dark: {
      hover: "{primitives.color.grayAlpha.25.6}",
      pressed: "{primitives.color.grayAlpha.25.10}",
    },
  };

  for (const theme of ["light", "dark"]) {
    const semantic = readJson(
      new URL(`../src/tokens/semantic/${theme}.tokens.json`, import.meta.url),
    );
    const values = new Map(sourceLeaves(semantic));
    const tokens = byPath(loadTokens(theme));
    const base = "semantic.color.background.action.tertiary";

    assert.equal(values.get(`${base}.hover`), expected[theme].hover);
    assert.equal(values.get(`${base}.pressed`), expected[theme].pressed);
    assert.equal(values.has(`${base}.default`), false, `${theme}: tertiary rests transparent`);
    assert.ok(tokens.has(`${base}.hover`), `${theme}: missing tertiary hover token`);
    assert.ok(tokens.has(`${base}.pressed`), `${theme}: missing tertiary pressed token`);
    assert.equal(tokens.has(`${base}.default`), false);
  }
});

test("destructive action contracts are distinct from danger status contracts", () => {
  const expected = {
    light: {
      background: ["rust.700", "rust.800", "rust.900"],
      foreground: "gray.25",
    },
    dark: {
      background: ["rust.400", "rust.300", "rust.200"],
      foreground: "gray.950",
    },
  };

  for (const theme of ["light", "dark"]) {
    const semantic = readJson(
      new URL(`../src/tokens/semantic/${theme}.tokens.json`, import.meta.url),
    );
    const values = new Map(sourceLeaves(semantic));
    const states = ["default", "hover", "pressed"];

    for (const [index, state] of states.entries()) {
      const background = `semantic.color.background.action.destructive.${state}`;
      const border = `semantic.color.border.action.destructive.${state}`;
      const reference = `{primitives.color.${expected[theme].background[index]}}`;

      assert.equal(
        values.get(background),
        reference,
        `${theme}: ${background} must alias ${reference}`,
      );
      assert.equal(values.get(border), reference, `${theme}: ${border} must track its background`);
    }

    assert.equal(
      values.get("semantic.color.foreground.on.action.destructive"),
      `{primitives.color.${expected[theme].foreground}}`,
    );
    assert.notEqual(
      values.get("semantic.color.background.action.destructive.default"),
      values.get("semantic.color.background.status.danger.default"),
      `${theme}: destructive actions must not reuse a danger status fill`,
    );
  }
});

test("Rust stays categorically redder than the warm brand ramp", () => {
  const primitives = readJson(new URL("../src/tokens/primitives.tokens.json", import.meta.url));
  const colors = primitives.primitives.color;

  for (const stop of [400, 700]) {
    const brandHue = hueDegrees(colors.robRoy[stop].$value);
    const dangerHue = hueDegrees(colors.rust[stop].$value);
    assert.ok(
      brandHue - dangerHue >= 15,
      `rust.${stop} must stay at least 15° redder than robRoy.${stop}`,
    );
  }
});

// ────────────────────────────────────────────────────────────────────────────

test("semantic typography publishes eleven complete, theme-independent recipes", () => {
  const recipes = [
    "heading.lg",
    "heading.md",
    "heading.sm",
    "body.md",
    "body.sm",
    "title",
    "label.md",
    "label.sm",
    "eyebrow",
    "code.md",
    "code.sm",
  ];
  const properties = ["fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing"];
  const light = byPath(loadTokens("light"));
  const dark = byPath(loadTokens("dark"));
  const typographyPaths = [...light.keys()].filter((path) =>
    path.startsWith("semantic.typography."),
  );

  assert.equal(typographyPaths.length, recipes.length * properties.length);

  for (const recipe of recipes) {
    for (const property of properties) {
      const path = `semantic.typography.${recipe}.${property}`;
      assert.ok(light.has(path), `light: missing ${path}`);
      assert.ok(dark.has(path), `dark: missing ${path}`);
      assert.equal(light.get(path), dark.get(path), `${path} should be theme-independent`);
    }
  }

  assert.equal(light.get("semantic.typography.heading.lg.fontSize"), "30px");
  assert.equal(light.get("semantic.typography.heading.sm.fontSize"), "20px");
  assert.equal(light.get("semantic.typography.eyebrow.letterSpacing"), "0.08em");
});
