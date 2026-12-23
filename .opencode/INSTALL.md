# Installing preflight-skills for OpenCode

## Prerequisites

- [OpenCode.ai](https://opencode.ai) 1.x installed. OpenCode 2.x expects a different plugin format and does
  not load this plugin yet.

## Installation

Add preflight-skills to the `plugin` array in your `opencode.json` (global or project-level):

```json
{
  "plugin": ["preflight-skills@git+https://github.com/akasecurity/preflight-skills.git"]
}
```

Restart OpenCode. The plugin installs through OpenCode's plugin manager and registers
all eight skills.

Verify by asking: "Use the skill tool to list skills" and confirm `crew-review` and `crew-consult`
appear.

OpenCode uses its own plugin install. If you also use Claude Code, Codex, or another harness,
install preflight-skills separately for each one.

## Usage

Use OpenCode's native `skill` tool:

```
use skill tool to load crew-review
use skill tool to load crew-consult
```

## Updating

OpenCode installs preflight-skills through a git-backed package spec. Some OpenCode and Bun
versions pin that resolved git dependency in a lockfile or cache, so a restart may not pick up the
newest commit. If updates do not appear, clear OpenCode's package cache or reinstall the plugin.

To pin a specific version (0.4.2 or later; earlier versions do not load):

```json
{
  "plugin": ["preflight-skills@git+https://github.com/akasecurity/preflight-skills.git#v0.4.2"]
}
```

## Troubleshooting

### Plugin not loading

1. Check logs: `opencode run --print-logs "hello" 2>&1 | grep -i preflight`
2. Verify the plugin line in your `opencode.json`
3. Make sure you're running a recent version of OpenCode

### Skills not found

1. Use the `skill` tool to list what's discovered
2. Check that the plugin is loading (see above)

### Tool mapping

Both skills speak in one action: run `node scripts/crew.mjs <review|consult> …` via a shell tool
and report its output. On OpenCode that resolves to the `bash` tool. Nothing else needs mapping —
neither skill asks questions, dispatches subagents, or tracks todos.

## Getting Help

- Report issues: https://github.com/akasecurity/preflight-skills/issues
