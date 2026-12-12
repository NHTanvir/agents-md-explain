# agents-md-explain

`agents-md-explain` is a TypeScript CLI that shows which AGENTS.md, CLAUDE.md and rules files each coding agent loads.

Every agent has its own rules, and none of them tells you about the others:

- **Codex** joins files from the Git root down to your folder and stops at 32 KiB.
- **Claude Code** reads AGENTS.md only when there is no CLAUDE.md or CLAUDE.local.md above you.
- **Gemini CLI** skips AGENTS.md unless its settings list it.
- **GitHub Copilot** uses the nearest AGENTS.md.

## Quick start

```bash
npx github:NHTanvir/agents-md-explain                      # the current folder, every agent
npx github:NHTanvir/agents-md-explain src/api --agent codex
```

Needs Node 22.18 or newer. It only reads files. It never starts an agent, calls a model or uses the network.

## Options

| Option | What it does |
|---|---|
| `--agent ID` | one of `claude`, `codex`, `copilot`, `cursor`, `gemini`, `opencode` |
| `--cwd DIR` | the folder the agent starts in, when it differs from the path |
| `--json` | print JSON |
| `--fail-on truncated` | exit with code 1, for CI. Also accepts `ignored` |

## What each status means

| Status | Meaning |
|---|---|
| `launch` | loaded for this path from the start |
| `truncated` | loaded, but cut at the size limit |
| `on-demand` | loaded when the agent opens matching files |
| `agent-decides` | the agent picks it from its description |
| `manual` | only when you mention it |
| `ignored` | not loaded, with the reason |

## Limits

- The rules follow each agent's public docs as of 2026-12-12. Agents change them often.
- It looks inside the repository only. Files in your home folder, such as `~/.claude/CLAUDE.md`, are not listed.
- Codex fallback file names, `.claude/rules` and OpenCode's `instructions` setting are not read yet.

## License

MIT
