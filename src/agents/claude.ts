import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";
import { entry } from "../entry.ts";
import { find, read } from "../files.ts";
import type { Agent, Entry } from "../types.ts";

const NAMES = ["CLAUDE.md", ".claude/CLAUDE.md", "CLAUDE.local.md"];
const MAX_HOPS = 4;

/** `@path` imports, skipping code blocks and inline code. */
export function imports(text: string): string[] {
  const prose = text.replace(/^(```|~~~)[\s\S]*?^\1/gm, "").replace(/`[^`\n]*`/g, "");
  return [...prose.matchAll(/(?:^|\s)@((?:~|\.{1,2})?[\w./-]*\w)/g)].map((match) => match[1]!);
}

function expand(file: string, seen: Set<string>, hops = 1): Entry[] {
  if (hops > MAX_HOPS) return [];
  return imports(read(file)).flatMap((name) => {
    const path = name.startsWith("~") ? homedir() + name.slice(1) : resolve(dirname(file), name);
    if (seen.has(path) || !existsSync(path) || !find(dirname(path), path.slice(dirname(path).length + 1))) return [];
    seen.add(path);
    return [entry(path, "launch", `imported by ${file.split("/").at(-1)}`), ...expand(path, seen, hops + 1)];
  });
}

export const claude: Agent = {
  id: "claude",
  name: "Claude Code",
  source: "https://code.claude.com/docs/en/memory",
  explain({ launch, below }) {
    const entries: Entry[] = [];
    const seen = new Set<string>();
    const own = launch.flatMap((dir) => NAMES.flatMap((name) => find(dir, name) ?? []));
    for (const file of own) {
      seen.add(file);
      entries.push(entry(file, "launch", "in the start folder or above it"), ...expand(file, seen));
    }
    for (const dir of launch) {
      const file = find(dir, "AGENTS.md");
      if (!file || seen.has(file)) continue;
      if (own.length > 0) {
        entries.push(entry(file, "ignored", `${own[0]!.split("/").at(-1)} exists, so AGENTS.md is not used`));
      } else {
        seen.add(file);
        entries.push(entry(file, "launch", "used because there is no CLAUDE.md"), ...expand(file, seen));
      }
    }
    for (const dir of below) {
      const file = find(dir, "CLAUDE.md");
      if (file) entries.push(entry(file, "on-demand", "loaded when Claude reads files in this folder"));
    }
    return entries;
  },
};
