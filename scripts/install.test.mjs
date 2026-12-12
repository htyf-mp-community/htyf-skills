import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const script = fileURLToPath(new URL('./install.mjs', import.meta.url));
test('installs all migration references and preserves an existing installation', t => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'htyf-skills-test-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  const run = () => spawnSync(process.execPath, [script, '--project', project], { encoding: 'utf8' });
  assert.equal(run().status, 0);
  const installed = path.join(project, '.agents/skills/htyf-migration');
  for (const file of ['SKILL.md', 'references/cli-workflow.md', 'references/cocos-workflow.md', 'references/migration-rules.md', 'agents/openai.yaml']) {
    assert.ok(fs.statSync(path.join(installed, file)).size > 0, file);
  }
  fs.writeFileSync(path.join(installed, 'SKILL.md'), 'local edits');
  assert.notEqual(run().status, 0);
  assert.equal(fs.readFileSync(path.join(installed, 'SKILL.md'), 'utf8'), 'local edits');
});

test('localized help and dry runs do not write files', t => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'htyf-skills-i18n-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  for (const lang of ['en', 'zh-CN', 'zh-TW']) {
    const result = spawnSync(process.execPath, [script, '--project', project, '--lang', lang, '--dry-run'], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(fs.readdirSync(project), []);
    assert.equal(spawnSync(process.execPath, [script, '--help', '--lang', lang]).status, 0);
  }
  const result = spawnSync(process.execPath, [script, '--project', path.join(project, 'missing'), '--lang', 'zh-TW'], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /專案目錄不存在/);
  assert.doesNotMatch(result.stderr, /at file:/);
});

test('supports agent-specific directories and refuses dangling installations', t => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'htyf-skills-agents-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  for (const agent of ['claude', 'cursor']) {
    const result = spawnSync(process.execPath, [script, '--project', project, '--agent', agent], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(path.join(project, `.${agent}/skills/htyf-migration/references/internationalization.md`)));
  }
  const parent = path.join(project, '.agents/skills');
  fs.mkdirSync(parent, { recursive: true });
  fs.symlinkSync(path.join(project, 'missing'), path.join(parent, 'htyf-migration'));
  assert.equal(spawnSync(process.execPath, [script, '--project', project]).status, 1);
  assert.equal(spawnSync(process.execPath, [script, '--project', project, '--lang', 'fr']).status, 1);
});
