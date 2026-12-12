/** Frontmatter and glob matching for rules files. */

export type Meta = Record<string, string | string[]>;

/** Lenient reader: `globs: *.tsx` is common but is not valid YAML. */
export function frontmatter(text: string): Meta {
  const block = /^---\n([\s\S]*?)\n---/.exec(text)?.[1];
  const meta: Meta = {};
  let key = "";
  for (const line of block?.split("\n") ?? []) {
    const item = /^\s*-\s+(.*)$/.exec(line);
    const pair = /^([\w-]+):\s*(.*)$/.exec(line);
    if (item && key) meta[key] = [...[meta[key] || []].flat(), clean(item[1]!)];
    else if (pair) meta[(key = pair[1]!)] = clean(pair[2]!);
  }
  return meta;
}

function clean(value: string): string {
  return value.trim().replace(/^(["'])(.*)\1$/, "$2");
}

/** Split `a,b` and `["a", "b"]`, but keep the commas inside `{a,b}`. */
export function globs(value: string | string[] | undefined): string[] {
  return [value ?? []]
    .flat()
    .flatMap((part) => part.replace(/^\[(.*)\]$/, "$1").split(/,(?![^{]*\})/))
    .map(clean)
    .filter(Boolean);
}

export function matches(path: string, pattern: string): boolean {
  let source = "";
  const glob = pattern.replace(/^\.?\//, "");
  for (let i = 0, depth = 0; i < glob.length; i++) {
    const char = glob[i]!;
    if (glob.startsWith("**/", i)) {
      source += "(?:.*/)?";
      i += 2;
    } else if (glob.startsWith("**", i)) {
      source += ".*";
      i += 1;
    } else if (char === "*") source += "[^/]*";
    else if (char === "?") source += "[^/]";
    else if (char === "{") (source += "(?:"), depth++;
    else if (char === "}" && depth > 0) (source += ")"), depth--;
    else if (char === "," && depth > 0) source += "|";
    else source += char.replace(/[\\^$.|+()[\]{}]/, "\\$&");
  }
  return new RegExp(`^${source}$`).test(path);
}
