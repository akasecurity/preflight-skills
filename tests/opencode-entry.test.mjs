import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// OpenCode installs this repo as a package and loads the plugin through package.json's entry point.
// Without one it downloads the package and loads nothing. One default export serves both majors:
// 1.x reads `id` and calls server(), 2.x requires `id` and calls setup().
const root = fileURLToPath(new URL("..", import.meta.url));
const { main } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const load = async () => (await import(pathToFileURL(join(root, main)).href)).default;

test("OpenCode 1.x: server() registers the skills folder once", async () => {
  const plugin = await load();
  assert.equal(typeof plugin.id, "string");
  const hooks = await plugin.server();
  const config = {};
  await hooks.config(config);
  await hooks.config(config);
  assert.equal(config.skills.paths.length, 1);
  assert.ok(existsSync(join(config.skills.paths[0], "crew-review", "SKILL.md")));
});

test("OpenCode 2.x: setup() adds every skill with its description, body and path", async () => {
  const added = [];
  await (await load()).setup({ skill: { transform: async (edit) => edit({ add: (skill) => added.push(skill) }) } });
  assert.deepEqual(added.map((s) => s.id).sort(), readdirSync(join(root, "skills")).sort());
  for (const skill of added) {
    const text = readFileSync(join(root, "skills", skill.id, "SKILL.md"), "utf8");
    assert.equal(skill.path, join(root, "skills", skill.id, "SKILL.md"));
    assert.ok(text.includes(`\nname: ${skill.name}\n`) && text.includes(`\ndescription: ${skill.description}\n`), skill.id);
    assert.ok(skill.content.length > 200 && text.endsWith(skill.content) && !skill.content.startsWith("---"), skill.id);
  }
});
