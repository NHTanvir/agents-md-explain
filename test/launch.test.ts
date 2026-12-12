import assert from "node:assert/strict";
import { test } from "node:test";
import { imports } from "../src/agents/claude.ts";
import { explain } from "../src/index.ts";
import { project } from "./helpers.ts";

test("claude uses AGENTS.md only without any CLAUDE file", (t) => {
  assert.deepEqual(project(t, { "AGENTS.md": "a" })("claude"), ["launch AGENTS.md"]);
  assert.deepEqual(project(t, { "AGENTS.md": "a", "CLAUDE.local.md": "c" })("claude"), [
    "launch CLAUDE.local.md",
    "ignored AGENTS.md",
  ]);
});

test("claude follows imports and loads nested files on demand", (t) => {
  const run = project(t, {
    "CLAUDE.md": "See @AGENTS.md\n```\n@skip.md\n```",
    "AGENTS.md": "@CLAUDE.md @docs/style.md",
    "docs/style.md": "s",
    "skip.md": "x",
    "web/CLAUDE.md": "w",
  });
  assert.deepEqual(run("claude", "web", "."), [
    "launch CLAUDE.md",
    "launch AGENTS.md",
    "launch docs/style.md",
    "on-demand web/CLAUDE.md",
  ]);
});

test("imports ignore emails and code", () => {
  assert.deepEqual(imports("me@x.com `@a.md` @./b.md and @c/d.md."), ["./b.md", "c/d.md"]);
});

test("codex prefers the override and skips empty and nested files", (t) => {
  const run = project(t, {
    "AGENTS.override.md": "o",
    "AGENTS.md": "a",
    "api/AGENTS.override.md": " ",
    "api/AGENTS.md": "b",
    "api/v1/AGENTS.md": "c",
  });
  assert.deepEqual(run("codex", "api/v1", "api"), [
    "launch AGENTS.override.md",
    "ignored AGENTS.md",
    "ignored api/AGENTS.override.md",
    "launch api/AGENTS.md",
    "ignored api/v1/AGENTS.md",
  ]);
});

test("codex cuts at 32 KiB", (t) => {
  const run = project(t, { "AGENTS.md": "x".repeat(40_000), "api/AGENTS.md": "b" });
  assert.deepEqual(run("codex", "api"), ["truncated AGENTS.md", "ignored api/AGENTS.md"]);
});

test("gemini reads AGENTS.md only when settings list it", (t) => {
  assert.deepEqual(project(t, { "AGENTS.md": "a", "GEMINI.md": "g" })("gemini"), [
    "launch GEMINI.md",
    "ignored AGENTS.md",
  ]);
  const settings = JSON.stringify({ context: { fileName: ["AGENTS.md"] } });
  assert.deepEqual(project(t, { "AGENTS.md": "a", ".gemini/settings.json": settings })("gemini"), ["launch AGENTS.md"]);
});

test("file names are case sensitive, unknown agents fail", (t) => {
  assert.deepEqual(project(t, { "agents.md": "a" })("codex"), []);
  assert.throws(() => explain("nope", "."), /unknown agent/);
});
