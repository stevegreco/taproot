/**
 * Component stylesheets take shared decisions from semantic tokens. A raw color
 * value or a palette variable skips the theme, and a hand-written focus ring or
 * border width, or a size in pixels, drifts from the rest. Nothing else catches
 * any of these.
 */
import { expect, test } from "vitest";

const stylesheets = Object.entries(
  import.meta.glob("../src/*.css", { query: "?raw", import: "default", eager: true }),
).map(([file, css]) => [file.slice("../src/".length), css]);

const rawColor =
  /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|--ds-primitives-color-/gi;

test("finds the stylesheets in src/", () => {
  expect(stylesheets.length).toBeGreaterThan(0);
});

const withoutComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

test.each(stylesheets)("%s uses no raw colors", (_file, css) => {
  expect(withoutComments(css).match(rawColor) ?? []).toEqual([]);
});

test.each(stylesheets)("%s takes radius and border width from semantic tokens", (_file, css) => {
  expect(withoutComments(css).match(/--ds-primitives-(?:radius|border)-[\w-]+/g) ?? []).toEqual([]);
  expect(withoutComments(css).match(/border(?:-[\w-]+)?:\s*\d+px\b/g) ?? []).toEqual([]);
});

test.each(stylesheets)("%s draws focus rings with the shared focus tokens", (_file, css) => {
  const outlines = withoutComments(css).match(/outline(?:-offset)?:[^;]+/g) ?? [];
  const handWritten = outlines.filter(
    (declaration) =>
      declaration !== "outline: none" && !declaration.includes("--ds-semantic-focus-"),
  );
  expect(handWritten).toEqual([]);
});

// Sizes come from tokens too, so geometry follows a token change instead of
// drifting in one stylesheet. Derive a value with calc() from tokens.
test.each(stylesheets)("%s writes no lengths in pixels", (_file, css) => {
  expect(withoutComments(css).match(/(?<![\w-])\d*\.?\d+px\b/g) ?? []).toEqual([]);
});

// A tap on a touch screen leaves :hover applied until the next tap elsewhere, so
// a hover style would stick. Hover styles apply only where a pointer can hover.
// Forced-colors overrides of a hover style are exempt: they only undo it.
test.each(stylesheets)("%s applies hover styles only where a pointer can hover", (_file, css) => {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  const ungated = [];
  const walk = (rules, gated) => {
    for (const rule of rules) {
      const condition = rule.conditionText ?? "";
      if (rule.cssRules && !rule.selectorText) {
        walk(
          rule.cssRules,
          gated ||
            condition.includes("forced-colors") ||
            condition === "(hover: hover) and (pointer: fine)",
        );
      } else if (rule.selectorText?.includes(":hover") && !gated) {
        ungated.push(rule.selectorText);
      }
    }
  };
  walk(sheet.cssRules, false);
  expect(ungated).toEqual([]);
});
