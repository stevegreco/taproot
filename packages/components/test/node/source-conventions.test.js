/**
 * Conventions of the hand-written web components that a reviewer used to catch from prose.
 * Each check reads files, so it runs in Node, and each failure message says what to do instead.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const pkg = fileURLToPath(new URL("../..", import.meta.url));
const read = (...parts) => readFileSync(path.join(pkg, ...parts), "utf8");
const list = (dir, ext) =>
  readdirSync(path.join(pkg, dir)).filter(
    (file) => file.endsWith(ext) && !file.startsWith("index."),
  );

const sources = list("src", ".js").map((file) => [file, read("src", file)]);
const stylesheets = list("src", ".css").map((file) => [file, read("src", file)]);
const tests = list("test", ".test.js").map((file) => [file, read("test", file)]);
const stripComments = (code) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");

/** From the `{` at `open`, the index just past its matching `}`. */
function blockEnd(code, open) {
  let depth = 0;
  for (let i = open; i < code.length; i++) {
    if (code[i] === "{") depth++;
    else if (code[i] === "}" && --depth === 0) return i + 1;
  }
  return code.length;
}

/** Each line of the source with an arrow callback declared on it, which runs later. */
const ARROW_EXPRESSION = /=>\s*(?!\{)[^;\n]*/g;

/**
 * What runs during every `constructor() { … }` in the file: each body without the bodies of
 * callbacks it declares (arrow functions and `function` expressions), which run later. Calls to
 * private methods are not followed, so set attributes in neither.
 */
function constructorBodies(code) {
  const bodies = [];
  for (const match of code.matchAll(/\bconstructor\s*\([^)]*\)\s*\{/g)) {
    const open = match.index + match[0].length - 1;
    let body = code.slice(open, blockEnd(code, open));
    for (let at; (at = body.search(/=>\s*\{|\bfunction\s*\w*\s*\([^)]*\)\s*\{/)) !== -1;) {
      const inner = body.indexOf("{", at);
      body = body.slice(0, at) + body.slice(blockEnd(body, inner));
    }
    bodies.push(body.replace(ARROW_EXPRESSION, ""));
  }
  return bodies.join("\n");
}

describe("web component sources", () => {
  it("finds the components", () => {
    expect(sources.length).toBeGreaterThan(10);
  });

  it.each(sources)("%s registers through defineElement, not customElements.define", (_f, code) => {
    // defineElement handles aliases, server rendering, and properties set before registration.
    expect(stripComments(code)).not.toMatch(/customElements\.define\(/);
    expect(code).toMatch(/const define\w+ =\s*defineElement\(\s*"ds-[a-z-]+",\s*Ds\w+,?\s*\)/);
  });

  it.each(sources)(
    "%s extends Base or ForwardsFocus(Base) from ./internal/element.js",
    (_f, code) => {
      expect(code).toMatch(/from "\.\/internal\/element\.js"/);
      const bases = [...code.matchAll(/^export class Ds\w+ extends ([^{]+)\{/gm)];
      expect(bases.length, "an exported Ds… class").toBeGreaterThan(0);
      for (const [, base] of bases) expect(base.trim()).toMatch(/^(Base|ForwardsFocus\(Base\))$/);
    },
  );

  it.each(sources)("%s sets no host attributes in its constructor", (_f, code) => {
    // Attribute changes during an upgrade never reach attributeChangedCallback.
    // Set role, name, and hidden state through ElementInternals instead.
    expect(stripComments(constructorBodies(code))).not.toMatch(
      /\bthis\.(setAttribute|toggleAttribute|removeAttribute)\(/,
    );
  });

  it.each(sources)(
    "%s exposes host semantics through ElementInternals, not attributes",
    (_f, code) => {
      // role and aria-* attributes on the host belong to the consumer.
      expect(stripComments(code)).not.toMatch(
        /\bthis\.(setAttribute|toggleAttribute|removeAttribute)\(\s*["'`](role|aria-[a-z]+)["'`]/,
      );
      expect(stripComments(code)).not.toMatch(/\bthis\.(role|aria[A-Z]\w*)\s*=[^=]/);
    },
  );
});

describe("web component stylesheets", () => {
  it.each(stylesheets)(
    "%s puts interaction pseudo-classes on the inner control, not :host",
    (_f, css) => {
      expect(css).not.toMatch(/:host\(\s*:(hover|focus|focus-visible|focus-within|active)\b/);
    },
  );

  it.each(stylesheets)(
    "%s consumes tokens and defines no --ds-* properties of its own",
    (_f, css) => {
      // There is no component token tier (tokens ADR 0003). Private custom properties use another prefix.
      expect(css).not.toMatch(/(^|[;{\s])--ds-[\w-]+\s*:/m);
    },
  );
});

describe("web component tests", () => {
  it.each(tests)("%s reads the accessibility tree of its own frame", (_f, code) => {
    // getFullAXTree with no frameId reads the top frame, not the test iframe, so a
    // hidden-from-AT assertion passes against a tree that never had the component.
    for (const [call] of code.matchAll(/getFullAXTree["'`][^)]*\)/g))
      expect(call).toMatch(/frameId/);
  });

  it.each(tests)("%s never sets token variables inline", (_f, code) => {
    // The setup file loads the real tokens.css. Compare with resolvedValue() from helpers/tokens.js.
    expect(code).not.toMatch(/setProperty\(\s*["'`]--ds-|style=["'`][^"'`]*--ds-/);
  });
});
