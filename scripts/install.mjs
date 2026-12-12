import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { resolveLocale, translator } from './i18n.mjs';

const args = process.argv.slice(2);
let locale = resolveLocale(process.env.HTYF_LANG || process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG) || 'en';
for (let i = 0; i < args.length; i++) {
  const value = args[i].startsWith('--lang=') ? args[i].slice(7) : args[i] === '--lang' ? args[i + 1] : undefined;
  if (value && resolveLocale(value)) locale = resolveLocale(value);
}
const t = translator(locale);
try {
  const { values } = parseArgs({ args, options: {
    project: { type: 'string' }, agent: { type: 'string', default: 'codex' },
    lang: { type: 'string' }, 'dry-run': { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
  } });
  if (values.lang !== undefined && !resolveLocale(values.lang)) throw new Error(t('language', values.lang));
  if (values.help) {
    console.log(t('usage'));
  } else {
    if (!values.project?.trim()) throw new Error(t('required'));
    const agentPaths = { codex: '.agents/skills', claude: '.claude/skills', cursor: '.cursor/skills' };
    if (!Object.hasOwn(agentPaths, values.agent)) throw new Error(t('agent', values.agent));
    const project = path.resolve(values.project);
    if (!fs.existsSync(project) || !fs.statSync(project).isDirectory()) throw new Error(t('project', project));
    const source = fileURLToPath(new URL('../skills/htyf-migration/', import.meta.url));
    const destination = path.join(project, agentPaths[values.agent], 'htyf-migration');
    // lstat detects dangling symlinks too. Never overwrite an installation.
    let exists = false;
    try { fs.lstatSync(destination); exists = true; } catch (error) { if (error.code !== 'ENOENT') throw error; }
    if (exists) throw new Error(t('exists', destination));
    if (values['dry-run']) {
      console.log(t('preview', destination));
    } else {
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.cpSync(source, destination, { recursive: true, errorOnExist: true, force: false });
      console.log(t('installed', destination));
      console.log(t('session'));
    }
  }
} catch (error) {
  console.error(t('failed', error.message));
  process.exitCode = 1;
}
