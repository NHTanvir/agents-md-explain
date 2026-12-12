import type { Place } from "./files.ts";

export type Status = "launch" | "truncated" | "on-demand" | "agent-decides" | "manual" | "ignored";

export interface Entry {
  file: string;
  status: Status;
  reason: string;
  /** Bytes in the file, and how many of them the agent sees. */
  bytes: number;
  loaded: number;
}

export interface Agent {
  id: string;
  name: string;
  source: string;
  explain(place: Place): Entry[];
}
