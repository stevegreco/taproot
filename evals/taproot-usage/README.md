# Taproot usage evals

These evals measure whether agents do better work with the Taproot spec tools than without them.
Each task runs in three setups, with the same model:

| Variant    | Setup                   | What the agent has                           |
| ---------- | ----------------------- | -------------------------------------------- |
| `baseline` | No spec tools (control) | Nothing extra                                |
| `v1`       | CLI                     | Bash, limited to `node_modules/.bin/taproot` |
| `v2`       | MCP                     | The taproot MCP server                       |

The evals call a model, so they cost usage. They run only when someone starts them, never in
`pnpm test`. The grader's tests do run in `pnpm test`: they grade saved pages and call no model.

## The two suites

- **Answer suite** (default): the agent answers a design system question, such as which component
  fits, and ends with a line of JSON. It is graded on that JSON. The questions are in
  `cases.json`, and `cases.md` lists them for review. The agent has no file tools.
  The `review` cases show code from a past bug fix and ask which MUST rule it breaks. Each bug case
  has a one-sentence `answer_key` and the commit it came from (`from`), and only the rule the fix
  restored counts. Each has a control: the fixed code, where the right answer is no rule, so an
  agent that flags everything scores no better than one that flags nothing.
- **Build suite** (`TAPROOT_EVAL_SUITE=build`): the agent builds a page with the web components and
  writes `index.html`. The grade checks that HTML: the expected components; attributes, values, and
  slots against the package's `custom-elements.json`; the MUST rules a script can check;
  task-specific checks; and that the page loads the packages. Every setup gets the same file tools
  (Read, Write, Edit, Glob, Grep). The tasks are in `build-cases.json`.

## Files

| File                  | What it does                                                                                                                                             |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `run-suite.mjs`       | Runs a whole suite: build, eval project, every setup, summary. `pnpm eval` calls it.                                                                     |
| `run-eval.mjs`        | The runner: runs each case, grades it, writes results and transcripts.                                                                                   |
| `taproot-case.mjs`    | The answer suite: setups, the `claude -p` call, grading.                                                                                                 |
| `build-case.mjs`      | The build suite: a fresh workspace per run, the HTML grader.                                                                                             |
| `setup-project.mjs`   | Builds the throwaway project the agents work in, from the packed packages.                                                                               |
| `check-cases.mjs`     | Checks every expected answer in `cases.json` against the current spec and rewrites `cases.md`. Calls no model.                                           |
| `summarize-build.mjs` | Prints the build suite's results as Markdown tables.                                                                                                     |
| `report.mjs`          | Writes `report.html` for a flow folder of either suite: correctness, tokens, and cost per setup, correctness by tag, and a row per case. Calls no model. |
| `test/`               | Tests for the build grader, on pages saved in `build-runs/`. They call no model and run in `pnpm test`.                                                  |
| `runs/`               | The answer suite's results.                                                                                                                              |
| `build-runs/`         | The build suite's results.                                                                                                                               |

## Before a run

1. Have the `claude` CLI installed and signed in. The agents run through `claude -p` with your
   account. If `ANTHROPIC_API_KEY` is set, it is passed through.
2. For the build suite, install the browser the grader uses to parse pages:
   `pnpm exec playwright install chromium`.

## Run

One command runs a whole suite from the repository root:

```bash
pnpm eval build --model claude-haiku-5-5
```

Use `pnpm eval answer` for the answer suite. The command:

1. builds the packages (`pnpm build`);
2. rebuilds the eval project with `setup-project.mjs`, which installs the packed packages outside
   the repository so the agents cannot read the source, and so they always see the current packages;
3. runs `run-eval.mjs` for `baseline`, `v1`, and `v2`;
4. for the build suite, prints the summary tables;
5. writes `report.html` into the flow folder.

Results go to `evals/taproot-usage/build-runs-<date>` or `answer-runs-<date>`, unless you pass
`--flow`. A second run on the same day resumes the first. If the runner refuses to start because
the harness changed, review the change and run again with `--approve-harness`.

Try one case before a full run. This still runs all three setups:

```bash
TAPROOT_EVAL_CASES=build-address-form pnpm eval build
```

To run one setup by hand, build the eval project, then call the runner:

```bash
node evals/taproot-usage/setup-project.mjs
```

```bash
TAPROOT_EVAL_SUITE=build node evals/taproot-usage/run-eval.mjs --flow evals/taproot-usage/build-runs-2026-11-18 --variant v1
```

Options, for `pnpm eval` and `run-eval.mjs`:

- `--model <id>`: the model. The default is `claude-haiku-5-5`, to keep runs cheap. The first build
  run used `claude-opus-5-5` at about $0.30 to $0.60 per task and setup. Compare runs only within
  one model.
- `--reps <n>`: runs per task. The default is 1.
- `--concurrency <n>`: runs at once. The default is 4.
- `--timeout-s <n>`: the ceiling per run, in seconds.
- `TAPROOT_EVAL_CASES=id1,id2`: run only these cases, for a pilot.
- `TAPROOT_EVAL_PROJECT`: where the eval project is, when it is not the default temporary folder.
- `TAPROOT_EVAL_CLAUDE`: the `claude` binary to use.

## Results

Each variant folder holds `results.jsonl`, with one row per run: the grade, an explanation of each
failed check, time, tool calls, tokens, and cost. Its `traces/` folder holds each full transcript,
and in the build suite the transcript ends with the page the agent wrote. Read the transcripts, not
only the scores. They show where agents skipped the tools, read package files, or wasted calls.

The runner resumes: a case already in `results.jsonl` is skipped. To start a fresh run, name a new
`--flow` folder, such as `evals/taproot-usage/build-runs-2026-11-18`. The runner creates it and
copies the suite's `_state.json` into it (from `runs/` or `build-runs/`), so the new run keeps the
suite's metrics and harness check.

For the build suite, print the tables:

```bash
node evals/taproot-usage/summarize-build.mjs [flow-folder]
```

For either suite, write the HTML report. It needs no network and opens from disk:

```bash
node evals/taproot-usage/report.mjs [flow-folder] [--out file.html]
```

It shows, for each setup: the share of runs graded correct, tokens per run (split into input,
cache write, cache read, and output), cost per run, cost per correct answer, time, and tool calls.
The charts plot the median run, so one runaway run does not hide the typical one; the table also
gives the means.
Then correctness by case tag, and every case with its grade, cost, and tokens. Hover a failed
case for the grader's explanation. Costs are what `claude -p` reports. Every run, even with no
tools, reads the agent's own system prompt from cache, so cache reads dominate the token totals.
Truncated answers are counted but kept out of the means, and errored runs are counted separately.
`runs/report.html` predates this script and was made with an outside tool.

Write up a run that leads to decisions as a dated report in `docs/reviews/`, and fix or file each
finding. [`docs/reviews/2026-11-17-spec-tools-build-eval.md`](../../docs/reviews/2026-11-17-spec-tools-build-eval.md)
is the first one.

## The harness check

Each flow's `_state.json` records a hash of the harness: `run-eval.mjs`, the lockfile, and the files
in its `harness_paths`. The runner refuses to start when the harness has changed since that hash
was recorded, so a changed grader or task list is not run without review. After reviewing a change,
add `--approve-harness` to the next run, which records the new hash. A run with nothing left to do
records the hash without calling a model.
