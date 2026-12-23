# Installing preflight-skills for OpenCode

## Prerequisites

- [OpenCode.ai](https://opencode.ai) installed, 1.18 or later, or 2.x.

## Installation

Add preflight-skills to your `opencode.json` (global or project-level). OpenCode 2.x calls the array `plugins`:

```json
{
  "plugins": ["preflight-skills@git+https://github.com/akasecurity/preflight-skills.git"]
}
```

OpenCode 1.x calls it `plugin`:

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

To pin a specific version (on 1.x, 0.4.2 or later; 2.x needs a version after 0.4.2):

```json
{
  "plugin": ["preflight-skills@git+https://github.com/akasecurity/preflight-skills.git#v0.4.2"]
}
```

## Troubleshooting

### Plugin not loading

1. Check logs: `opencode run --print-logs "hello" 2>&1 | grep -i preflight` (on 2.x add `--standalone`)
2. Verify the plugin line in your `opencode.json`, and its key: `plugins` on 2.x, `plugin` on 1.x
3. Make sure you're running a recent version of OpenCode

### Skills not found

1. Use the `skill` tool to list what's discovered
2. Check that the plugin is loading (see above)

### Tool mapping

`crew-review`, `crew-consult`, `biascheck` and `secure-research` run a script with `node` via a shell
tool. On OpenCode that is the `bash` tool. The other skills run no script; `multiplechoice` asks you
questions.

## Getting Help

- Report issues: https://github.com/akasecurity/preflight-skills/issues
