// The selected fill must not look like a status, or like the ground it sits on.
// Contrast cannot say this: two quiet fills can share a ratio against text and
// still be mistaken for each other.

import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { deltaE } from "./lib/color.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// Clearly different side by side. The old stand-in, brand.muted, measured 3.7
// against info in the closest palette.
const MIN_DELTA_E = 5;

export function run(dir = "dist/tokens") {
  let failures = 0;
  console.log("\nSelected fill — distinct from statuses and grounds");
  console.log(`  ${"─".repeat(60)}`);

  for (const theme of ["light", "dark"]) {
    const { background } = JSON.parse(
      readFileSync(join(ROOT, dir, `semantic.${theme}.json`), "utf-8"),
    ).semantic.color;
    const others = {
      page: background.default,
      surface: background.surface,
      ...Object.fromEntries(
        Object.entries(background.status).map(([name, status]) => [name, status.default]),
      ),
    };

    const [nearest, distance] = Object.entries(others)
      .map(([name, hex]) => [name, deltaE(background.selected, hex)])
      .sort((a, b) => a[1] - b[1])[0];
    const passes = distance >= MIN_DELTA_E;
    if (!passes) failures++;
    console.log(
      `  ${passes ? "✔" : "✘"} ${theme}: nearest is ${nearest}, ΔE ${distance.toFixed(1)} (needs ${MIN_DELTA_E})`,
    );
  }
  return failures;
}
