import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { catalog, checkCatalog } from '../source.mjs'

const script = fileURLToPath(new URL('../../install.sh', import.meta.url))
const expected = Object.fromEntries(['potato', 'matt', 'pstack', 'ce'].map(key => {
  const group = catalog[key]
  const repo = group.root ? 'https://github.com/' + group.repo + '/tree/main/' + group.root : group.repo
  return [repo || 'Chee-0806/potato-skills', group.skills.concat(group.manual ?? [], group.internal ?? []).sort()]
}))

function sandbox(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'potato-global-'))
  t.after(() => fs.rmSync(home, { recursive: true, force: true }))
  const env = { HOME: home, CLAUDE_CONFIG_DIR: path.join(home, 'custom'), XDG_STATE_HOME: path.join(home, 'state'),
    PATH: home + path.delimiter + process.env.PATH, npm_config_offline: 'true' }
  const run = (...args) => spawnSync('bash', [script, ...args], { env, cwd: home, encoding: 'utf8' })
  return { home, env, run }
}

test('preview names each upstream and only the selected skills, without writing to a fresh home', t => {
  const { home, run } = sandbox(t)
  const result = run('--global', '--dry-run')
  assert.equal(result.status, 0, result.stderr)
  const lines = result.stdout.split('\n').filter(line => line.startsWith('目标 '))
  assert.equal(lines.length, 4)
  assert.deepEqual(Object.fromEntries(lines.map(line => {
    const [source, names] = line.slice(3).split('，选中 ')
    return [source, names.split(' ').sort()]
  })), expected)
  assert.equal(run('--invalid').status, 2)
  assert.deepEqual(fs.readdirSync(home), [])
})

test('collisions stay untouched, missing selections still install', t => {
  const { home, env, run } = sandbox(t)
  const dest = path.join(env.CLAUDE_CONFIG_DIR, 'skills')
  fs.mkdirSync(path.join(dest, 'tdd'), { recursive: true })
  fs.symlinkSync('missing', path.join(dest, 'how'))
  fs.mkdirSync(path.join(home, '.agents/skills/why'), { recursive: true })
  fs.mkdirSync(path.join(home, 'state/skills'), { recursive: true })
  fs.writeFileSync(path.join(home, 'state/skills/.skill-lock.json'),
    JSON.stringify({ skills: { 'ce-plan': { source: 'other/skills' } } }))
  fs.mkdirSync(path.join(env.CLAUDE_CONFIG_DIR, 'commands'))
  fs.writeFileSync(path.join(env.CLAUDE_CONFIG_DIR, 'commands/arena.md'), 'custom')
  stub(home)
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  const calls = fs.readFileSync(path.join(home, 'calls'), 'utf8').trim().split('\n').map(s => JSON.parse(s))
  const added = calls.flatMap(args => args.slice(9, args.indexOf('--yes', 9)))
  const conflicts = ['tdd', 'how', 'why', 'ce-plan', 'arena']
  const missing = [...checkCatalog(catalog)].filter(name => !conflicts.includes(name))
  assert.deepEqual(added.sort(), missing.sort())
  for (const name of conflicts) {
    assert.ok(result.stdout.includes('保留 ' + name))
  }
  assert.equal(run('--replace', 'arena').status, 1)
  assert.equal(run('--replace', 'how').status, 1)
  assert.deepEqual(fs.readdirSync(path.join(dest, 'tdd')), [])
  assert.equal(fs.readlinkSync(path.join(dest, 'how')), 'missing')
})

test('four symlink installs use their official repositories and rerunning preserves local edits', t => {
  const { home, env, run } = sandbox(t)
  stub(home)
  const first = run()
  assert.equal(first.status, 0, first.stderr)
  const calls = () => fs.readFileSync(path.join(home, 'calls'), 'utf8').trim().split('\n').map(s => JSON.parse(s))
  const records = calls()
  assert.equal(records.length, 4)
  for (const args of records) {
    const source = args[3]
    assert.deepEqual(args.slice(0, 9), ['--yes', 'skills@1.13.1', 'add', source, '--global', '--agent', 'claude-code', '--symlink', '--skill'])
    assert.deepEqual(args.slice(9, args.indexOf('--yes', 9)).sort(), expected[source])
    assert.ok(!args.includes('--copy') && !args.includes('--force'))
  }
  const dir = path.join(env.CLAUDE_CONFIG_DIR, 'skills')
  assert.deepEqual(new Set(fs.readdirSync(dir)), checkCatalog(catalog))
  const skill = path.join(dir, 'tdd/SKILL.md')
  fs.writeFileSync(skill, 'my edits')
  assert.equal(run().status, 0)
  assert.equal(calls().length, 4)
  assert.equal(fs.readFileSync(skill, 'utf8'), 'my edits')
})

test('does not report success if the CLI exits without installing anything', t => {
  const { home, run } = sandbox(t)
  fs.writeFileSync(path.join(home, 'npx'), '#!/bin/bash\nexit 0\n', { mode: 0o755 })
  const result = run()
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /未安装完整/)
})

function stub(home) {
  fs.writeFileSync(path.join(home, 'npx'), '#!/usr/bin/env node\n' + mockAdd.toString() + '\nmockAdd()\n', { mode: 0o755 })
}

// Offline npx stand-in. Never allow a test to write into the developer's home.
function mockAdd() {
  const fs = require('node:fs')
  const { HOME, XDG_STATE_HOME, CLAUDE_CONFIG_DIR } = process.env
  const args = process.argv.slice(2)
  fs.appendFileSync(HOME + '/calls', JSON.stringify(args) + '\n')
  const [source, prefix] = args[3].replace('https://github.com/', '').split('/tree/main/')
  const file = XDG_STATE_HOME + '/skills/.skill-lock.json'
  const lock = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { skills: {} }
  fs.mkdirSync(XDG_STATE_HOME + '/skills', { recursive: true })
  fs.mkdirSync(CLAUDE_CONFIG_DIR + '/skills', { recursive: true })
  for (const name of args.slice(9, args.indexOf('--yes', 9))) {
    const dir = HOME + '/.agents/skills/' + name
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(dir + '/SKILL.md', name)
    fs.rmSync(CLAUDE_CONFIG_DIR + '/skills/' + name, { recursive: true, force: true })
    fs.symlinkSync(dir, CLAUDE_CONFIG_DIR + '/skills/' + name)
    lock.skills[name] = { source, skillPath: (prefix ? prefix + '/' : '') + 'skills/' + name + '/SKILL.md' }
  }
  fs.writeFileSync(file, JSON.stringify(lock))
}

test('Magpie links at either level are preserved even on explicit replacement', t => {
  const { home, env, run } = sandbox(t)
  const magpie = path.join(home, '.config/magpie/library/skills')
  const dir = path.join(home, '.agents/skills')
  const dest = path.join(env.CLAUDE_CONFIG_DIR, 'skills')
  for (const d of [dir, dest]) fs.mkdirSync(d, { recursive: true })
  for (const name of ['grill-me', 'to-tickets']) {
    fs.mkdirSync(path.join(magpie, name), { recursive: true })
    fs.writeFileSync(path.join(magpie, name, 'SKILL.md'), 'my copy')
  }
  fs.symlinkSync(path.join(magpie, 'grill-me'), path.join(dir, 'grill-me'))
  fs.symlinkSync(path.join(dir, 'grill-me'), path.join(dest, 'grill-me'))
  fs.symlinkSync(path.join(magpie, 'to-tickets'), path.join(dest, 'to-tickets'))
  stub(home)
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /保留 Magpie 2 项/)
  for (const name of ['grill-me', 'to-tickets']) {
    assert.equal(run('--replace', name).status, 1)
    assert.equal(fs.realpathSync(path.join(dest, name)), fs.realpathSync(path.join(magpie, name)))
    assert.equal(fs.readFileSync(path.join(dest, name, 'SKILL.md'), 'utf8'), 'my copy')
  }
})

test('explicit replacement backs up both old copies, is scoped and can be previewed', t => {
  const { home, env, run } = sandbox(t)
  stub(home)
  const name = 'potato-router'
  const old = path.join(home, '.agents/skills', name)
  const other = path.join(env.CLAUDE_CONFIG_DIR, 'skills', name)
  for (const dir of [old, other]) {
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'SKILL.md'), dir)
  }
  assert.equal(run('--replace', name, '--dry-run').status, 0)
  assert.equal(run('--replace', '../other').status, 1)
  assert.equal(run('--replace', name, '--replace', 'tdd').status, 2)
  assert.ok(!fs.existsSync(path.join(home, 'calls')))
  const result = run('--replace', name)
  assert.equal(result.status, 0, result.stderr)
  const backup = result.stdout.match(/备份位置 (.+)/)[1]
  assert.equal(fs.readFileSync(path.join(backup, 'agents/SKILL.md'), 'utf8'), old)
  assert.equal(fs.readFileSync(path.join(backup, 'claude/SKILL.md'), 'utf8'), other)
  assert.equal(fs.readlinkSync(other), old)
  assert.deepEqual(fs.readdirSync(path.dirname(old)), [name])
  assert.equal(run('--replace', name).status, 0)
  assert.equal(fs.readFileSync(path.join(home, 'calls'), 'utf8').trim().split('\n').length, 1)
})

test('a failed source switch restores the directory and original relative symlink', t => {
  const { home, env, run } = sandbox(t)
  const dir = path.join(home, '.agents/skills/tdd')
  const link = path.join(env.CLAUDE_CONFIG_DIR, 'skills/tdd')
  fs.mkdirSync(dir, { recursive: true })
  fs.mkdirSync(path.dirname(link), { recursive: true })
  fs.writeFileSync(path.join(dir, 'SKILL.md'), 'old')
  fs.symlinkSync('../../.agents/skills/tdd', link)
  fs.mkdirSync(path.join(home, 'state/skills'), { recursive: true })
  fs.writeFileSync(path.join(home, 'state/skills/.skill-lock.json'),
    JSON.stringify({ skills: { tdd: { source: 'backnotprop/pstack' } } }))
  // The CLI may have saved the new source before verification fails.
  fs.writeFileSync(path.join(home, 'npx'), `#!/bin/bash
echo '{"skills":{"tdd":{"source":"mattpocock/skills"},"other":{"source":"preserve"}}}' > "$XDG_STATE_HOME/skills/.skill-lock.json"
exit 9
`, { mode: 0o755 })
  const result = run('--replace', 'tdd')
  assert.notEqual(result.status, 0)
  assert.match(result.stdout, /backnotprop\/pstack/)
  const restored = JSON.parse(fs.readFileSync(path.join(home, 'state/skills/.skill-lock.json'), 'utf8'))
  assert.equal(restored.skills.tdd.source, 'backnotprop/pstack')
  assert.equal(restored.skills.other.source, 'preserve')
  assert.equal(fs.readlinkSync(link), '../../.agents/skills/tdd')
  assert.equal(fs.readFileSync(path.join(link, 'SKILL.md'), 'utf8'), 'old')
})
