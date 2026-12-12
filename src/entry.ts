import { size } from "./files.ts";
import type { Entry, Status } from "./types.ts";

export function entry(file: string, status: Status, reason: string): Entry {
  const bytes = size(file);
  return { file, status, reason, bytes, loaded: status === "launch" ? bytes : 0 };
}
