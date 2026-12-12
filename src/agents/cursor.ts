import { relative } from "node:path";
import { entry } from "../entry.ts";
import { find, list, read } from "../files.ts";
import { frontmatter, globs, matches } from "../rules.ts";
import type { Agent, Entry } from "../types.ts";

export const cursor: Agent = {
  id: "cursor",
  name: "Cursor",
  source: "https://docs.grok.com/build/agents-window/rules",
  explain({ root, launch, below, target }) {
    const path = relative(root, target);
    const entries = list(`${root}/.cursor/rules`, ".mdc").map((file): Entry => {
      const meta = frontmatter(read(file));
      const patterns = globs(meta.globs);
      if (meta.alwaysApply === "true") return entry(file, "launch", "alwaysApply is true");
      if (patterns.length > 0) {
        const hit = patterns.find((glob) => matches(path, glob));
        return hit
          ? entry(file, "on-demand", `globs "${hit}" matches`)
          : entry(file, "ignored", "globs don't match this path");
      }
      if (meta.description) return entry(file, "agent-decides", "the agent picks it by its description");
      return entry(file, "manual", "only when you mention the rule");
    });
    for (const dir of [...launch, ...below]) {
      const file = find(dir, "AGENTS.md");
      if (!file) continue;
      entries.push(
        launch.includes(dir)
          ? entry(file, "launch", "in the start folder or above it")
          : entry(file, "on-demand", "applies to files in this folder"),
      );
    }
    const legacy = find(root, ".cursorrules");
    if (legacy) entries.push(entry(legacy, "launch", "legacy file, move it to .cursor/rules"));
    return entries;
  },
};
