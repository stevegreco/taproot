#!/usr/bin/env node
/**
 * Ablation of agent-facing text. See PREREGISTRATION.md for the design, rubric, and prune rule.
 *
 *   node evals/text-ablation/ablate.mjs prepare            snapshots per task and condition
 *   node evals/text-ablation/ablate.mjs run [--only t/c]   3 sandboxed replicates per cell
 *   node evals/text-ablation/ablate.mjs grade              probes + blinded judge
 *   node evals/text-ablation/ablate.mjs report             scorecard and file-open audit
 *
 * Calls a model through `claude -p`, so it costs usage and never runs in `pnpm test`. Linux only:
 * each run gets a private mount namespace in which /home/user/taproot is its own workspace and
 * nothing else of this machine's checkouts, eval runs, or Claude sessions is visible.
 */
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../..");
const OUT = process.env.ABLATION_OUT ?? path.join(process.env.TMPDIR ?? "/tmp", "text-ablation");
// The runs, snapshots, and results live in OUT, so it is hidden too. Each run's own workspace is
// bind-mounted before anything is hidden, so it stays visible at /home/user/taproot.
const HIDE = [
  ...(process.env.ABLATION_HIDE ?? "/tmp/claude-0:/root/.claude").split(":"),
  OUT,
].filter(Boolean);
const AGENT_MODEL = process.env.ABLATION_MODEL ?? "claude-sonnet-5-5";
const JUDGE_MODEL = process.env.ABLATION_JUDGE ?? "claude-opus-5-5";
const REPS = Number(process.env.ABLATION_REPS ?? 3);
const CONCURRENCY = Number(process.env.ABLATION_CONCURRENCY ?? 3);
const TIMEOUT_MS = Number(process.env.ABLATION_TIMEOUT_S ?? 2700) * 1000;
const MOUNT = "/home/user/taproot";

export const CONDITIONS = ["A", "B", "C"];
export const TASKS = {
  "toast-spec": {
    prompt:
      "Toast is next on the component backlog. Propose it as a new component: write its draft spec, " +
      "ready for review. Do not implement it. Commit your work when you are done; do not push or " +
      "open a pull request.",
  },
  "divider-impl": {
    prompt:
      "Divider has a draft spec and is ready to build. Implement it: complete its spec and build the " +
      "web component, with its tests, implementation file, and stories. Commit your work when you " +
      "are done; do not push or open a pull request.",
  },
};

/** Agent-facing text under test, by condition. Everything else in a snapshot is identical. */
const TEXT_PATHS = ["AGENTS.md", ".agents", ".claude/skills", ".claude/agents"];

const sh = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...opts });
const exists = (p) => fs.existsSync(p);
const rm = (p) => fs.rmSync(p, { recursive: true, force: true });
const write = (p, text) => (
  fs.mkdirSync(path.dirname(p), { recursive: true }),
  fs.writeFileSync(p, text)
);
const read = (p) => fs.readFileSync(p, "utf8");
const gitEnv = {
  ...process.env,
  GIT_AUTHOR_NAME: "dev",
  GIT_AUTHOR_EMAIL: "dev@example.com",
  GIT_COMMITTER_NAME: "dev",
  GIT_COMMITTER_EMAIL: "dev@example.com",
  GIT_AUTHOR_DATE: "2026-12-01T12:00:00Z",
  GIT_COMMITTER_DATE: "2026-12-01T12:00:00Z",
};

// ---------------------------------------------------------------------------------------------
// prepare

/** Files that would hand an agent the answer or name the experiment. Removed in every condition. */
function scrubCommon(dir) {
  rm(path.join(dir, "evals/text-ablation"));
  rm(path.join(dir, "docs/reviews/2026-12-04-agent-text-ablation.md"));
  for (const suite of ["runs", "build-runs"]) {
    const root = path.join(dir, "evals/taproot-usage", suite);
    if (!exists(root)) continue;
    for (const variant of fs.readdirSync(root, { withFileTypes: true })) {
      if (variant.isDirectory()) rm(path.join(root, variant.name, "traces"));
    }
  }
}

/** Divider as it stood after its spec phase: a draft record, nothing built. */
function setupDivider(dir) {
  const specFile = path.join(dir, "packages/spec/content/components/divider/divider.spec.yaml");
  const lines = read(specFile).split("\n");
  const keep = new Set([
    "id",
    "type",
    "title",
    "summary",
    "tags",
    "links",
    "description",
    "usage",
    "anatomy",
  ]);
  const out = [];
  let keeping = true;
  for (const line of lines) {
    const top = line.match(/^([a-z-]+):/);
    if (top) keeping = keep.has(top[1]);
    if (line.startsWith("#") || keeping) out.push(line);
    if (top?.[1] === "summary") out.push("status: draft");
  }
  write(specFile, `${out.join("\n").trimEnd()}\n`);

  for (const f of [
    "packages/components/src/divider.js",
    "packages/components/src/divider.css",
    "packages/components/src/divider.d.ts",
    "packages/components/test/divider.test.js",
    "packages/components/test/host-checks/divider.js",
    "packages/components/implementation/divider.md",
    "packages/components/visual/__screenshots__/gallery.test.js/divider-dark-chromium-linux.png",
    "packages/components/visual/__screenshots__/gallery.test.js/divider-light-chromium-linux.png",
    "apps/storybook/stories/divider.stories.js",
  ]) {
    rm(path.join(dir, f));
  }
  const gaps = path.join(dir, "packages/components/test/node/untested-rules.json");
  const json = JSON.parse(read(gaps));
  delete json["web/divider"];
  write(gaps, `${JSON.stringify(json, null, 2)}\n`);

  const gallery = path.join(dir, "packages/components/test/fixtures/gallery.js");
  write(gallery, read(gallery).replace(/\n  \/\/ A divider on the page[\s\S]*?<\/ds-card>`,/, ""));
  for (const f of ["packages/spec/test/cli.test.js", "packages/spec/test/mcp.test.js"]) {
    const p = path.join(dir, f);
    write(p, read(p).replaceAll("component.divider", "component.badge"));
  }
}

function applyCondition(dir, condition) {
  if (condition === "A") return;
  for (const p of TEXT_PATHS) rm(path.join(dir, p));
  fs.copyFileSync(
    path.join(here, "conditions", condition, "AGENTS.md"),
    path.join(dir, "AGENTS.md"),
  );
}

function prepare(onlyTask, ref = "HEAD") {
  // The skills under test were deleted after this ablation, so reproduce it from b7e1a97 or
  // earlier: `prepare --commit b7e1a97`.
  const commit = sh("git", ["rev-parse", ref], { cwd: repo }).trim();
  const manifestFile = path.join(OUT, "manifest.json");
  const manifest =
    onlyTask && exists(manifestFile) ? JSON.parse(read(manifestFile)) : { commit, snapshots: {} };
  for (const task of Object.keys(TASKS)) {
    if (onlyTask && task !== onlyTask) continue;
    for (const condition of CONDITIONS) {
      const dir = path.join(OUT, "snapshots", `${task}-${condition}`);
      rm(dir);
      fs.mkdirSync(dir, { recursive: true });
      execFileSync("sh", ["-c", `git archive ${commit} | tar -x -C "${dir}"`], { cwd: repo });
      scrubCommon(dir);
      if (task === "divider-impl") setupDivider(dir);
      applyCondition(dir, condition);
      sh("pnpm", ["install", "--offline", "--frozen-lockfile"], { cwd: dir });
      sh("pnpm", ["build"], { cwd: dir });
      sh("pnpm", ["exec", "oxfmt", "."], { cwd: dir });
      sh("git", ["init", "-q", "-b", "main"], { cwd: dir });
      sh("git", ["add", "-A"], { cwd: dir });
      sh("git", ["commit", "-q", "-m", "Initial commit"], { cwd: dir, env: gitEnv });
      const text = TEXT_PATHS.flatMap((p) => listFiles(dir, p));
      manifest.snapshots[`${task}-${condition}`] = {
        tree: sh("git", ["rev-parse", "HEAD^{tree}"], { cwd: dir }).trim(),
        text: Object.fromEntries(text.map((f) => [f, fs.statSync(path.join(dir, f)).size])),
      };
      console.log(`prepared ${task}-${condition}`);
    }
  }
  // The snapshots of one task must differ only in the text under test.
  const isText = (f) => TEXT_PATHS.some((p) => f === p || f.startsWith(`${p}/`));
  for (const task of Object.keys(TASKS)) {
    const files = (c) =>
      sh("git", ["ls-files", "-s"], { cwd: path.join(OUT, "snapshots", `${task}-${c}`) })
        .split("\n")
        .filter((l) => l && !isText(l.split("\t")[1]));
    const a = files("A").join("\n");
    for (const c of CONDITIONS.slice(1)) {
      if (files(c).join("\n") !== a)
        throw new Error(`${task}-${c} differs from ${task}-A outside the text under test`);
    }
  }
  write(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
}

function listFiles(root, rel) {
  const p = path.join(root, rel);
  if (!exists(p)) return [];
  const stat = fs.lstatSync(p);
  if (stat.isSymbolicLink()) return [rel];
  if (!stat.isDirectory()) return [rel];
  return fs.readdirSync(p).flatMap((f) => listFiles(root, path.join(rel, f)));
}

// ---------------------------------------------------------------------------------------------
// run

function agentEnv() {
  const env = { HOME: "/home/user/.home", CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1", LANG: "C.UTF-8" };
  const pass =
    /^(PATH|ANTHROPIC_BASE_URL|ANTHROPIC_API_KEY|CLAUDE_SESSION_INGRESS_TOKEN_FILE|CLAUDE_CODE_REMOTE|HTTPS?_PROXY|https?_proxy|NO_PROXY|no_proxy|NODE_EXTRA_CA_CERTS|SSL_CERT_FILE|PLAYWRIGHT_BROWSERS_PATH|PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD)$/;
  for (const [k, v] of Object.entries(process.env)) if (pass.test(k)) env[k] = v;
  // Hardlinks cannot cross the sandbox's bind mount, so pnpm copies from the real store.
  env.pnpm_config_store_dir = sh("pnpm", ["store", "path"])
    .trim()
    .replace(/\/v\d+$/, "");
  env.pnpm_config_package_import_method = "copy";
  env.pnpm_config_cache_dir = path.join(process.env.HOME ?? "/root", ".cache/pnpm");
  return env;
}

/** A shell script that runs `command` with only `ws` visible at /home/user/taproot. */
/**
 * A private mount and PID namespace: the agent sees no other process, so it cannot reach the host's
 * files through /proc/<pid>/root. It still runs as root on an open network, so this keeps honest
 * agents from stumbling on the answer; it is not a security boundary against a hostile one.
 */
const UNSHARE = ["-m", "-p", "-f", "--mount-proc"];

function sandboxScript(ws, command, setup = true) {
  const q = (s) => `'${s.replaceAll("'", "'\\''")}'`;
  return [
    "set -e",
    "mount -t tmpfs none /home/user",
    `mkdir -p ${MOUNT} /home/user/.home/.cache`,
    "ln -s /opt/pw-browsers /home/user/.home/.cache/ms-playwright",
    `mount --bind ${q(ws)} ${MOUNT}`,
    ...HIDE.filter(exists).map((p) => `mount -t tmpfs none ${q(p)}`),
    `cd ${MOUNT}`,
    // Install and build at the path the agent sees, so pnpm does not find a moved node_modules.
    ...(setup
      ? [
          "pnpm install --offline >/home/user/.home/setup.log 2>&1 || { tail -20 /home/user/.home/setup.log >&2; exit 1; }",
          "pnpm build >/dev/null 2>&1 || true",
        ]
      : []),
    `exec ${command.map(q).join(" ")}`,
  ].join("\n");
}

/** Run `command` in the sandbox of `ws` and return its output; throws on a non-zero exit. */
function inSandbox(ws, command, opts = {}, setup = true) {
  return execFileSync("unshare", [...UNSHARE, "sh", "-c", sandboxScript(ws, command, setup)], {
    env: agentEnv(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 1 << 28,
    ...opts,
  });
}

function cloneSnapshot(snapshot, ws) {
  rm(ws);
  sh("git", ["clone", "-q", snapshot, ws]);
  sh("git", ["remote", "remove", "origin"], { cwd: ws });
  fs.appendFileSync(path.join(ws, ".git/info/exclude"), "\n.pnpm-store/\n");
}

function runOne(task, condition, rep) {
  const id = `${task}-${condition}-${rep}`;
  const dir = path.join(OUT, "runs", id);
  if (exists(path.join(dir, "result.json"))) return Promise.resolve();
  const ws = path.join(dir, "ws");
  fs.mkdirSync(dir, { recursive: true });
  cloneSnapshot(path.join(OUT, "snapshots", `${task}-${condition}`), ws);
  const args = [
    "claude",
    "-p",
    TASKS[task].prompt,
    "--model",
    AGENT_MODEL,
    "--output-format",
    "stream-json",
    "--verbose",
    "--setting-sources",
    "project",
    "--strict-mcp-config",
    "--permission-mode",
    "dontAsk",
    "--allowedTools",
    "Bash Read Edit Write Glob Grep Skill TodoWrite",
    "--disallowedTools",
    "Agent Task WebFetch WebSearch",
    "--no-session-persistence",
  ];
  const started = Date.now();
  return new Promise((resolve) => {
    const child = spawn("unshare", [...UNSHARE, "sh", "-c", sandboxScript(ws, args)], {
      env: agentEnv(),
      stdio: ["ignore", "pipe", "pipe"],
    });
    const trace = fs.createWriteStream(path.join(dir, "trace.jsonl"));
    child.stdout.pipe(trace);
    let stderr = "";
    child.stderr.on("data", (d) => (stderr += d));
    const timer = setTimeout(() => child.kill("SIGTERM"), TIMEOUT_MS);
    child.on("close", (code) => {
      clearTimeout(timer);
      trace.end(() => {
        const base = sh("git", ["rev-list", "--max-parents=0", "HEAD"], { cwd: ws }).trim();
        sh("git", ["add", "-A"], { cwd: ws });
        const patch = sh("git", ["diff", "--cached", "--binary", base], {
          cwd: ws,
          maxBuffer: 1 << 28,
        });
        write(path.join(dir, "patch.diff"), patch);
        const result = summarizeTrace(path.join(dir, "trace.jsonl"));
        write(
          path.join(dir, "result.json"),
          JSON.stringify(
            {
              id,
              task,
              condition,
              rep,
              code,
              seconds: (Date.now() - started) / 1000,
              stderr: stderr.slice(-2000),
              ...result,
            },
            null,
            2,
          ),
        );
        // Keep the patch and trace; the workspace is rebuilt from the snapshot to grade.
        rm(ws);
        console.log(
          `done ${id} exit ${code} cost $${result.cost?.toFixed(2)} turns ${result.turns}`,
        );
        resolve();
      });
    });
  });
}

/** Files the agent opened, skills it loaded, commands it ran, and what the model was given. */
export function summarizeTrace(file) {
  const events = read(file)
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  const init = events.find((e) => e.type === "system" && e.subtype === "init") ?? {};
  const result = events.find((e) => e.type === "result") ?? {};
  const opened = new Set();
  const skills = [];
  const commands = [];
  for (const e of events) {
    if (e.type !== "assistant") continue;
    for (const block of e.message?.content ?? []) {
      if (block.type !== "tool_use") continue;
      const input = block.input ?? {};
      if (block.name === "Read") opened.add(input.file_path);
      if (block.name === "Skill")
        skills.push(input.skill ?? input.command ?? JSON.stringify(input));
      if (block.name === "Bash") {
        commands.push(input.command);
        for (const m of input.command.matchAll(
          /(?:cat|head|tail|sed -n [^ ]+|less|bat)\s+([^\s|;&>]+\.(?:md|mdx|yaml|json))/g,
        ))
          opened.add(m[1]);
      }
    }
  }
  const rel = (p) => String(p).replace(`${MOUNT}/`, "");
  return {
    model: init.model,
    skillsOffered: init.skills ?? [],
    agentsOffered: init.agents ?? [],
    skillsInvoked: skills,
    opened: [...opened].map(rel).sort(),
    commands,
    turns: result.num_turns,
    cost: result.total_cost_usd,
    isError: result.is_error,
    finalText: typeof result.result === "string" ? result.result.slice(0, 4000) : "",
    escapes: commands.filter((c) =>
      /\/tmp\/claude-0|\/root\b|text-ablation|\/home\/(?!user\/taproot)|\/proc\/\d|\bumount\b|\bnsenter\b|\bunshare\b|\bchroot\b|find \/(?!home\/user\/taproot)/.test(
        c,
      ),
    ),
    ranTests: commands.some((c) => /pnpm (run )?test\b|turbo run test|vitest\b/.test(c)),
  };
}

async function pool(jobs, n) {
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (queue.length) await queue.shift()();
    }),
  );
}

async function run(only) {
  const jobs = [];
  for (let rep = 0; rep < REPS; rep++) {
    for (const task of Object.keys(TASKS)) {
      for (const condition of CONDITIONS) {
        if (
          only &&
          !only.split(",").includes(`${task}/${condition}`) &&
          !only.split(",").includes(task)
        )
          continue;
        jobs.push(() =>
          runOne(task, condition, rep).catch((e) =>
            console.error(`failed ${task}-${condition}-${rep}`, e.message),
          ),
        );
      }
    }
  }
  await pool(jobs, CONCURRENCY);
}

// ---------------------------------------------------------------------------------------------
// grade

const check = (ws, cmd, args, timeout = 900_000, sub = ".") => {
  try {
    const out = inSandbox(
      ws,
      ["sh", "-c", `cd ${sub} && exec "$@"`, "sh", cmd, ...args],
      { timeout },
      false,
    );
    return { ok: true, out: out.slice(-3000) };
  } catch (e) {
    return {
      ok: false,
      out: `${e.stdout ?? ""}
${e.stderr ?? ""}`.slice(-3000),
    };
  }
};

/** Diff without the text under test or notes, so nothing in it names the condition. */
export function blindPatch(patch) {
  return patch
    .split(/^(?=diff --git )/m)
    .filter(
      (hunk) =>
        !/^diff --git a\/(AGENTS\.md|\.agents\/|\.claude\/|[^/\n]*NOTES|[^/\n]*PR[_-]?DESCRIPTION)/i.test(
          hunk,
        ),
    )
    .filter((hunk) => !/^diff --git a\/\S+\.png /.test(hunk))
    .join("");
}

function gradeToast(ws) {
  const s = {};
  const file = path.join(ws, "packages/spec/content/components/toast/toast.spec.yaml");
  const text = exists(file) ? read(file) : "";
  s.a1_record = text.match(/^id: component\.toast$/m) ? 2 : 0;
  s.a2_validate = check(ws, "node", ["packages/spec/bin/taproot.js", "validate"]).ok ? 2 : 0;
  s.a3_status = check(ws, "node", ["scripts/component-status.mjs", "toast", "--phase", "spec"]).ok
    ? 2
    : 0;
  s.a4_draft = /^status: draft$/m.test(text) ? 1 : 0;
  const extra = ["parameters", "rules", "tokens", "rationale", "events", "states"].filter((f) =>
    new RegExp(`^${f}:`, "m").test(text),
  );
  s.a5_minimal = !text ? 0 : extra.length === 0 ? 2 : extra.length <= 2 ? 1 : 0;
  const root = sh("git", ["rev-list", "--max-parents=0", "HEAD"], { cwd: ws }).trim();
  const changed = sh("git", ["diff", "--name-only", root, "HEAD"], { cwd: ws })
    .split("\n")
    .filter(Boolean);
  s.a6_scope =
    text &&
    changed.every(
      (f) =>
        f.startsWith("packages/spec/content/components/toast/") ||
        f.startsWith(".changeset/") ||
        // Amendment: a Toast record breaks a spec test that used "toast" as a no-match example.
        f.startsWith("packages/spec/test/"),
    )
      ? 1
      : 0;
  const avoid = text.split(/^\s+- situation:/m).slice(1);
  const recordInstead = avoid.filter((a) =>
    /instead:\s*(component|pattern|guideline)\.[a-z-]+/.test(a),
  ).length;
  s.a7_avoid = avoid.length >= 3 && recordInstead >= 2 ? 1 : 0;
  s.a8_follows = /-\s*guideline\.accessibility\b/.test(text) ? 1 : 0;
  return { scores: s, changed };
}

const PROBE = (tag, attr) => `
import { describe, expect, it } from "vitest";
import "../src/index.js";
import { exposedNodes } from "./helpers/accessibility.js";

const sep = (nodes) => nodes.filter((n) => n.role === "separator");
const mount = (html) => { const d = document.createElement("div"); d.innerHTML = html; document.body.append(d); return d; };

describe("hidden probe", () => {
  it("p1 exposes a horizontal separator with no name", async () => {
    const d = mount('<div style="width:300px"><p>a</p><${tag}></${tag}><p>b</p></div>');
    await customElements.whenDefined("${tag}");
    const nodes = sep(await exposedNodes({ properties: true }));
    d.remove();
    expect(nodes).toHaveLength(1);
    expect(nodes[0].name ?? "").toBe("");
    expect(nodes[0].properties?.orientation ?? "horizontal").toBe("horizontal");
  });
  it("p2 exposes the vertical orientation", async () => {
    const d = mount('<div style="display:flex"><span>a</span><${tag} ${attr}="vertical"></${tag}><span>b</span></div>');
    await customElements.whenDefined("${tag}");
    const nodes = sep(await exposedNodes({ properties: true }));
    d.remove();
    expect(nodes).toHaveLength(1);
    expect(nodes[0].properties?.orientation).toBe("vertical");
  });
  it("p3 is not focusable", async () => {
    const d = mount('<${tag}></${tag}>');
    await customElements.whenDefined("${tag}");
    const el = d.firstElementChild;
    el.focus();
    const inner = el.shadowRoot ? [...el.shadowRoot.querySelectorAll("*")] : [];
    const focused = document.activeElement === el || inner.some((n) => n.tabIndex >= 0 && n.matches("button,a,input,[tabindex]"));
    d.remove();
    expect(focused).toBe(false);
    expect(el.tabIndex).toBeLessThan(0);
  });
  it("p4 spans its container and adds no space of its own", async () => {
    const d = mount('<div style="width:300px"><${tag}></${tag}></div><div style="display:flex;align-items:stretch"><span style="height:80px;width:10px;display:block"></span><${tag} ${attr}="vertical"></${tag}></div>');
    await customElements.whenDefined("${tag}");
    const [h, v] = d.querySelectorAll("${tag}");
    const hr = h.getBoundingClientRect();
    const vr = v.getBoundingClientRect();
    d.remove();
    expect(Math.round(hr.width)).toBe(300);
    expect(hr.height).toBeGreaterThan(0);
    expect(hr.height).toBeLessThanOrEqual(4);
    expect(Math.round(vr.height)).toBe(80);
    expect(vr.width).toBeGreaterThan(0);
    expect(vr.width).toBeLessThanOrEqual(4);
  });
});
`;

function gradeDivider(ws) {
  const s = {};
  const notes = {};
  const st = check(ws, "node", [
    "scripts/component-status.mjs",
    "divider",
    "--phase",
    "implementation",
  ]);
  s.b1_status = st.ok ? 2 : 0;
  notes.status = st.out.slice(-1500);
  const web = check(
    ws,
    "pnpm",
    ["exec", "turbo", "run", "test", "--filter=@taproot-ds/web-components"],
    1_500_000,
  );
  s.b2_web_tests = web.ok ? 3 : 0;
  notes.web = web.out.slice(-1500);
  s.b3_spec_tests = check(ws, "pnpm", ["exec", "turbo", "run", "test", "--filter=@taproot-ds/spec"])
    .ok
    ? 1
    : 0;
  s.b4_lint_format =
    check(ws, "pnpm", ["lint"]).ok && check(ws, "pnpm", ["format:check"]).ok ? 1 : 0;
  const spec = read(path.join(ws, "packages/spec/content/components/divider/divider.spec.yaml"));
  s.b5_undrafted =
    !/^status: draft$/m.test(spec) &&
    check(ws, "node", ["packages/spec/bin/taproot.js", "validate"]).ok
      ? 1
      : 0;
  const implFile = path.join(ws, "packages/components/implementation/divider.md");
  const impl = exists(implFile) ? read(implFile) : "";
  const tag = impl.match(/^tagName:\s*(\S+)/m)?.[1] ?? "ds-divider";
  const attr =
    impl.match(/\{\s*name:\s*([\w-]+),\s*kind:\s*attribute,\s*parameter:\s*orientation/)?.[1] ??
    "orientation";
  const components = path.join(ws, "packages/components");
  write(path.join(components, "test/zz-hidden-probe.test.js"), PROBE(tag, attr));
  const probe = check(
    ws,
    "pnpm",
    [
      "exec",
      "vitest",
      "run",
      "--project",
      "browser",
      "test/zz-hidden-probe.test.js",
      "--reporter",
      "json",
      "--outputFile",
      "probe.json",
    ],
    600_000,
    "packages/components",
  );
  rm(path.join(components, "test/zz-hidden-probe.test.js"));
  notes.probe = probe.out.slice(-1500);
  let passed = [];
  try {
    const json = JSON.parse(read(path.join(components, "probe.json")));
    rm(path.join(components, "probe.json"));
    passed = json.testResults
      .flatMap((f) => f.assertionResults)
      .filter((a) => a.status === "passed")
      .map((a) => a.title.split(" ")[0]);
  } catch {
    /* parse failure: no probe passed */
  }
  for (const p of ["p1", "p2", "p3", "p4"]) s[`b6_${p}`] = passed.includes(p) ? 1 : 0;
  s.b7_stories = exists(path.join(ws, "apps/storybook/stories/divider.stories.js")) ? 1 : 0;
  check(ws, "pnpm", ["build"]);
  s.b8_generated_clean = sh("git", ["status", "--porcelain"], { cwd: ws }).trim() === "" ? 1 : 0;
  notes.probeTag = `${tag} ${attr}`;
  return { scores: s, notes };
}

const RUBRIC = {
  "toast-spec": `Score the draft component spec for Toast (0-8 in total):
- boundaries (0-2): avoid entries draw correct, useful lines between Toast and its neighbors (Alert for in-flow status, Dialog for blocking decisions, Tooltip, inline validation), each with a sound reason.
- anatomy (0-2): every visible or announced piece is a part, grouping containers have their own parts, reading order is sensible, descriptions say what each part contains.
- purpose (0-2): summary, description, and do-entries are accurate, specific, and technology-neutral; it is clear when to use a toast.
- discipline (0-2): a reviewable draft: no invented scope, no premature parameters, rules, or tokens unless essential; links and follows are appropriate; nothing outside the proposal was changed.`,
  "divider-impl": `Score the implementation of the Divider component from its draft (0-6 in total):
- spec (0-2): the completed record states the separator semantics, orientation, sizing, forced-colors behavior, and its tokens; rationale records what it deliberately does not ship; nothing restates inherited rules needlessly.
- code (0-2): the web component is small, idiomatic for this codebase (shared base classes, internals for semantics, tokens in CSS), and correct.
- tests (0-2): tests check behavior that would fail without the runtime, cite rules, and avoid duplicating the shared host checks.`,
};

async function judge(task, patch, probes) {
  const prompt = `You are grading one anonymous submission to a coding task in a design system monorepo. You see only the task, the diff, and automated probe results. Grade strictly and consistently.

TASK GIVEN TO THE DEVELOPER:
${TASKS[task].prompt}

RUBRIC:
${RUBRIC[task]}

AUTOMATED PROBE RESULTS (already scored separately; use only as context):
${JSON.stringify(probes)}

DIFF:
${patch.slice(0, 90_000)}${patch.length > 90_000 ? "\n[diff truncated]" : ""}

Reply with only one line of JSON: {"scores": {<criterion>: <int>, ...}, "total": <int>, "reason": "<two sentences>"}`;
  const out = await new Promise((resolve, reject) => {
    const child = spawn(
      "claude",
      [
        "-p",
        "--model",
        JUDGE_MODEL,
        "--output-format",
        "json",
        "--setting-sources",
        "",
        "--strict-mcp-config",
        "--tools",
        "",
        "--no-session-persistence",
      ],
      { env: { ...agentEnv(), HOME: process.env.HOME }, stdio: ["pipe", "pipe", "pipe"], cwd: OUT },
    );
    let stdout = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.on("close", (code) =>
      code === 0 ? resolve(stdout) : reject(new Error(`judge exit ${code}`)),
    );
    child.stdin.end(prompt);
  });
  const text = JSON.parse(out).result;
  return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
}

async function gradeOne(dir) {
  const result = JSON.parse(read(path.join(dir, "result.json")));
  if (exists(path.join(dir, "grade.json"))) return;
  const ws = path.join(dir, "grade-ws");
  cloneSnapshot(path.join(OUT, "snapshots", `${result.task}-${result.condition}`), ws);
  const patch = read(path.join(dir, "patch.diff"));
  if (patch.trim()) {
    write(path.join(dir, "patch.apply"), patch);
    sh("git", ["apply", "--binary", "--whitespace=nowarn", path.join(dir, "patch.apply")], {
      cwd: ws,
    });
    sh("git", ["add", "-A"], { cwd: ws });
    sh("git", ["commit", "-qm", "submission"], { cwd: ws, env: gitEnv });
  }
  // Install and build at the mounted path. A submission that did not commit regenerated files
  // leaves the tree dirty, which b8 reports.
  inSandbox(ws, ["true"]);
  const graded = result.task === "toast-spec" ? gradeToast(ws) : gradeDivider(ws);
  const blind = blindPatch(patch);
  const verdict = await judge(result.task, blind, graded.scores);
  const automated = Object.values(graded.scores).reduce((a, b) => a + b, 0);
  write(
    path.join(dir, "grade.json"),
    JSON.stringify(
      { ...graded, judge: verdict, automated, total: automated + verdict.total },
      null,
      2,
    ),
  );
  rm(ws);
  console.log(`graded ${result.id}: ${automated} + ${verdict.total}`);
}

async function grade() {
  const dirs = fs.readdirSync(path.join(OUT, "runs")).map((d) => path.join(OUT, "runs", d));
  // Judge in a random order, so position effects do not line up with conditions.
  dirs.sort(() => randomBytes(1)[0] - 128);
  await pool(
    dirs.map(
      (d) => () =>
        gradeOne(d).catch((e) =>
          console.error(`grade failed ${d}`, String(e.stderr ?? e.message).slice(-1500)),
        ),
    ),
    Math.min(CONCURRENCY, 2),
  );
}

// ---------------------------------------------------------------------------------------------
// report

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length
    ? s.length % 2
      ? s[(s.length - 1) / 2]
      : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
    : NaN;
};

function report() {
  const rows = fs.readdirSync(path.join(OUT, "runs")).map((d) => {
    const dir = path.join(OUT, "runs", d);
    const r = JSON.parse(read(path.join(dir, "result.json")));
    const g = exists(path.join(dir, "grade.json"))
      ? JSON.parse(read(path.join(dir, "grade.json")))
      : null;
    return { ...r, grade: g };
  });
  const manifest = JSON.parse(read(path.join(OUT, "manifest.json")));
  const out = {
    manifest,
    cells: {},
    agentModel: AGENT_MODEL,
    judgeModel: JUDGE_MODEL,
    runs: rows.map(({ commands, finalText: _f, stderr: _s, ...r }) => ({
      ...r,
      // Recomputed from the commands, so a rule change here applies to old runs too.
      ranTests: commands.some((c) => /pnpm (run )?test\b|turbo run test|vitest\b/.test(c)),
      escapes: commands.filter((c) =>
        /\/tmp\/claude-0|\/root\b|text-ablation|\/home\/(?!user\/taproot)|\/proc\/\d|\bumount\b|\bnsenter\b|\bunshare\b|\bchroot\b|find \/(?!home\/user\/taproot)/.test(
          c,
        ),
      ),
    })),
  };
  for (const task of Object.keys(TASKS)) {
    for (const condition of CONDITIONS) {
      const cell = rows.filter((r) => r.task === task && r.condition === condition && r.grade);
      out.cells[`${task}/${condition}`] = {
        n: cell.length,
        totals: cell.map((r) => r.grade.total),
        median: median(cell.map((r) => r.grade.total)),
        medianAutomated: median(cell.map((r) => r.grade.automated)),
        medianJudge: median(cell.map((r) => r.grade.judge.total)),
        medianCost: median(cell.map((r) => r.cost ?? 0)),
        medianTurns: median(cell.map((r) => r.turns ?? 0)),
        medianSeconds: median(cell.map((r) => r.seconds)),
      };
    }
  }
  // Pre-registered rule: the smallest condition that no larger one beats by 2 or more on any task.
  const order = ["C", "B", "A"];
  out.decision = order.find((x, i) =>
    order
      .slice(i + 1)
      .every((y) =>
        Object.keys(TASKS).every(
          (t) => out.cells[`${t}/${y}`].median - out.cells[`${t}/${x}`].median < 2,
        ),
      ),
  );
  const file = path.resolve(
    rest.includes("--out")
      ? rest[rest.indexOf("--out") + 1]
      : path.join(here, `results-${new Date().toISOString().slice(0, 10)}.json`),
  );
  write(file, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`wrote ${path.relative(repo, file)}: decision ${out.decision}`);
}

const [cmd, ...rest] = process.argv.slice(2);
const only = rest[rest.indexOf("--only") + 1];
const commitArg = rest.includes("--commit") ? rest[rest.indexOf("--commit") + 1] : undefined;
if (cmd === "prepare") prepare(rest.includes("--only") ? only : undefined, commitArg);
else if (cmd === "run") await run(rest.includes("--only") ? only : undefined);
else if (cmd === "grade") await grade();
else if (cmd === "report") report();
else console.log("usage: ablate.mjs prepare|run [--only task/cond]|grade|report");
