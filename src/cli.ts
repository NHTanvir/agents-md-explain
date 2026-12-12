#!/usr/bin/env node
import { existsSync } from "node:fs";
import { relative } from "node:path";
import { parseArgs } from "node:util";
import { locate } from "./files.ts";
import { agents, explain } from "./index.ts";

const HELP = `Usage: agents-md-explain [PATH] [options]

Show which instruction files each coding agent loads for PATH (default: .)

  --agent ID   one agent: ${agents.map((agent) => agent.id).join(", ")} (default: all)
  --all        every agent
  --cwd DIR    folder the agent starts in (default: PATH)
  --json       print JSON
  --fail-on S  exit 1 if a file has this status, e.g. truncated
  --help       show this help`;

function main(): number {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      agent: { type: "string" },
      all: { type: "boolean" },
      cwd: { type: "string" },
      json: { type: "boolean" },
      "fail-on": { type: "string" },
      help: { type: "boolean" },
    },
  });
  if (values.help) {
    console.log(HELP);
    return 0;
  }
  const path = positionals[0] ?? ".";
  for (const given of [path, values.cwd]) {
    if (given && !existsSync(given)) throw new Error(`no such path: ${given}`);
  }
  const ids = values.agent ? [values.agent] : agents.map((agent) => agent.id);
  const { root } = locate(path, values.cwd);
  const report = ids.map((id) => ({
    agent: id,
    source: agents.find((agent) => agent.id === id)?.source,
    files: explain(id, path, values.cwd).map((item) => ({ ...item, file: relative(root, item.file) })),
  }));

  const failOn = values["fail-on"];
  if (failOn && failOn !== "truncated" && failOn !== "ignored") throw new Error("--fail-on takes truncated or ignored");
  const code = report.some(({ files }) => files.some((item) => item.status === failOn)) ? 1 : 0;

  if (values.json) {
    console.log(JSON.stringify({ schemaVersion: 1, root, agents: report }, null, 2));
    return code;
  }
  for (const { agent, files } of report) {
    const loaded = files.reduce((sum, item) => sum + item.loaded, 0);
    console.log(`\n${agents.find((candidate) => candidate.id === agent)!.name} (${loaded} bytes at launch)`);
    if (files.length === 0) console.log("  no instruction files found");
    for (const item of files) console.log(`  ${item.status.padEnd(13)} ${item.file}: ${item.reason}`);
  }
  return code;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`error: ${(error as Error).message}`);
  process.exitCode = 2;
}
