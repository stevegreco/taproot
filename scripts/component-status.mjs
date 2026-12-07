#!/usr/bin/env node
/**
 * The definition of done for a component, by phase. Each phase is its own
 * commit in the component's pull request, in order:
 *
 *   spec            a draft spec record
 *   implementation  runtime, tests, web API file, and stories
 *
 *   pnpm component:status <name> [--phase spec|implementation] [--impl <name>]
 *   pnpm component:status --changed [--base <ref>]
 *
 * `--changed` checks each component whose files differ from `--base` (default `origin/main`, or
 * `main` without a remote), committed or not, so a change is checked against the rules of what it
 * touched.
 *
 * With no phase, every phase is checked. The implementation phase checks each
 * implementation in `spec.config.json` that has a mapping file for the
 * component, so a component built only in React can pass. With none, it checks
 * the first configured implementation. `--impl` checks one by name. This script is the only complete
 * list. Exits 1 when a required file or
 * entry is missing, when `spec validate` reports an issue in the record
 * (a `TODO:` placeholder is one), or when a rationale entry names an unknown
 * checklist item. `warn` rows, such as untested MUST rules, do not fail.
 *
 * Lists that tests derive from the filesystem (content.test.js,
 * package-root.test.js) need no entry and are not checked here.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { validateFromConfig } from "../packages/spec/src/config.js";
import { loadSpec } from "../packages/spec/src/index.js";
import { RULE_TEST_FILES, testableMustRules, untestedRules } from "./lib/rule-coverage.mjs";

/**
 * The "decide what it ships" checklist. A spec settles an item with a
 * `rationale` entry whose `covers` names it, or with a parameter, state,
 * preference, rule, or rationale text that matches its keywords.
 */
const CHECKLIST = [
  {
    id: "disabled",
    label: "Disabled",
    question: "Can it be unavailable? Is it focusable, and is the reason shown?",
    keywords: /\bdisabled?\b/i,
  },
  {
    id: "selected",
    label: "Visited, selected, or checked",
    question: "Does it have a persistent on/off or visited state?",
    keywords: /\b(visited|selected|checked|pressed|toggle)\b/i,
  },
  {
    id: "loading",
    label: "Loading",
    question: "Can it wait on work? Does it block activation while it does?",
    keywords: /\b(loading|busy|pending)\b/i,
  },
  {
    id: "invalid",
    label: "Invalid",
    question: "Can its value be wrong? What message says so?",
    keywords: /\b(invalid|error)\b/i,
  },
  {
    id: "sizes",
    label: "Sizes",
    question: "More than one size, or a placement variant?",
    keywords: /\b(size|sizes|sm|md|lg)\b/i,
  },
  {
    id: "density",
    label: "Density",
    question: "Does it change in compact layouts, or does the layout handle that?",
    keywords: /\b(density|compact)\b/i,
  },
  {
    id: "icon-only",
    label: "Icon-only",
    question: "Can it render without text? Where does its accessible name come from?",
    keywords: /\b(icon-only|icon only|unlabeled|accessible ?name)\b/i,
  },
  {
    id: "right-to-left",
    label: "Right-to-left",
    question: "Does anything mirror when the direction is right-to-left?",
    keywords: /\b(rtl|right-to-left|mirror)/i,
  },
  {
    id: "reduced-motion",
    label: "Reduced motion",
    question: "Does it animate? What happens when the user prefers reduced motion?",
    keywords: /\b(reduced[- ]?motion|animate|transition|motion)/i,
  },
  {
    id: "forced-colors",
    label: "High contrast and forced colors",
    question: "Does every state stay visible without color alone?",
    keywords: /\b(forced[- ]colors|high contrast)\b/i,
  },
];

/**
 * The files a built component needs, by implementation technology, besides the mapping file in
 * the implementation's configured folder. Paths are relative to the package that holds that
 * folder. RULE_TEST_FILES names the tests that count toward rule coverage. Storybook shows only
 * the web components (ADR 0007), so only they need stories.
 */
const TECHNOLOGY_FILES = {
  "web-component": (slug) => ({
    files: [
      `src/${slug}.js`,
      `src/${slug}.css`,
      `src/${slug}.d.ts`,
      `test/${slug}.test.js`,
      `test/host-checks/${slug}.js`,
    ],
    repoFiles: [`apps/storybook/stories/${slug}.stories.js`],
  }),
  react: (slug) => ({
    files: [`src/${slug}/${pascal(slug)}.tsx`, `src/${slug}/${slug}.css`, `test/${slug}.test.tsx`],
    repoFiles: [],
  }),
};

const PHASES = ["spec", "implementation"];
const root = fileURLToPath(new URL("../", import.meta.url));
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    phase: { type: "string" },
    impl: { type: "string" },
    changed: { type: "boolean" },
    base: { type: "string" },
  },
});
if (values.changed) checkChanged(values.base);
const slug = positionals[0];
const phase = values.phase;
const config = JSON.parse(readFileSync(path.join(root, "spec.config.json"), "utf8"));
const implementations = Object.entries(config.implementations ?? {});
const schema = JSON.parse(
  readFileSync(path.join(root, "packages/spec/src/schema/spec-record.schema.json"), "utf8"),
);
if (
  !slug ||
  !new RegExp(schema.$defs.name.pattern).test(slug) ||
  (phase && !PHASES.includes(phase)) ||
  (values.impl && !implementations.some(([name]) => name === values.impl))
) {
  console.error(
    `Usage: pnpm component:status <name> [--phase ${PHASES.join("|")}] [--impl ${implementations.map(([name]) => name).join("|")}]   (for example: checkbox)\n       pnpm component:status --changed [--base <ref>]`,
  );
  process.exit(2);
}
const inPhase = (name) => !phase || phase === name;

const specPath = `packages/spec/content/components/${slug}/${slug}.spec.yaml`;
const mappingPath = ([, entry]) => `${entry.folder}/${slug}.md`;
const built = implementations.filter((impl) => existsSync(path.join(root, mappingPath(impl))));
const read = (file) => {
  const full = path.join(root, file);
  return existsSync(full) ? readFileSync(full, "utf8") : null;
};

let missing = 0;
const row = (ok, label, detail = "") => {
  if (ok === false) missing += 1;
  const mark = ok === true ? "ok  " : ok === false ? "MISS" : "warn";
  console.log(`  ${mark}  ${label}${detail ? `  (${detail})` : ""}`);
};

const specSource = read(specPath);
let spec;
if (specSource) {
  const requireFromSpec = createRequire(path.join(root, "packages/spec/package.json"));
  spec = requireFromSpec("yaml").parse(specSource);
}

if (inPhase("spec")) {
  console.log(`\nSpec phase: component.${slug}`);
  row(Boolean(specSource), specPath);
  // A spec-phase commit lands a draft. With every phase checked, a component built in any
  // implementation skips this row, and the implementation phase requires the opposite.
  if (spec && (phase === "spec" || built.length === 0)) {
    row(
      spec.status === "draft",
      "status: draft",
      spec.status === "draft"
        ? "remove it in the implementation commit"
        : "the spec phase lands a draft",
    );
  }
  if (specSource) await validation();
  if (specSource) specTests();
}

if (inPhase("implementation")) {
  console.log(`\nImplementation phase: component.${slug}`);
  const checked = values.impl
    ? implementations.filter(([name]) => name === values.impl)
    : built.length
      ? built
      : implementations.slice(0, 1);
  if (!values.impl && implementations.length > 1) {
    const names = checked.map(([name]) => name).join(", ");
    const others = implementations.filter((impl) => !checked.includes(impl));
    console.log(
      `  Checking ${names}${built.length ? "" : " (no implementation has a mapping file yet)"}.` +
        (others.length
          ? ` Not built: ${others.map(([name]) => name).join(", ")} (check one with --impl).`
          : ""),
    );
  }
  const tests = [];
  for (const impl of checked) {
    const [name, entry] = impl;
    const kind = TECHNOLOGY_FILES[entry.technology];
    console.log(`\n  ${name} (${entry.technology})`);
    row(existsSync(path.join(root, mappingPath(impl))), mappingPath(impl));
    if (!kind) {
      row(
        "warn",
        `no file list for the technology ${entry.technology}`,
        "only the mapping file is checked",
      );
      continue;
    }
    const pkg = path.posix.dirname(entry.folder);
    const { files, repoFiles } = kind(slug);
    for (const file of [...files.map((f) => `${pkg}/${f}`), ...repoFiles]) {
      row(existsSync(path.join(root, file)), file);
    }
    tests.push(RULE_TEST_FILES[entry.technology](slug).map((file) => `${pkg}/${file}`));
  }
  if (spec) {
    const draft = spec.status === "draft";
    row(!draft, "spec has no status: draft", draft ? "remove it now that it is built" : "");
    checklist(spec);
    const rules = await componentRules(spec);
    for (const test of tests) ruleCoverage(rules, test);
  } else {
    console.log("\n  Decide-what-it-ships items (no spec yet)");
    for (const item of CHECKLIST) console.log(`  todo  ${item.label}: ${item.question}`);
  }
}

console.log(missing ? `\n${missing} required item(s) missing.` : "\nNo required items missing.");
process.exit(missing ? 1 : 0);

/**
 * The spec package's tests. A new record can change what search and the docs catalog return, so a
 * draft that validates can still fail CI.
 */
function specTests() {
  const result = spawnSync("pnpm", ["exec", "vitest", "run", "--reporter", "dot"], {
    cwd: path.join(root, "packages/spec"),
    encoding: "utf8",
  });
  // oxlint-disable-next-line no-control-regex
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.replace(/\x1b\[[0-9;]*m/g, "");
  const failed = output.match(/FAIL\s+.*$/gm) ?? [];
  if (result.error) failed.unshift(`could not run pnpm: ${result.error.message}`);
  row(
    result.status === 0,
    "spec package tests",
    result.status === 0 ? "" : "run `pnpm exec turbo run test --filter=@taproot-ds/spec`",
  );
  for (const line of failed.slice(0, 5)) console.log(`        ${line.trim()}`);
}

/** The record's `spec validate` issues, with `TODO:` placeholders counted apart. */
async function validation() {
  const { issues } = await validateFromConfig({ cwd: root });
  const file = specPath.slice("packages/spec/content/".length);
  const own = issues.filter((issue) => issue.file === file);
  const todos = own.filter((issue) => issue.message.includes("`TODO:` placeholder")).length;
  const detail = [
    `${own.length} issue(s)`,
    todos ? `${todos} TODO placeholder(s)` : "",
    "run `pnpm spec validate`",
  ];
  row(own.length === 0, "spec validate", own.length ? detail.filter(Boolean).join(", ") : "");
  for (const issue of own) {
    console.log(
      `        ${issue.line ? `line ${issue.line} ` : ""}${issue.path || "<record>"} ${issue.message}`,
    );
  }
}

/** Where each checklist item is decided: a `covers` marker first, then a keyword scan. */
function checklist(spec) {
  const rationale = spec.rationale ?? [];
  const known = new Set(CHECKLIST.map((item) => item.id));
  const unknown = rationale.flatMap((entry) => (entry.covers ?? []).filter((id) => !known.has(id)));

  // A part's or an item's options count too, such as each accordion section's `expanded`.
  const parameters = [
    spec.parameters,
    ...Object.values(spec.parts ?? {}).map((part) => part.parameters),
    ...Object.values(spec.items ?? {}).map((item) => item.parameters),
  ].flatMap((list) => Object.keys(list ?? {}));
  const states = spec.states ?? [];
  const preferences = Object.keys(spec.preferences ?? {});
  const rules = (spec.rules ?? []).map((rule) => `${rule.id} ${rule.statement}`);
  const rationaleText = rationale.map((entry) => `${entry.decision} ${entry.why}`);

  console.log("\n  Decide-what-it-ships items (covers marker, else keyword scan)");
  for (const item of CHECKLIST) {
    const marked = rationale.find((entry) => entry.covers?.includes(item.id));
    if (marked) {
      row(true, item.label, `rationale: ${marked.decision}`);
      continue;
    }
    const where = [];
    const { keywords } = item;
    if (parameters.some((name) => keywords.test(name))) where.push("parameter");
    if (states.some((name) => keywords.test(name))) where.push("state");
    if (preferences.some((name) => keywords.test(name))) where.push("preference");
    if (rules.some((text) => keywords.test(text))) where.push("rule");
    if (rationaleText.some((text) => keywords.test(text))) where.push("rationale");
    row(
      where.length > 0 ? true : "warn",
      item.label,
      where.length
        ? `keyword: ${where.join(", ")}`
        : `${item.question} Decide it, or add a rationale entry with covers: [${item.id}]`,
    );
  }
  for (const id of unknown) {
    row(false, `rationale covers unknown item "${id}"`, `use one of: ${[...known].join(", ")}`);
  }
}

/**
 * The component's rules, with the ones it inherits from the patterns and guidelines it follows.
 * Falls back to the rules in the file when the spec does not load, which validation reports.
 */
async function componentRules(spec) {
  const fallback = (spec.rules ?? []).filter((rule) => rule.level && rule.statement);
  const loaded = await loadSpec({ skipInvalid: true }).catch(() => undefined);
  if (!loaded?.get(spec.id)) return fallback;
  return loaded.rules({ id: spec.id });
}

/**
 * MUST rules, including inherited ones, that no test cites by `[rule-id]` tag or by address
 * (scripts/lib/rule-coverage.mjs). Content rules say what authors write, which a component test
 * can't check.
 */
function ruleCoverage(rules, testPaths) {
  const source = testPaths.map((file) => read(file) ?? "").join("\n");
  const must = testableMustRules(rules);
  const untested = untestedRules(rules, source);

  console.log(`\n  MUST rules (except content) cited by a test in ${testPaths.join(", ")}`);
  if (untested.length === 0) {
    row(true, `all ${must.length} MUST rule(s)`);
    return;
  }
  row("warn", `${must.length - untested.length} of ${must.length} MUST rule(s) tested`);
  for (const rule of untested) {
    const from = rule.appliesTo ? `, from ${rule.address}` : "";
    row("warn", `[${rule.id}] has no test${from}`, rule.statement.trim());
  }
}

/**
 * Check each component whose files differ from `base`: committed on this branch, staged,
 * unstaged, or untracked. Runs this script once per component and exits with the worst code.
 */
function checkChanged(chosen) {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const git = (...args) =>
    execFileSync("git", args, { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
  // A local main is often behind, which would count everything merged since as changed.
  const hasRemote = spawnSync("git", ["rev-parse", "--verify", "--quiet", "origin/main"], {
    cwd: root,
  }).status;
  const base = chosen ?? (hasRemote === 0 ? "origin/main" : "main");
  const files = [
    ...git("diff", "--name-only", `${base}...HEAD`),
    ...git("diff", "--name-only", "HEAD"),
    ...git("ls-files", "--others", "--exclude-standard"),
  ];
  const known = new Set(readdirSync(path.join(root, "packages/spec/content/components")));
  const folders = [
    "packages/spec/content/components/",
    "packages/components/src/",
    "packages/components/test/",
    "packages/components/test/host-checks/",
    "packages/components/implementation/",
    "packages/react/src/",
    "packages/react/test/",
    "packages/react/implementation/",
    "apps/storybook/stories/",
  ];
  const slugs = new Set();
  for (const file of files) {
    for (const folder of folders) {
      if (!file.startsWith(folder)) continue;
      const name = file.slice(folder.length).split("/")[0].split(".")[0];
      if (known.has(name)) slugs.add(name);
    }
  }
  if (slugs.size === 0) {
    console.log(`No component changed since ${base}.`);
    process.exit(0);
  }
  console.log(`Components changed since ${base}: ${[...slugs].join(", ")}`);
  let worst = 0;
  for (const name of slugs) {
    const result = spawnSync(process.execPath, [fileURLToPath(import.meta.url), name], {
      stdio: "inherit",
    });
    worst = Math.max(worst, result.status ?? 1);
  }
  process.exit(worst);
}

/** `text-field` → `TextField`, the React component and file name. */
function pascal(name) {
  return name.replace(/(^|-)([a-z0-9])/g, (_, __, letter) => letter.toUpperCase());
}
