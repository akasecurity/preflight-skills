/**
 * preflight-skills plugin for OpenCode.ai
 *
 * Makes this repo's skills discoverable without manual symlinks or config edits. The skills are
 * opt-in, triggered by their own descriptions, so the plugin registers them and does nothing else.
 *
 * One default export serves both major versions: OpenCode 1.x calls `server()`, 2.x calls `setup()`.
 */

import { readdirSync, readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const skillsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../skills');

// The frontmatter of these skills is one `key: value` per line.
function readSkill(id) {
  const file = path.join(skillsDir, id, 'SKILL.md');
  const [, frontmatter, content] = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  const field = (key) => frontmatter.match(new RegExp(`^${key}: *(.+)$`, 'm'))[1].trim();
  return { id, name: field('name'), description: field('description'), path: file, content };
}

export default {
  id: 'preflight-skills',

  // OpenCode 1.x: add the skills folder to the live config.
  server: async () => ({
    config: async (config) => {
      config.skills = config.skills || {};
      config.skills.paths = config.skills.paths || [];
      if (!config.skills.paths.includes(skillsDir)) config.skills.paths.push(skillsDir);
    },
  }),

  // OpenCode 2.x: a plugin cannot add a skills folder there, so add each skill.
  setup: async (ctx) => {
    const skills = readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => readSkill(e.name));
    await ctx.skill.transform((editor) => {
      for (const skill of skills) editor.add(skill);
    });
  },
};
