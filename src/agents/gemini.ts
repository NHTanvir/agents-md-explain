import { entry } from "../entry.ts";
import { find, read } from "../files.ts";
import type { Agent, Entry } from "../types.ts";

function contextNames(root: string): string[] {
  const settings = find(root, ".gemini/settings.json");
  if (!settings) return ["GEMINI.md"];
  try {
    const name = JSON.parse(read(settings))?.context?.fileName;
    return name ? [name].flat() : ["GEMINI.md"];
  } catch {
    return ["GEMINI.md"]; // settings with comments can't be parsed here
  }
}

export const gemini: Agent = {
  id: "gemini",
  name: "Gemini CLI",
  source: "https://geminicli.com/docs/cli/gemini-md/",
  explain({ root, launch, below }) {
    const names = contextNames(root);
    const entries: Entry[] = [];
    for (const dir of [...launch, ...below]) {
      const early = launch.includes(dir);
      for (const name of names) {
        const file = find(dir, name);
        if (!file) continue;
        entries.push(
          early
            ? entry(file, "launch", "in the start folder or above it")
            : entry(file, "on-demand", "loaded when a tool opens files in this folder"),
        );
      }
      const agents = names.includes("AGENTS.md") ? undefined : find(dir, "AGENTS.md");
      if (agents) entries.push(entry(agents, "ignored", "context.fileName in .gemini/settings.json doesn't list it"));
    }
    return entries;
  },
};
