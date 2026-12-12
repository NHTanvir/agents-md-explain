import { claude } from "./agents/claude.ts";
import { codex } from "./agents/codex.ts";
import { copilot } from "./agents/copilot.ts";
import { cursor } from "./agents/cursor.ts";
import { gemini } from "./agents/gemini.ts";
import { opencode } from "./agents/opencode.ts";
import { locate } from "./files.ts";
import type { Agent, Entry } from "./types.ts";

export type { Agent, Entry, Status } from "./types.ts";

export const agents: Agent[] = [claude, codex, copilot, cursor, gemini, opencode];

/** Explain which instruction files one agent loads for a path. */
export function explain(id: string, path: string, cwd?: string): Entry[] {
  const agent = agents.find((candidate) => candidate.id === id);
  if (!agent) throw new Error(`unknown agent "${id}", expected one of: ${agents.map((a) => a.id).join(", ")}`);
  return agent.explain(locate(path, cwd));
}
