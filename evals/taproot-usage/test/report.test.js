// Tests report.mjs on the results saved in runs/ and build-runs/. Calls no model.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const suite = resolve(here, "..");
const out = mkdtempSync(join(tmpdir(), "taproot-report-"));
afterAll(() => rmSync(out, { recursive: true, force: true }));

function report(flow) {
  const file = join(out, `${flow}.html`);
  execFileSync("node", [join(suite, "report.mjs"), join(suite, flow), "--out", file], {
    stdio: "pipe",
  });
  return readFileSync(file, "utf8");
}

const rows = (flow, variant) =>
  readFileSync(join(suite, flow, variant, "results.jsonl"), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));

describe("report.mjs", () => {
  for (const flow of ["runs", "build-runs"]) {
    it(`reports every setup and case in ${flow}`, () => {
      const html = report(flow);
      for (const label of ["No spec tools", "CLI", "MCP"]) expect(html).toContain(label);
      for (const row of rows(flow, "baseline")) expect(html).toContain(row.prompt_id);
      expect(html).toContain("Cost per correct answer");
      expect(html).toContain("Mean tokens per run");
      expect(html).toContain("Median tokens per run");
      expect(html).toContain("Head to head");
      expect(html).toContain("95% interval");
    });
  }

  it("counts correct answers per setup", () => {
    const html = report("runs");
    for (const variant of ["baseline", "v1", "v2"]) {
      const results = rows("runs", variant).filter((r) => r.status === "ok");
      const correct = results.filter((r) => r.grade.correct).length;
      expect(html).toContain(`${correct}/${results.length} correct`);
    }
  });
});
