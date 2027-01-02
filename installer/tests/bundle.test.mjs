import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { catalog, checkCatalog } from '../source.mjs'

const pkg = JSON.parse(fs.readFileSync(new URL('../../package.json', import.meta.url)))
const archive = fileURLToPath(new URL('../dist/' + pkg.name + '-' + pkg.version + '.tgz', import.meta.url))

test('offline package exposes exactly the selected commands and preserves callable dependencies', t => {
  if (!fs.existsSync(archive)) return t.skip('run npm run bundle first')
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'potato-packed-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const home = path.join(dir, 'home')
  const cwd = path.join(dir, 'project')
  fs.mkdirSync(home)
  fs.mkdirSync(cwd)
  const env = { ...process.env, HOME: home, CLAUDE_CONFIG_DIR: path.join(home, '.claude'),
    npm_config_cache: path.join(dir, 'npm'), npm_config_update_notifier: 'false' }
  const run = (...args) => execFileSync('npx', ['--offline', '--yes', 'file:' + archive, ...args],
    { cwd, env, encoding: 'utf8' })
  const root = path.join(cwd, '.claude')
  assert.equal(run('--version').trim(), pkg.version)
  const preview = run('--dry-run')
  assert.match(preview, /共 49 个用户入口/)
  assert.match(preview, /potato-discovery/)
  assert.equal(fs.existsSync(root), false)
  run()
  assert.match(run(), /无需改动/)
  assert.equal(fs.existsSync(env.CLAUDE_CONFIG_DIR), false)
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, 'potato-support/potato/catalog.json'))), catalog)
  const names = new Set(fs.readdirSync(path.join(root, 'skills')))
  assert.deepEqual(names, checkCatalog(catalog))
  for (const group of [catalog.matt, catalog.pstack, catalog.ce]) {
    for (const name of [...group.skills, ...(group.manual ?? []), ...(group.internal ?? [])]) {
      const source = fs.readFileSync(path.join(root, 'skills', name, 'SKILL.md'), 'utf8')
      const meta = source.split('---\n')[1]
      assert.ok(meta.split('\n').includes('name: ' + name))
      assert.equal(meta.includes('user-invocable: false'), !!group.internal?.includes(name))
      assert.equal(meta.includes('disable-model-invocation: true'), !group.callers?.[name])
      if (group === catalog.pstack) assert.ok(source.includes('pstack/skills/' + name + '/SKILL.md'))
    }
  }
  assert.deepEqual(new Set(fs.readdirSync(path.join(root, 'potato-support/pstack/skills'))),
    new Set([...catalog.pstack.skills, ...catalog.pstack.manual, ...catalog.pstack.references]))
  assert.deepEqual(new Set(fs.readdirSync(path.join(root, 'agents'))),
    new Set(catalog.pstack.agents.map(n => n + '.md')))
  assert.match(fs.readFileSync(path.join(root, 'skills/ce-plan/scripts/packs-resolve.py'), 'utf8'), /python/)
  for (const name of catalog.potato.skills) {
    assert.deepEqual(fs.readFileSync(path.join(root, 'skills', name, 'SKILL.md')),
      fs.readFileSync(new URL('../../skills/' + name + '/SKILL.md', import.meta.url)))
  }
})

test('README lists every external user command once and no internal skills', () => {
  const doc = fs.readFileSync(new URL('../../README.md', import.meta.url), 'utf8')
  assert.match(doc, /\n```bash\nnpx potato-skills\n```/)
  const section = doc.split('\n## 精选清单\n')[1].split('\n## ')[0]
  const table = section.split('\n').filter(line => line.startsWith('|')).join('\n')
  const names = [...table.matchAll(/`\/([a-z0-9-]+)`/g)].map(m => m[1])
  const expected = [catalog.matt, catalog.ce, catalog.pstack].flatMap(g => g.skills.concat(g.manual ?? []))
  assert.deepEqual(names.sort(), expected.sort())
  assert.ok(section.includes((names.length + catalog.potato.skills.length) + ' 个用户入口'))
})

test('npm archive includes the README, licenses and installer without source checkout or lifecycle scripts', t => {
  if (!fs.existsSync(archive)) return t.skip('run npm run bundle first')
  const files = execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' }).trim().split('\n')
  const expected = [
    'LICENSE', 'README.md', 'package.json', 'installer/catalog.json', 'installer/cli.mjs',
    'installer/install.mjs', 'installer/files.json.gz', 'licenses/ce.txt', 'licenses/matt.txt', 'licenses/pstack.txt'
  ]
  assert.deepEqual(files.sort(), expected.map(f => 'package/' + f).sort())
  const read = name => execFileSync('tar', ['-xOzf', archive, 'package/' + name], { encoding: 'utf8' })
  const published = JSON.parse(read('package.json'))
  assert.equal(published.name, 'potato-skills')
  assert.equal(published.version, pkg.version)
  assert.ok(!published.private && !published.scripts && !published.dependencies)
  assert.equal(published.bin['potato-skills'], 'installer/cli.mjs')
  assert.match(published.gitHead, /^[0-9a-f]{40}$/)
  const readme = read('README.md')
  assert.ok(readme.includes('npx potato-skills'))
  assert.ok(readme.includes('/blob/' + published.gitHead + '/installer/README.md'))
  assert.doesNotMatch(readme, /\]\((?!https?:|#|mailto:)/)
})
