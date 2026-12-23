# Changelog

Notable changes to preflight-skills. Format loosely follows Keep a Changelog;
versions follow semver.

## [Unreleased]

### Added
- The plugin loads on OpenCode 2.x too. Its default export carries `server()` for 1.x and `setup()` for 2.x.
  The named export `PreflightSkillsPlugin` is gone; OpenCode reads the default export.

### Fixed
- `research.mjs` runs when its path goes through a symlink, such as a symlinked config folder. Before, it
  printed nothing and exited 0, so `secure-research` got no result.

## [0.4.2] — 2026-12-22

### Security
- The Claude seats are read-only whatever your default permission mode is. They were started with
  `--allowedTools Read Grep Glob`, which approves those tools but leaves the others available. Seats now
  get only `Read`, `Grep` and `Glob`, no MCP servers, and neither the settings nor the `CLAUDE.md` of the repository under
  review. `Read` deny rules that should apply to the seats belong in your user settings.

### Fixed
- The install on OpenCode 1.x loads the skills. `package.json` named no entry point, so OpenCode downloaded
  the package but never loaded the plugin. OpenCode 2.x expects a different plugin format and is not
  supported yet; the README says so.
- `crew.mjs` runs when its path goes through a symlink, such as a symlinked config folder. Before, it
  printed nothing. Homebrew installs were not affected.

### Changed
- Capability tiers are named `fast` / `balanced` / `extra` (older `cheap` / `standard` / `most-capable`
  stay accepted as aliases). claude tiers resolve to the CLI aliases `haiku` / `sonnet` / `opus`; an
  explicit `claude:<model>` passes through. No tier, alias or description selects any other model.
- No code default names an OpenAI model id. The dispatching agent picks the model and effort from
  `codex debug models` and passes `openai:<model>@<effort>` (or `codex:<model>@<effort>` for research);
  an omitted half leaves the Codex CLI's own default. `secure-research` `auto` is now bare `codex`
  (with a run warning) when codex is installed, else `claude:haiku`. This package has no user config
  file, so there is no `autoCodex` setting.
- `experiment` no longer defaults to caution. An inconclusive result still keeps a setting that was
  chosen on a measured basis, but it no longer keeps a guard, check, cap or halt that was added
  without evidence: the skill now recommends removing or loosening it and says that is the basis.
  Tunable defaults follow the evidence instead of the most cautious value.

## [0.4.1] — 2026-09-28

### Fixed
- `secure-research-workflow` no longer ships a filler report as the answer. A synthesis model that
  gives up after repeated malformed attempts can return a report that passes the schema but is
  grounded in nothing (a real run returned summary "Test summary." and one finding "test" citing
  `https://example.com`). A report now counts only if at least one citation matches a URL the
  researchers gathered. An ungrounded or failed first attempt is retried once through the sharded
  map-reduce; only if that also fails does the run fall back to the deduped harvest, whose summary
  now says both attempts failed. `stats.synthesis` reads `sharded-retry` when the retry was used.

## [0.4.0] — 2026-09-28

### Added
- `multiplechoice`: a prompt-only skill that asks the user for the decisions they need to make, as
  multiple-choice questions with the agent's recommendation first. It covers open decisions, the
  consequential calls the agent made on the user's behalf (which go to the picker too, not into
  prose), and choices an experiment could settle, proposed as the experiment. It checks facts before
  framing, quotes the user's own constraints without widening them, and asks rounds of up to four,
  one round per turn. Harnesses without a picker tool get a numbered list answered as `1a 2c`.
- `experiment`: a prompt-only checklist for settling a question by measurement. It checks earlier
  results and your own changes first, then runs a controlled, interleaved, repeated test on a real
  workload with shared systems guarded. Contaminated runs are excluded by timeline, the original
  config is restored and verified, and the result carries its evidence grade: measured, researched,
  inferred or inconclusive.
- `priorart`: a prompt-only checklist for looking before building. It checks the decision log and
  notes, existing scripts, the components on either side (full config and source), platform
  facilities and maintained projects. It prefers turning on or fixing what exists and never edits
  vendored code.

## [0.3.0] — 2026-09-26

### Added
- `secure-research`: cited web research spread across search engines (`claude`, `codex`, `agy`,
  `grok`, and a self-hosted SearXNG). `scripts/research.mjs` fans researchers out, per angle,
  round-robin or on every engine. The session model scopes the question, runs one bounded gap-check
  wave, and writes a report grounded in quoted sources. Sensitive topics are gated, redacted and kept
  on SearXNG, and the engine refuses other engines for them. Claude Code runs it as the
  `preflight:secure-research-workflow` Workflow, where each researcher shows as its own agent.
  Engines take a model tune (`claude:sonnet`, `codex:gpt-6-luna@low`) so one run can compare models,
  and briefs report cost or tokens when the CLI does. `all` leaves out `grok`, whose headless tool
  policy is unverified.
  The default engine, `auto`, is `codex:gpt-6-luna@low` when codex is installed and `claude:haiku`
  otherwise. It measured best on quote fidelity, speed and cost. The searxng engine fetches the top
  result pages itself and returns verbatim excerpts.
  Every workflow subagent prompt starts with a task-isolation guard, because a live run showed
  subagents picking up the parent session's latest chat message and answering that instead.

### Fixed
- agy (google) seats no longer come back `skipped` on every run. Headless `agy -p` auto-denies any
  tool that needs a permission prompt and exits 0 with empty output, which caught both the temp
  packet file (outside the workspace) and the shell commands agy used to explore the repo. The
  packet now goes inline as the `-p` prompt, and agy seats get a note to work from the packet and
  use only in-workspace file viewing. No temp packet file is written anymore. A prompt over the
  platform's argv bound (768 KiB on macOS, 120 KiB on Linux, 30 KiB on Windows), or one the OS
  rejects with E2BIG, is refused before spawning (`not run: …`, outcome `refused` in telemetry) and
  is never truncated. Trade-off: an inline prompt is visible in the process list to other local
  users while the seat runs, which the old owner-only temp file was not.
- agy seats are no longer told they "may freely explore the repository". agy explored with shell
  commands, which headless mode auto-denies.
- A seat that exits 0 without a parsable reply now shows its stderr in the skip reason, not just
  "no parsable JSON verdict".

## [0.2.2] — 2026-07-20

### Changed
- Renamed the project to **preflight-skills** and the plugin id to **preflight** (was
  `flightcrew`). Reinstall as `preflight@akasecurity`. Telemetry now writes to `~/.preflight/`.

## [0.2.0] — 2026-07-09

First public release.

### Added
- `crew-review` — cross-family multi-model review of a git range: two blind reads
  (RECALL + PRECISION) plus an independent judge, report-only.
- `crew-consult` — the same two-reads-plus-judge pipeline over a design doc or file.
- `biascheck` — neutral median authenticity scorer for a writing draft (N reads of
  one model, median and spread reported).
- `unbias` — prompt-only de-slop pass applying the tells catalog in place.
- Zero-dependency engine `scripts/crew.mjs`; anchor-based freshness pinning; loud
  degradation on missing model seats.
