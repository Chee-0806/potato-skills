import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { catalog, checkCatalog } from '../source.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
function sandbox(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'potato-global-'))
  t.after(() => fs.rmSync(home, { recursive: true, force: true }))
  const env = { ...process.env, HOME: home, CLAUDE_CONFIG_DIR: path.join(home, 'custom'),
    XDG_STATE_HOME: path.join(home, 'state'), npm_config_offline: 'true' }
  const run = (...args) => spawnSync('bash', [path.join(root, 'install.sh'), ...args],
    { env, cwd: home, encoding: 'utf8' })
  return { home, env, run }
}

test('Bash preview lists exactly the selected names without creating any directory', t => {
  const { home, run } = sandbox(t)
  const result = run('--global', '--dry-run')
  assert.equal(result.status, 0, result.stderr)
  const names = result.stderr.trim().split('\n').at(-1).split('、')
  assert.deepEqual(names.sort(), [...checkCatalog(catalog)].sort())
  assert.deepEqual(fs.readdirSync(home), [])
})

test('install uses skills add only for missing selections and verifies its result', t => {
  const { home, env, run } = sandbox(t)
  const dir = path.join(env.CLAUDE_CONFIG_DIR, 'skills/tdd')
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'SKILL.md'), 'my edits')
  fs.mkdirSync(path.join(home, 'state/skills'), { recursive: true })
  fs.writeFileSync(path.join(home, 'state/skills/.skill-lock.json'), JSON.stringify({
    skills: { tdd: { source: 'Chee-0806/potato-skills', ref: 'curated', skillPath: 'skills/tdd/SKILL.md' } }
  }))
  fs.writeFileSync(path.join(home, 'npx'), '#!/bin/bash\nprintf "%s\\n" "$@" > "$HOME/args"\n', { mode: 0o755 })
  env.PATH = home + path.delimiter + env.PATH
  const result = run()
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /未能确认全局技能来源/)
  const args = fs.readFileSync(path.join(home, 'args'), 'utf8').trim().split('\n')
  assert.deepEqual(args.slice(0, 7), ['--yes', 'skills@1.13.1', 'add',
    'https://github.com/Chee-0806/potato-skills/tree/curated/skills', '--global', '--agent', 'claude-code'])
  assert.deepEqual(args.slice(args.indexOf('--skill') + 1).sort(), [...checkCatalog(catalog)].filter(n => n !== 'tdd').sort())
  assert.equal(fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8'), 'my edits')
})

test('global install refuses local copies, other sources, agent files and dangling symlinks before add', t => {
  const { home, env, run } = sandbox(t)
  const dest = path.join(env.CLAUDE_CONFIG_DIR, 'skills')
  fs.mkdirSync(path.join(dest, 'tdd'), { recursive: true })
  fs.symlinkSync('missing', path.join(dest, 'how'))
  fs.mkdirSync(path.join(env.CLAUDE_CONFIG_DIR, 'agents'))
  const agent = path.join(env.CLAUDE_CONFIG_DIR, 'agents/comment-sicko.md')
  fs.writeFileSync(agent, 'my agent')
  fs.mkdirSync(path.join(home, 'state/skills'), { recursive: true })
  fs.writeFileSync(path.join(home, 'state/skills/.skill-lock.json'),
    JSON.stringify({ skills: { 'ce-plan': { source: 'other/skills' } } }))
  const attempted = run()
  assert.notEqual(attempted.status, 0)
  for (const name of ['tdd', 'how', 'ce-plan', 'comment-sicko.md']) assert.ok(attempted.stderr.includes(name))
  assert.deepEqual(fs.readdirSync(dest).sort(), ['how', 'tdd'])
  assert.equal(fs.readlinkSync(path.join(dest, 'how')), 'missing')
  assert.equal(fs.readFileSync(agent, 'utf8'), 'my agent')
})

test('global distribution keeps dependencies and agent files inside managed skill folders', t => {
  const { home } = sandbox(t)
  const target = path.join(home, 'curated')
  execFileSync(process.execPath, [path.join(root, 'installer/export-global.mjs'), target])
  const dir = path.join(target, 'skills')
  assert.deepEqual(new Set(fs.readdirSync(dir)), checkCatalog(catalog))
  const read = name => fs.readFileSync(path.join(dir, name), 'utf8')
  assert.deepEqual(JSON.parse(read('potato-router/references/curated.json')), { ...catalog, target: 'claude-code-global' })
  assert.ok(read('potato-router/SKILL.md').includes('CLAUDE_SKILL_DIR'))
  assert.ok(read('tdd/LICENSE').includes('Matt Pocock'))
  assert.ok(read('potato-router/SKILL.md').includes('全局已安装'))
  const support = 'poteto-mode/references/pstack/'
  for (const agent of catalog.pstack.agents) assert.ok(read(support + 'agents/' + agent + '.md'))
  for (const name of catalog.pstack.skills.concat(catalog.pstack.manual)) {
    assert.ok(read(name + '/SKILL.md').includes('pstack 的全局入口'))
    assert.ok(read(name + '/SKILL.md').includes(support + 'skills/' + name + '/SKILL.md'))
  }
  for (const dep of catalog.pstack.references) assert.ok(read(support + 'skills/' + dep + '/SKILL.md'))
})
