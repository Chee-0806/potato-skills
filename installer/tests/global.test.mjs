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

test('any name collision stops the whole script before the first add', t => {
  const { home, env, run } = sandbox(t)
  const dest = path.join(env.CLAUDE_CONFIG_DIR, 'skills')
  fs.mkdirSync(path.join(dest, 'tdd'), { recursive: true })
  fs.symlinkSync('missing', path.join(dest, 'how'))
  fs.mkdirSync(path.join(home, '.agents/skills/why'), { recursive: true })
  fs.mkdirSync(path.join(home, 'state/skills'), { recursive: true })
  fs.writeFileSync(path.join(home, 'state/skills/.skill-lock.json'),
    JSON.stringify({ skills: { 'ce-plan': { source: 'other/skills' } } }))
  fs.writeFileSync(path.join(home, 'npx'), '#!/bin/bash\ntouch "$HOME/called"\n', { mode: 0o755 })
  const result = run()
  assert.notEqual(result.status, 0)
  for (const name of ['tdd', 'how', 'why', 'ce-plan']) assert.ok(result.stderr.includes(name))
  assert.equal(fs.existsSync(path.join(home, 'called')), false)
  assert.deepEqual(fs.readdirSync(dest).sort(), ['how', 'tdd'])
  assert.equal(fs.readlinkSync(path.join(dest, 'how')), 'missing')
})

test('four symlink installs use their official repositories and rerunning preserves local edits', t => {
  const { home, env, run } = sandbox(t)
  fs.writeFileSync(path.join(home, 'npx'), '#!/usr/bin/env node\n' + mockAdd.toString() + '\nmockAdd()\n', { mode: 0o755 })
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
    fs.symlinkSync(dir, CLAUDE_CONFIG_DIR + '/skills/' + name)
    lock.skills[name] = { source, skillPath: (prefix ? prefix + '/' : '') + 'skills/' + name + '/SKILL.md' }
  }
  fs.writeFileSync(file, JSON.stringify(lock))
}
