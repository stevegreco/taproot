// Token guardrails. Runs as the last step of `pnpm build`, after dist/ exists —
// the contrast and parity checks read resolved values, so they run after build.
//
// Contrast asks whether a pair is legible. Parity asks whether the two themes
// are the same system. Ramps ask whether each numbered primitive stop is honest.
// Selected asks whether the selected fill can be mistaken for a status. A theme
// can pass every contrast pair and still fail the others, which is why all run.
//
// Blocking: any failure exits non-zero and fails `pnpm build`. Pass
// --report-only to see the full picture without failing, which is useful
// mid-change.

import { run as contrast } from "./audit-contrast.js";
import { run as parity } from "./audit-parity.js";
import { run as ramps } from "./audit-ramps.js";
import { run as selected } from "./audit-selected.js";
import { PALETTES } from "../style-dictionary.config.js";

const reportOnly = process.argv.includes("--report-only");

const audit = (dir) => contrast(dir) + parity(dir) + ramps(dir) + selected(dir);

let failures = audit("dist/tokens");
for (const palette of PALETTES) {
  console.log(`\nPalette: ${palette}`);
  failures += audit(`dist/tokens/palettes/${palette}`);
}

console.log("");
if (failures === 0) {
  console.log("  No failures.\n");
  process.exit(0);
}

console.log(`  ${failures} failure${failures === 1 ? "" : "s"}.`);
if (reportOnly) {
  console.log("  Report-only — omit --report-only to fail the build on these.\n");
  process.exit(0);
}
console.log("");
process.exit(1);
