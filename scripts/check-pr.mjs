#!/usr/bin/env node
/**
 * Pull request gates that compare the branch with its base, so they cannot run in `pnpm test`:
 *
 * - The list of untested MUST rules only shrinks. A new entry hides a missing test.
 * - A change to a published package carries a changeset (`pnpm changeset`).
 *
 * Usage: node scripts/check-pr.mjs [base-ref]   (default: origin/main)
 */
import { execFileSync } from "node:child_process";

const base = process.argv[2] ?? "origin/main";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const failures = [];

const GAPS = "packages/components/test/node/untested-rules.json";
const entries = (json) =>
  new Set(Object.entries(JSON.parse(json)).flatMap(([c, ids]) => ids.map((id) => `${c} [${id}]`)));
let before = new Set();
try {
  before = entries(git("show", `${base}:${GAPS}`));
} catch {
  // The file is new on this branch, so every entry is an addition.
}
const added = [...entries(git("show", `HEAD:${GAPS}`))].filter((entry) => !before.has(entry));
if (added.length) {
  failures.push(
    `${GAPS} may only shrink. Write a test that cites each rule instead of listing it:\n  ${added.join("\n  ")}`,
  );
}

const PUBLISHED = ["packages/tokens/", "packages/components/", "packages/react/", "packages/spec/"];
const changed = git("diff", "--name-only", `${base}...HEAD`).split("\n").filter(Boolean);
const touchesPackage = changed.some(
  (file) =>
    PUBLISHED.some((dir) => file.startsWith(dir)) &&
    !/\/(test|tests)\/|CHANGELOG\.md$|\.test\.[jt]sx?$/.test(file),
);
const hasChangeset = changed.some((file) => /^\.changeset\/(?!README).+\.md$/.test(file));
if (touchesPackage && !hasChangeset) {
  failures.push("This branch changes a published package. Add a changeset with `pnpm changeset`.");
}

if (failures.length) {
  console.error(failures.join("\n\n"));
  process.exit(1);
}
console.log("Pull request checks passed.");
