import { entry } from "../entry.ts";
import { find } from "../files.ts";
import type { Agent, Entry } from "../types.ts";

export const opencode: Agent = {
  id: "opencode",
  name: "OpenCode",
  source: "https://opencode.ai/docs/rules/",
  explain({ launch }) {
    const entries: Entry[] = [];
    for (const dir of launch) {
      const agents = find(dir, "AGENTS.md");
      const claude = find(dir, "CLAUDE.md");
      if (agents) entries.push(entry(agents, "launch", "in the start folder or above it"));
      if (claude) {
        entries.push(
          agents
            ? entry(claude, "ignored", "AGENTS.md in the same folder wins")
            : entry(claude, "launch", "used because this folder has no AGENTS.md"),
        );
      }
    }
    return entries;
  },
};
