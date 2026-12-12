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

## License

MIT
