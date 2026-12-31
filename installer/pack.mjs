import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { gzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { build } from './source.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = path.join(root, 'installer/dist')
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'potato-bundle-'))
try {
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
  const files = build()
  fs.mkdirSync(dist, { recursive: true })
  fs.mkdirSync(path.join(stage, 'installer'))
  fs.mkdirSync(path.join(stage, 'licenses'))
  for (const file of ['LICENSE', 'installer/cli.mjs', 'installer/install.mjs', 'installer/catalog.json']) {
    fs.copyFileSync(path.join(root, file), path.join(stage, file))
  }
  for (const owner of ['matt', 'ce', 'pstack']) {
    const [encoded] = files['potato-support/' + owner + '/LICENSE']
    fs.writeFileSync(path.join(stage, 'licenses', owner + '.txt'), Buffer.from(encoded, 'base64'))
  }

  // The source checkout stays private. Only this self-contained archive can be published.
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json')))
  delete pkg.private
  delete pkg.scripts
  pkg.gitHead = revision
  pkg.files = ['installer', 'licenses']
  pkg.publishConfig = { access: 'public', registry: 'https://registry.npmjs.org/' }
  fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')
  // Relative documentation links on npm must resolve even before the branch is merged.
  const repo = pkg.homepage.split('#')[0]
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8')
    .replace(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g, '](' + repo + '/blob/' + revision + '/$1)')
  fs.writeFileSync(path.join(stage, 'README.md'), readme)
  fs.writeFileSync(path.join(stage, 'installer/files.json.gz'), gzipSync(JSON.stringify(files)))
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  const name = execFileSync(npm, ['pack', '--offline', '--ignore-scripts', '--silent', '--pack-destination', dist],
    { cwd: stage, encoding: 'utf8' }).trim()
  console.log('已生成', path.join(dist, name))
  console.log('在目标项目内离线试装')
  console.log('npx --offline --yes "file:' + path.join(dist, name) + '"')
} finally {
  fs.rmSync(stage, { recursive: true, force: true })
}
