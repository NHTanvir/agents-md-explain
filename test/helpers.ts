import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import type { TestContext } from "node:test";
import { explain } from "../src/index.ts";

/** Build a fake repository and return "status file" lines for an agent. */
export function project(t: TestContext, files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "explain-"));
  t.after(() => rmSync(root, { recursive: true }));
  mkdirSync(join(root, ".git"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return (agent: string, path = ".", cwd = path) =>
    explain(agent, join(root, path), join(root, cwd)).map((item) => `${item.status} ${relative(root, item.file)}`);
}
