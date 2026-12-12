import { entry } from "../entry.ts";
import { find, read } from "../files.ts";
import type { Agent, Entry } from "../types.ts";

const LIMIT = 32 * 1024;

export const codex: Agent = {
  id: "codex",
  name: "Codex CLI",
  source: "https://learn.chatgpt.com/docs/agent-configuration/agents-md",
  explain({ launch, below }) {
    const entries: Entry[] = [];
    let left = LIMIT;
    for (const dir of launch) {
      let winner: string | undefined;
      for (const name of ["AGENTS.override.md", "AGENTS.md"]) {
        const file = find(dir, name);
        if (!file) continue;
        if (winner) {
          entries.push(entry(file, "ignored", "AGENTS.override.md in the same folder wins"));
        } else if (!read(file).trim()) {
          entries.push(entry(file, "ignored", "the file is empty"));
        } else {
          winner = file;
          const found = entry(file, "launch", "joined from the Git root down to the start folder");
          if (left === 0) {
            entries.push({ ...found, status: "ignored", loaded: 0, reason: "the 32 KiB limit was already used up" });
          } else if (found.bytes > left) {
            entries.push({ ...found, status: "truncated", loaded: left, reason: "cut at the 32 KiB limit" });
            left = 0;
          } else {
            entries.push(found);
            left -= found.bytes;
          }
        }
      }
    }
    for (const dir of below) {
      const file = find(dir, "AGENTS.md");
      if (file) entries.push(entry(file, "ignored", "below the start folder, not loaded at launch"));
    }
    return entries;
  },
};
