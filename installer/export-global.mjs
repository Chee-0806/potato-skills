// The static curated branch is the global skills CLI's upstream. It contains no npm release assets.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { build, catalog, checkCatalog } from './source.mjs'

const [destination] = process.argv.slice(2)
if (!destination) throw Error('用法：node installer/export-global.mjs <新目录>')
const root = fileURLToPath(new URL('../', import.meta.url))
const version = JSON.parse(fs.readFileSync(path.join(root, '.claude-plugin/marketplace.json'))).plugins[0].version
const commit = execFileSync('git', ['log', '-1', '--format=%H', '--', 'skills', 'installer/catalog.json',
  'installer/source.mjs', 'installer/export-global.mjs', 'LICENSE', '.claude-plugin/marketplace.json'],
  { cwd: root, encoding: 'utf8' }).trim()
const files = build()
const names = checkCatalog(catalog)
const owners = new Map()
for (const key of ['potato', 'matt', 'ce', 'pstack']) {
  const group = catalog[key]
  for (const name of group.skills.concat(group.manual ?? [], group.internal ?? [])) owners.set(name, key)
}
fs.mkdirSync(destination)
function write(file, data, executable = false) {
  if (file.split('/').some(part => !part || part === '.' || part === '..' || /[\\:]/.test(part))) throw Error(file)
  const target = path.join(destination, file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, data, { flag: 'wx', mode: executable ? 0o755 : 0o644 })
}

const support = 'skills/poteto-mode/references/pstack/'
const skillDir = '${CLAUDE_SKILL_DIR}'
for (const [file, [encoded, executable]] of Object.entries(files)) {
  let bytes = Buffer.from(encoded, 'base64')
  if (file.startsWith('potato-support/pstack/')) {
    write(support + file.slice('potato-support/pstack/'.length), bytes, executable)
  } else if (file.startsWith('agents/')) {
    write(support + file, bytes)
  } else if (file === 'potato-support/potato/catalog.json') {
    write('skills/potato-router/references/curated.json', JSON.stringify({
      ...catalog, target: 'claude-code-global'
    }, null, 2) + '\n')
  } else if (file.startsWith('skills/')) {
    const [, name, leaf] = file.split('/')
    if (!names.has(name)) throw Error('未选中 ' + name)
    if (leaf === 'SKILL.md' && name === 'potato-router') {
      bytes = bytes.toString().replace('先查项目根下的', '先查本技能目录下的')
        .replace('.claude/potato-support/potato/catalog.json', skillDir + '/references/curated.json')
        .replace('.claude/skills/<名称>/SKILL.md', skillDir + '/../<名称>/SKILL.md')
        .replace('项目已安装，可手动输入', '全局已安装，可手动输入')
        .replace('只有调用记录能证明本次实际加载。', '若项目也有同名入口，分开说明两个安装位置。只有调用记录能证明本次实际加载。')
    } else if (leaf === 'SKILL.md' && owners.get(name) === 'pstack') {
      bytes = bytes.toString().replace('这是 pstack 的项目入口。从项目根目录开始，', '这是 pstack 的全局入口。跨项目使用时，始终按本技能的安装路径查找配套文件。')
        .replaceAll('.claude/potato-support/pstack/', skillDir + '/../poteto-mode/references/pstack/')
    }
    write(file, bytes, executable)
  } else if (file.endsWith('/LICENSE')) {
    write('licenses/' + file.split('/')[1] + '.txt', bytes)
  } else throw Error('未处理的文件 ' + file)
}
for (const name of names) {
  if (!fs.existsSync(path.join(destination, 'skills', name, 'SKILL.md'))) throw Error('缺少 ' + name)
  const owner = owners.get(name)
  write('skills/' + name + '/LICENSE', Buffer.from(files['potato-support/' + owner + '/LICENSE'][0], 'base64'))
}
write('skills/potato-router/references/distribution.json', JSON.stringify({
  version, source: 'https://github.com/Chee-0806/potato-skills', commit, ref: 'curated'
}, null, 2) + '\n')
write('README.md', '# Potato Skills 全局精选版\n\n此分支由安装清单生成，供 skills CLI 安装与更新。请在 [main](https://github.com/Chee-0806/potato-skills) 查看安装说明和提交修改。\n')
