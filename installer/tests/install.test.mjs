import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { install } from '../install.mjs'
import { catalog, checkCatalog } from '../source.mjs'

function project(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'potato-test-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return dir
}
const data = s => [Buffer.from(s).toString('base64'), false]
const files = {
  'skills/potato-router/SKILL.md': data('router'),
  'skills/tdd/SKILL.md': data('Matt'),
  'potato-support/pstack/skills/tdd/SKILL.md': data('private'),
  'agents/poteto-agent.md': data('agent')
}

test('only one public tdd, no duplicate workflows, and explicit dependencies', () => {
  const names = checkCatalog(catalog)
  assert.equal(names.size, 51)
  assert.deepEqual(new Set(catalog.potato.skills), new Set(fs.readdirSync(new URL('../../skills/', import.meta.url)).filter(s => s.startsWith('potato-'))))
  assert.ok(catalog.matt.skills.includes('tdd') && catalog.pstack.references.includes('tdd'))
  for (const name of ['teach', 'reframe', 'sharpen', 'no-prose', 'in-your-own-words', 'ce-work', 'ce-noslop', 'ce-explain']) {
    assert.equal(names.has(name), false, name)
  }
  for (const name of ['tdd', 'code-review']) {
    assert.deepEqual(catalog.matt.callers[name], ['implement', 'implement-spec'])
  }
  assert.deepEqual(catalog.ce.skills, ['ce-compound', 'ce-plan'])
  assert.deepEqual(catalog.matt.internal.concat(catalog.ce.internal), ['grilling', 'ce-doc-review', 'ce-bakeoff'])
})
test('bad catalog fails before preparing the install', () => {
  const conflict = structuredClone(catalog)
  conflict.pstack.skills.push('tdd')
  assert.throws(() => checkCatalog(conflict), /冲突 tdd/)
  const missing = structuredClone(catalog)
  missing.matt.internal = []
  assert.throws(() => checkCatalog(missing), /缺少流程依赖 grilling/)
})
test('preview writes nothing, second run preserves all files', t => {
  const dir = project(t)
  assert.equal(install(files, dir, true).add.length, 4)
  assert.deepEqual(fs.readdirSync(dir), [])
  install(files, dir, false)
  const check = () => fs.statSync(path.join(dir, '.claude/skills/tdd/SKILL.md')).mtimeMs
  const before = check()
  assert.deepEqual(install(files, dir, false).add, [])
  assert.equal(check(), before)
})
for (const [key, original] of [
  ['skills/tdd/SKILL.md', 'local changes'],
  ['skills/another/SKILL.md', '---\nname: "tdd"\n---\n'],
  ['commands/tdd.md', 'my command'],
  ['agents/poteto-agent.md', 'my agent'],
  ['potato-support/pstack/extra', 'private files']
]) {
  test('keep existing ' + key + ' and avoid partial writes', t => {
    const dir = project(t)
    const target = path.join(dir, '.claude', key)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, original)
    assert.throws(() => install(files, dir, false), /已有|已存在/)
    assert.equal(fs.readFileSync(target, 'utf8'), original)
    assert.equal(fs.existsSync(path.join(dir, '.claude/skills/potato-router')), false)
  })
}
test('reject symlinked skill destinations and escaping paths', t => {
  const dir = project(t)
  const outside = project(t)
  fs.mkdirSync(path.join(dir, '.claude/skills'), { recursive: true })
  fs.symlinkSync(outside, path.join(dir, '.claude/skills/tdd'), 'dir')
  assert.throws(() => install(files, dir, false), /链接/)
  assert.deepEqual(fs.readdirSync(outside), [])
  assert.throws(() => install({ 'skills/../../other': data('bad') }, dir, false), /路径/)
})
test('on a write failure remove only files created in this run', t => {
  const dir = project(t)
  fs.mkdirSync(path.join(dir, '.claude'))
  fs.writeFileSync(path.join(dir, '.claude/local'), 'keep')
  assert.throws(() => install({ ...files, ['skills/tdd/' + 'a'.repeat(300)]: data('fail') }, dir, false))
  assert.deepEqual(fs.readdirSync(path.join(dir, '.claude')), ['local'])
})

function oldRouter(t, dir) {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  let names
  try { names = git('ls-tree', '-r', '--name-only', 'v1.10.0', 'skills/potato-router') }
  catch { t.skip('requires the v1.10.0 tag'); return }
  for (const name of names.trim().split('\n')) {
    const file = path.join(dir, '.claude', name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, git('show', 'v1.10.0:' + name))
  }
  return path.join(dir, '.claude/skills/potato-router/SKILL.md')
}
test('only an explicit upgrade may move the original v1.10.0 Router', t => {
  const dir = project(t)
  const file = oldRouter(t, dir)
  if (!file) return
  const before = fs.readFileSync(file)
  assert.throws(() => install(files, dir, false), /--upgrade/)
  const { savedRouter } = install(files, dir, true, true)
  assert.equal(fs.existsSync(savedRouter), false)
  assert.deepEqual(fs.readFileSync(file), before)
  install(files, dir, false, true)
  assert.deepEqual(fs.readFileSync(path.join(savedRouter, 'SKILL.md')), before)
  assert.equal(fs.readFileSync(file, 'utf8'), 'router')
  assert.deepEqual(install(files, dir, false, true).add, [])
})
test('even explicit upgrade preserves a changed Router and rejects later conflicts before moving it', t => {
  const dir = project(t)
  const file = oldRouter(t, dir)
  if (!file) return
  const before = fs.readFileSync(file, 'utf8')
  fs.mkdirSync(path.join(dir, '.claude/skills/tdd'))
  assert.throws(() => install(files, dir, false, true), /skills\/tdd/)
  assert.equal(fs.readFileSync(file, 'utf8'), before)
  fs.appendFileSync(file, 'x')
  assert.throws(() => install(files, dir, false, true), /skills\/potato-router/)
  assert.equal(fs.readFileSync(file, 'utf8'), before + 'x')
  assert.equal(fs.existsSync(path.join(dir, '.claude/potato-support')), false)
})
test('failed upgrade restores the exact original Router', t => {
  const dir = project(t)
  const file = oldRouter(t, dir)
  if (!file) return
  const before = fs.readFileSync(file)
  assert.throws(() => install({ ...files, ['skills/tdd/' + 'a'.repeat(300)]: data('fail') }, dir, false, true))
  assert.deepEqual(fs.readFileSync(file), before)
  assert.equal(fs.existsSync(path.join(dir, '.claude/potato-support')), false)
})
