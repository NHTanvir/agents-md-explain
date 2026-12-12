import assert from "node:assert/strict";
import { test } from "node:test";
import { frontmatter, globs, matches } from "../src/rules.ts";
import { project } from "./helpers.ts";

test("globs", () => {
  assert.ok(matches("src/a/b.ts", "src/**/*.ts"));
  assert.ok(matches("src/b.ts", "src/**/*.ts"));
  assert.ok(matches("x.tsx", "./*.{ts,tsx}"));
  assert.ok(!matches("src/x.ts", "*.ts"));
  assert.ok(!matches("xats", "x.ts"));
  assert.deepEqual(globs('["a/*.{ts,tsx}", "b"]'), ["a/*.{ts,tsx}", "b"]);
});

test("frontmatter accepts bare globs and lists", () => {
  assert.deepEqual(frontmatter("---\nglobs: *.tsx\npaths:\n  - a\n  - 'b'\n---\ntext"), {
    globs: "*.tsx",
    paths: ["a", "b"],
  });
  assert.deepEqual(frontmatter("no header"), {});
});

test("copilot uses the nearest AGENTS.md and matching instructions", (t) => {
  const run = project(t, {
    "AGENTS.md": "a",
    "api/AGENTS.md": "b",
    "api/main.py": "",
    ".github/copilot-instructions.md": "c",
    ".github/instructions/py.instructions.md": '---\napplyTo: "**/*.py"\n---\n',
    ".github/instructions/ts.instructions.md": '---\napplyTo: "**/*.ts"\n---\n',
  });
  assert.deepEqual(run("copilot", "api/main.py"), [
    "launch .github/copilot-instructions.md",
    "launch .github/instructions/py.instructions.md",
    "ignored .github/instructions/ts.instructions.md",
    "launch api/AGENTS.md",
    "ignored AGENTS.md",
  ]);
});

test("cursor rule types", (t) => {
  const run = project(t, {
    "app.tsx": "",
    ".cursor/rules/a.mdc": "---\nalwaysApply: true\n---\n",
    ".cursor/rules/b.mdc": "---\nglobs: *.tsx\n---\n",
    ".cursor/rules/c.mdc": "---\nglobs: *.py\n---\n",
    ".cursor/rules/d.mdc": "---\ndescription: API style\nglobs:\n---\n",
    ".cursor/rules/e.mdc": "plain",
  });
  assert.deepEqual(
    run("cursor", "app.tsx").map((line) => line.split(" ")[0]),
    ["launch", "on-demand", "ignored", "agent-decides", "manual"],
  );
});

test("opencode reads CLAUDE.md only where AGENTS.md is missing", (t) => {
  const run = project(t, { "AGENTS.md": "a", "CLAUDE.md": "c", "web/CLAUDE.md": "w" });
  assert.deepEqual(run("opencode", "web"), ["launch AGENTS.md", "ignored CLAUDE.md", "launch web/CLAUDE.md"]);
});
