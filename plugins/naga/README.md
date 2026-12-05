# Naga agent plugin

One skill, shared by the Claude Code and Codex plugins, that tells a coding agent that Naga
is available through the `naga` command, when
to use it, and where to start. It is the same guidance the
global install writes to `~/.agents/skills/naga/SKILL.md`. It carries no component docs and names no
version; the CLI answers those. It is generated from `renderComputerAgentText` in
`packages/cli/foundation/agent-docs/computer-agent-text.mjs`: `pnpm generate:agent-plugin-skill` rewrites it and `pnpm check:agent-plugin-skill`
(part of `check:repo`) fails when it drifts.

Claude Code:

```sh
claude plugin marketplace add meta/naga
claude plugin install naga@naga
```

Codex: add `meta/naga` as a marketplace and enable `naga@naga`.

Listing on the Claude Marketplace is a separate, manual step at
[Connectors and plugins](https://claude.com/marketplace/connectors-plugins). Only people who
can push that listing do so; this repository ships the plugin files for it.
