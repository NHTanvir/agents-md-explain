import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

/** Where the agent starts, and the file or folder it will work on. */
export interface Place {
  root: string;
  /** Folders from the Git root to the start folder. */
  launch: string[];
  /** Folders below the start folder, down to the target. */
  below: string[];
  target: string;
}

function gitRoot(start: string): string {
  for (let dir = start; ; dir = dirname(dir)) {
    if (existsSync(join(dir, ".git"))) return dir;
    if (dirname(dir) === dir) return start;
  }
}

function between(top: string, bottom: string): string[] {
  const rest = relative(top, bottom).split(sep).filter(Boolean);
  return rest.reduce((dirs, name) => [...dirs, join(dirs.at(-1)!, name)], [top]);
}

export function locate(path: string, cwd: string = path): Place {
  const target = resolve(path);
  const targetDir = statSync(target).isDirectory() ? target : dirname(target);
  const start = statSync(resolve(cwd)).isDirectory() ? resolve(cwd) : dirname(resolve(cwd));
  const root = gitRoot(start);
  const inside = !relative(start, targetDir).startsWith("..");
  return { root, target, launch: between(root, start), below: inside ? between(start, targetDir).slice(1) : [] };
}

/** Exact-case lookup, so `agents.md` never counts as `AGENTS.md`. */
export function find(dir: string, name: string): string | undefined {
  const file = join(dir, name);
  const folder = dirname(file);
  if (!existsSync(folder) || !statSync(folder).isDirectory()) return undefined;
  const exact = readdirSync(folder).includes(file.slice(folder.length + 1));
  return exact && statSync(file, { throwIfNoEntry: false })?.isFile() ? file : undefined;
}

export function read(file: string): string {
  return readFileSync(file, "utf8").replace(/^﻿/, "").replaceAll("\r\n", "\n");
}

export function size(file: string): number {
  return statSync(file).size;
}

/** All files with an ending below a folder, in a stable order. */
export function list(dir: string, ending: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(ending))
    .sort()
    .map((name) => join(dir, name));
}
