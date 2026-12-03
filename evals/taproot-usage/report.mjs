#!/usr/bin/env node
// Writes a self-contained HTML report for one flow folder: correctness, tokens, and cost for each
// setup (no spec tools, CLI, MCP), then correctness by tag and a row per case. Works for both
// suites. Calls no model. Run from the repository root:
//   node evals/taproot-usage/report.mjs [flow-dir] [--out file.html]
// The default output is <flow-dir>/report.html.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const out = outIndex >= 0 ? args.splice(outIndex, 2)[1] : null;
const flow = resolve(args[0] ?? "evals/taproot-usage/runs");
const outFile = out ? resolve(out) : join(flow, "report.html");

// Color follows the setup in every chart: categorical slots 1 to 3 of the reference palette,
// which pass every pair for colorblind readers in light and dark.
const SETUPS = [
  { id: "baseline", label: "No spec tools", slot: 1 },
  { id: "v1", label: "CLI", slot: 2 },
  { id: "v2", label: "MCP", slot: 3 },
];

const readJsonl = (file) =>
  existsSync(file)
    ? readFileSync(file, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line))
    : [];

const state = existsSync(join(flow, "_state.json"))
  ? JSON.parse(readFileSync(join(flow, "_state.json"), "utf8"))
  : {};

const setups = SETUPS.map((s) => ({
  ...s,
  rows: readJsonl(join(flow, s.id, "results.jsonl")),
  errors: readJsonl(join(flow, s.id, "errors.jsonl")),
})).filter((s) => s.rows.length || s.errors.length);

if (!setups.length) {
  console.error(`no results.jsonl under ${flow}/{baseline,v1,v2}`);
  process.exit(2);
}

// Token kinds. Cache reads are billed at a tenth of input, so the report keeps them apart: every
// `claude -p` run reads the agent's own system prompt from cache, which makes the total look large.
const TOKEN_KINDS = [
  ["input_tokens", "Input"],
  ["cache_creation_input_tokens", "Cache write"],
  ["cache_read_input_tokens", "Cache read"],
  ["output_tokens", "Output"],
];
const tokenTotal = (u = {}) => TOKEN_KINDS.reduce((sum, [k]) => sum + (u[k] ?? 0), 0);

const sum = (list) => list.reduce((a, n) => a + n, 0);
const mean = (list) => (list.length ? sum(list) / list.length : 0);
const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  if (!s.length) return 0;
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

// A truncated answer is shown but kept out of the means, as the runner documents.
for (const s of setups) {
  const scored = s.rows.filter((r) => r.status === "ok");
  const correct = scored.filter((r) => r.grade?.correct).length;
  const cost = sum(s.rows.map((r) => r.agent_cost_usd ?? 0));
  s.stats = {
    runs: s.rows.length,
    scored: scored.length,
    correct,
    accuracy: scored.length ? correct / scored.length : 0,
    totalCost: cost,
    meanCost: mean(scored.map((r) => r.agent_cost_usd ?? 0)),
    costPerCorrect: correct ? sum(scored.map((r) => r.agent_cost_usd ?? 0)) / correct : null,
    meanTokens: mean(scored.map((r) => tokenTotal(r.usage))),
    tokenKinds: Object.fromEntries(
      TOKEN_KINDS.map(([k]) => [k, mean(scored.map((r) => r.usage?.[k] ?? 0))]),
    ),
    medianLatency: median(scored.map((r) => r.latency_s ?? 0)),
    meanToolCalls: mean(scored.map((r) => r.tool_calls ?? 0)),
    failedToolCalls: sum(scored.map((r) => r.failed_tool_calls ?? 0)),
    truncated: s.rows.length - scored.length,
    errors: s.errors.length,
  };
}

const models = [...new Set(setups.flatMap((s) => s.rows.map((r) => r.model)).filter(Boolean))];
const caseIds = [...new Set(setups.flatMap((s) => s.rows.map((r) => r.prompt_id)))];
const casePrompt = Object.fromEntries(
  setups.flatMap((s) => s.rows.map((r) => [r.prompt_id, { prompt: r.prompt, tags: r.tags ?? [] }])),
);
const tags = [...new Set(caseIds.flatMap((id) => casePrompt[id].tags))].sort();
const reps = Math.max(...setups.flatMap((s) => s.rows.map((r) => (r.rep ?? 0) + 1)));
const subMetrics = (state.metrics ?? [])
  .map((m) => m.id)
  .filter(
    (id) => id !== "correct" && setups.some((s) => s.rows.some((r) => id in (r.grade ?? {}))),
  );

// ---------------------------------------------------------------------------------------------
// HTML helpers

const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const pct = (n) => `${Math.round(n * 100)}%`;
const usd = (n) => (n == null ? "–" : n < 0.1 ? `$${n.toFixed(4)}` : `$${n.toFixed(3)}`);
const kTok = (n) =>
  n >= 10000
    ? `${Math.round(n / 1000)}k`
    : n >= 1000
      ? `${(n / 1000).toFixed(1)}k`
      : String(Math.round(n));

/**
 * Horizontal bars, one per setup, in the setup's color with a direct value label. Bars start at
 * zero and share one scale per chart. Each bar carries a tooltip.
 */
function barChart({ title, note, value, format, max, tip }) {
  const top = max ?? Math.max(...setups.map((s) => value(s) ?? 0), 1e-9);
  const rowH = 32;
  const labelW = 112;
  const plotW = 250;
  const valueW = 80;
  const h = setups.length * rowH;
  const bars = setups
    .map((s, i) => {
      const v = value(s);
      const w = v == null ? 0 : Math.max(2, (v / top) * plotW);
      const y = i * rowH + 6;
      return `<g class="hit" data-tip="${esc(tip(s))}">
        <rect x="0" y="${i * rowH}" width="${labelW + plotW + valueW}" height="${rowH}" fill="transparent"/>
        <text x="${labelW - 10}" y="${y + 14}" text-anchor="end" class="axis-label">${esc(s.label)}</text>
        <path d="${roundedRight(labelW, y, w, 20, 4)}" fill="var(--series-${s.slot})"/>
        <text x="${labelW + w + 8}" y="${y + 14}" class="value">${esc(v == null ? "–" : format(v))}</text>
      </g>`;
    })
    .join("");
  return `<figure class="card chart">
    <figcaption><h3>${esc(title)}</h3>${note ? `<p>${esc(note)}</p>` : ""}</figcaption>
    <svg width="${labelW + plotW + valueW}" viewBox="0 0 ${labelW + plotW + valueW} ${h}" role="img" aria-label="${esc(title)}">
      <line x1="${labelW}" x2="${labelW}" y1="0" y2="${h}" class="baseline"/>
      ${bars}
    </svg>
  </figure>`;
}

// A bar anchored at the baseline with 4px rounded data end.
function roundedRight(x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  return `M${x},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h - rr} Q${x + w},${y + h} ${x + w - rr},${y + h} H${x} Z`;
}

/** Grouped bars: correctness by tag, one bar per setup in each group. */
function tagChart() {
  if (tags.length < 2) return "";
  const groups = tags.map((tag) => ({
    tag,
    n: caseIds.filter((id) => casePrompt[id].tags.includes(tag)).length,
    values: setups.map((s) => {
      const rows = s.rows.filter((r) => r.status === "ok" && (r.tags ?? []).includes(tag));
      return rows.length
        ? { v: rows.filter((r) => r.grade?.correct).length / rows.length, rows }
        : null;
    }),
  }));
  const barH = 12;
  const gap = 2;
  const groupH = setups.length * (barH + gap) + 14;
  const labelW = 150;
  const plotW = 380;
  const valueW = 50;
  const h = groups.length * groupH;
  const body = groups
    .map((g, gi) => {
      const y0 = gi * groupH;
      const bars = g.values
        .map((val, i) => {
          const s = setups[i];
          const y = y0 + i * (barH + gap);
          if (!val) return `<text x="${labelW + 4}" y="${y + 10}" class="tick">not run</text>`;
          const w = Math.max(2, val.v * plotW);
          const right = val.rows.filter((r) => r.grade?.correct).length;
          return `<g class="hit" data-tip="${esc(`${g.tag} · ${s.label}: ${right}/${val.rows.length} correct`)}">
            <rect x="${labelW}" y="${y - 1}" width="${plotW + valueW}" height="${barH + gap}" fill="transparent"/>
            <path d="${roundedRight(labelW, y, w, barH, 4)}" fill="var(--series-${s.slot})"/>
            <text x="${labelW + w + 6}" y="${y + 10}" class="tick">${pct(val.v)}</text>
          </g>`;
        })
        .join("");
      return `<text x="${labelW - 10}" y="${y0 + (setups.length * (barH + gap)) / 2 + 4}" text-anchor="end" class="axis-label">${esc(g.tag)} <tspan class="tick">(${g.n})</tspan></text>${bars}`;
    })
    .join("");
  return `<figure class="card chart wide">
    <figcaption><h3>Correct by question type</h3><p>Share of runs answered correctly, per case tag. A case can carry several tags; the count of cases is in brackets.</p></figcaption>
    <svg width="${labelW + plotW + valueW}" viewBox="0 0 ${labelW + plotW + valueW} ${h}" role="img" aria-label="Correct by question type">
      <line x1="${labelW}" x2="${labelW}" y1="0" y2="${h}" class="baseline"/>${body}
    </svg>
  </figure>`;
}

function summaryTable() {
  const rows = [
    ["Correct", (s) => `${s.stats.correct}/${s.stats.scored} (${pct(s.stats.accuracy)})`],
    ...subMetrics.map((m) => [
      m,
      (s) => {
        const scored = s.rows.filter((r) => r.status === "ok");
        return `${scored.filter((r) => r.grade?.[m]).length}/${scored.length}`;
      },
    ]),
    ["Mean tokens per run", (s) => kTok(s.stats.meanTokens)],
    ...TOKEN_KINDS.map(([k, label]) => [`· ${label}`, (s) => kTok(s.stats.tokenKinds[k])]),
    ["Mean cost per run", (s) => usd(s.stats.meanCost)],
    ["Cost per correct answer", (s) => usd(s.stats.costPerCorrect)],
    ["Total cost", (s) => usd(s.stats.totalCost)],
    ["Median time (s)", (s) => s.stats.medianLatency.toFixed(1)],
    ["Mean tool calls", (s) => s.stats.meanToolCalls.toFixed(1)],
    ["Failed tool calls", (s) => String(s.stats.failedToolCalls)],
    ["Truncated / errored runs", (s) => `${s.stats.truncated} / ${s.stats.errors}`],
  ];
  return `<table class="summary">
    <thead><tr><th></th>${setups.map((s) => `<th><span class="key" style="background:var(--series-${s.slot})"></span>${esc(s.label)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([label, cell]) => `<tr><th scope="row">${esc(label)}</th>${setups.map((s) => `<td>${esc(cell(s))}</td>`).join("")}</tr>`).join("")}</tbody>
  </table>`;
}

function caseTable() {
  const body = caseIds
    .map((id) => {
      const cells = setups
        .map((s) => {
          const runs = s.rows.filter((r) => r.prompt_id === id);
          if (!runs.length) return `<td class="muted">not run</td>`;
          const right = runs.filter((r) => r.status === "ok" && r.grade?.correct).length;
          const state = right === runs.length ? "pass" : right === 0 ? "fail" : "mixed";
          const cost = sum(runs.map((r) => r.agent_cost_usd ?? 0)) / runs.length;
          const tokens = mean(runs.map((r) => tokenTotal(r.usage)));
          const why = runs
            .flatMap((r) =>
              Object.entries(r.explanation ?? {}).map(
                ([k, v]) => `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`,
              ),
            )
            .join("\n");
          const mark = {
            pass: "✓ pass",
            fail: "✗ fail",
            mixed: `◐ ${right}/${runs.length}`,
          }[state];
          return `<td><span class="chip ${state}" ${why ? `title="${esc(why)}"` : ""}>${mark}</span><span class="cell-meta">${usd(cost)} · ${kTok(tokens)} tok · ${mean(runs.map((r) => r.tool_calls ?? 0)).toFixed(0)} calls</span></td>`;
        })
        .join("");
      const { prompt, tags: t } = casePrompt[id];
      return `<tr><th scope="row"><code>${esc(id)}</code><div class="tags">${t.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div><details><summary>Prompt</summary>${esc(prompt)}</details></th>${cells}</tr>`;
    })
    .join("");
  return `<table class="cases">
    <thead><tr><th>Case</th>${setups.map((s) => `<th><span class="key" style="background:var(--series-${s.slot})"></span>${esc(s.label)}</th>`).join("")}</tr></thead>
    <tbody>${body}</tbody>
  </table>`;
}

const best = (pick, lower) => {
  const ranked = setups
    .filter((s) => pick(s) != null)
    .sort((a, b) => (lower ? pick(a) - pick(b) : pick(b) - pick(a)));
  return ranked[0];
};

const tiles = setups
  .map(
    (s) => `<div class="card tile">
      <div class="tile-head"><span class="key" style="background:var(--series-${s.slot})"></span>${esc(s.label)}</div>
      <div class="hero">${pct(s.stats.accuracy)}</div>
      <div class="tile-sub">${s.stats.correct}/${s.stats.scored} correct</div>
      <dl>
        <dt>Mean cost</dt><dd>${usd(s.stats.meanCost)}</dd>
        <dt>Mean tokens</dt><dd>${kTok(s.stats.meanTokens)}</dd>
        <dt>Per correct</dt><dd>${usd(s.stats.costPerCorrect)}</dd>
      </dl>
    </div>`,
  )
  .join("");

const mostAccurate = best((s) => s.stats.accuracy);
const cheapestCorrect = best((s) => s.stats.costPerCorrect, true);
const title = `Taproot eval · ${basename(flow)}`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(title)}</title>
<style>
.viz-root {
  color-scheme: light;
  --surface-0: #f6f6f4; --surface-1: #ffffff; --line: #e2e2df;
  --text-primary: #191919; --text-secondary: #666666;
  --series-1: #257de0; --series-2: #f47230; --series-3: #00b894;
  --good: #00791e; --bad: #c62828; --mixed: #9a6700;
}
@media (prefers-color-scheme: dark) {
  :root:where(:not([data-theme="light"])) .viz-root {
    color-scheme: dark;
    --surface-0: #111111; --surface-1: #191919; --line: #333333;
    --text-primary: #efefef; --text-secondary: #9c9c9c;
    --series-1: #338ced; --series-2: #e76624; --series-3: #00a888;
    --good: #3fbf5a; --bad: #f07070; --mixed: #e0a93a;
  }
}
* { box-sizing: border-box; }
body, figure { margin: 0; }
.viz-root { background: var(--surface-0); color: var(--text-primary); font: 14px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; min-height: 100vh; padding: 28px clamp(16px, 4vw, 48px) 64px; }
h1 { font-size: 22px; margin: 0 0 4px; }
h2 { font-size: 16px; margin: 36px 0 12px; }
h3 { font-size: 14px; margin: 0; }
p { margin: 4px 0 0; }
.sub, figcaption p, .muted, .tick, .cell-meta, .tile-sub { color: var(--text-secondary); }
.card { background: var(--surface-1); border: 1px solid var(--line); border-radius: 10px; padding: 16px; }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-top: 20px; }
.tile-head { display: flex; align-items: center; gap: 8px; font-weight: 600; }
.hero { font-size: 36px; font-weight: 650; margin-top: 6px; font-variant-numeric: tabular-nums; }
dl { display: grid; grid-template-columns: auto 1fr; gap: 2px 12px; margin: 12px 0 0; }
dt { color: var(--text-secondary); } dd { margin: 0; text-align: right; font-variant-numeric: tabular-nums; }
.key { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
.legend { display: flex; gap: 16px; margin: 20px 0 0; color: var(--text-secondary); }
.charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(480px, 1fr)); gap: 12px; }
.chart.wide { grid-column: 1 / -1; }
.chart svg { display: block; max-width: 100%; height: auto; margin-top: 12px; overflow: visible; }
.axis-label { fill: var(--text-primary); font-size: 13px; }
.value { fill: var(--text-primary); font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; }
.tick { fill: var(--text-secondary); font-size: 11px; }
.baseline { stroke: var(--line); stroke-width: 1; }
.hit:hover path { opacity: .8; }
table { border-collapse: collapse; width: 100%; background: var(--surface-1); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
th, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
thead th { font-weight: 600; background: var(--surface-0); }
td { font-variant-numeric: tabular-nums; }
.summary tbody th { font-weight: 400; color: var(--text-secondary); white-space: nowrap; }
.cases th code { font-size: 12.5px; }
.cases details { font-weight: 400; color: var(--text-secondary); max-width: 46ch; margin-top: 4px; }
.cases summary { cursor: pointer; font-size: 12px; }
.tags { margin-top: 4px; display: flex; flex-wrap: wrap; gap: 4px; }
.tag { font-size: 11px; font-weight: 400; padding: 0 6px; border-radius: 99px; border: 1px solid var(--line); color: var(--text-secondary); }
.chip { font-weight: 600; display: block; }
.chip[title] { cursor: help; text-decoration: underline dotted; }
.chip.pass { color: var(--good); } .chip.fail { color: var(--bad); } .chip.mixed { color: var(--mixed); }
.cell-meta { font-size: 12px; display: block; }
.callout { margin-top: 12px; color: var(--text-secondary); }
.callout strong { color: var(--text-primary); }
#tip { position: fixed; pointer-events: none; background: var(--text-primary); color: var(--surface-1); padding: 6px 9px; border-radius: 6px; font-size: 12px; white-space: pre; display: none; z-index: 10; }
</style>
</head>
<body>
<main class="viz-root">
  <h1>${esc(title)}</h1>
  <p class="sub">Model ${esc(models.join(", ") || "unknown")} · ${caseIds.length} cases × ${reps} rep${reps > 1 ? "s" : ""} · suite ${esc(state.flow ?? "unknown")} · generated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC</p>
  <p class="callout">Most accurate: <strong>${esc(mostAccurate.label)}</strong> (${pct(mostAccurate.stats.accuracy)}).${cheapestCorrect ? ` Cheapest per correct answer: <strong>${esc(cheapestCorrect.label)}</strong> (${usd(cheapestCorrect.stats.costPerCorrect)}).` : ""}</p>

  <div class="tiles">${tiles}</div>

  <div class="legend">${setups.map((s) => `<span><span class="key" style="background:var(--series-${s.slot})"></span>${esc(s.label)}</span>`).join("")}</div>

  <h2>Correctness and cost</h2>
  <div class="charts">
    ${barChart({ title: "Correct", note: "Share of graded runs whose answer was right.", value: (s) => s.stats.accuracy, format: pct, max: 1, tip: (s) => `${s.label}: ${s.stats.correct}/${s.stats.scored} correct` })}
    ${barChart({ title: "Mean cost per run", note: "Billed cost reported by claude -p, in US dollars.", value: (s) => s.stats.meanCost, format: usd, tip: (s) => `${s.label}: ${usd(s.stats.meanCost)} mean, ${usd(s.stats.totalCost)} total` })}
    ${barChart({ title: "Mean tokens per run", note: "Input, cache write, cache read, and output together. Every run reads the agent's own system prompt from cache.", value: (s) => s.stats.meanTokens, format: kTok, tip: (s) => TOKEN_KINDS.map(([k, l]) => `${l}: ${kTok(s.stats.tokenKinds[k])}`).join("\n") })}
    ${barChart({ title: "Cost per correct answer", note: "Total cost of graded runs divided by correct answers.", value: (s) => s.stats.costPerCorrect, format: usd, tip: (s) => `${s.label}: ${usd(s.stats.costPerCorrect)} per correct answer` })}
    ${tagChart()}
  </div>

  <h2>Summary table</h2>
  ${summaryTable()}

  <h2>Cases</h2>
  <p class="sub" style="margin-bottom:12px">Hover a failed result for the grader's explanation. Each cell shows mean cost, tokens, and tool calls.</p>
  ${caseTable()}
</main>
<div id="tip" role="tooltip"></div>
<script>
const tip = document.getElementById("tip");
document.querySelectorAll(".hit").forEach((el) => {
  el.addEventListener("mousemove", (e) => {
    tip.textContent = el.dataset.tip;
    tip.style.display = "block";
    tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + "px";
    tip.style.top = e.clientY + 14 + "px";
  });
  el.addEventListener("mouseleave", () => (tip.style.display = "none"));
});
</script>
</body>
</html>
`;

writeFileSync(outFile, html);
console.error(`wrote ${outFile}`);
