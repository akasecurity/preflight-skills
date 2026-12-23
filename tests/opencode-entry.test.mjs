import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// OpenCode 1.x installs this repo as a package and loads the plugin through package.json's entry point.
// Without one it downloads the package and loads nothing, with no error.
test("the package entry point is the OpenCode plugin, and it registers the skills folder", async () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const { main } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.ok(main, "package.json has no main");
  const plugins = Object.values(await import(pathToFileURL(join(root, main)).href));
  const config = {};
  for (const plugin of plugins) await (await plugin()).config(config);
  assert.equal(config.skills.paths.length, 1);
  assert.ok(existsSync(join(config.skills.paths[0], "crew-review", "SKILL.md")));
});
