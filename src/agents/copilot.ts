import { relative } from "node:path";
import { entry } from "../entry.ts";
import { find, list, read } from "../files.ts";
import { frontmatter, globs, matches } from "../rules.ts";
import type { Agent, Entry } from "../types.ts";

export const copilot: Agent = {
  id: "copilot",
  name: "GitHub Copilot",
  source: "https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions",
  explain({ root, launch, below, target }) {
    const entries: Entry[] = [];
    const shared = find(root, ".github/copilot-instructions.md");
    if (shared) entries.push(entry(shared, "launch", "applies to the whole repository"));

    const path = relative(root, target);
    for (const file of list(`${root}/.github/instructions`, ".instructions.md")) {
      const hit = globs(frontmatter(read(file)).applyTo).find((glob) => matches(path, glob));
      entries.push(
        hit ? entry(file, "launch", `applyTo "${hit}" matches`) : entry(file, "ignored", "applyTo doesn't match this path"),
      );
    }

    const found = [...launch, ...below].reverse().flatMap((dir) => find(dir, "AGENTS.md") ?? []);
    for (const [index, file] of found.entries()) {
      entries.push(
        index === 0 ? entry(file, "launch", "nearest AGENTS.md") : entry(file, "ignored", "a nearer AGENTS.md wins"),
      );
    }
    for (const name of ["CLAUDE.md", "GEMINI.md"]) {
      const file = find(root, name);
      if (file) entries.push(entry(file, "launch", "read from the repository root"));
    }
    return entries;
  },
};
