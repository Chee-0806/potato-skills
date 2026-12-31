import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

// Byte-for-byte allowlist from the v1.10.0 tag and published skills-only zip.
const router = 'skills/potato-router'
const backup = 'potato-support/backup-v1.10.0'
const previous = new Map([
  ['skills/potato-router/SKILL.md', { digest: '03a6afc28bc25683567cb044ca3edf98255918c26ef94fe97b21b99be89334e8' }],
  ['skills/potato-router/references/compound-engineering.md', { digest: '50f81ab69e397556ed49241ae4b0e8d2c7a6b240ca01a7099215089fb9cb8e5b' }],
  ['skills/potato-router/references/matt-course-video-manager.md', { digest: '8fde524465c284ee1658647bff5a30f6f3ea71f06f522946c3aa41d8eab3f6ff' }],
  ['skills/potato-router/references/matt-guide.md', { digest: '7036c7271679ba0a90a6ba9024ac803e9821881946574d377f32b8767b3e93f8' }],
  ['skills/potato-router/references/matt-workflow.md', { digest: '66d0a7a60f496ca9fa2c1dfe92637d691483c8c21e503c5919ffd50c09c3dcac' }]
])

const stat = file => fs.lstatSync(file, { throwIfNoEntry: false })

function directory(dir) {
  const info = stat(dir)
  if (info && !info.isDirectory()) throw Error('目录被占用或指向链接 ' + dir)
  return !!info
}

function collect(files) {
  const units = new Map()
  for (const [file, [encoded, executable]] of Object.entries(files)) {
    const parts = file.split('/')
    const [kind, name] = parts
    if (!['skills', 'agents', 'potato-support'].includes(kind) ||
        parts.some(s => !s || s === '.' || s === '..' || /[\\:\0]/.test(s)) ||
        (kind === 'agents' ? parts.length !== 2 : parts.length < 3)) {
      throw Error('无效安装路径 ' + file)
    }
    const key = kind + '/' + name
    if (!units.has(key)) units.set(key, new Map())
    units.get(key).set(file, { data: Buffer.from(encoded, 'base64'), executable })
  }
  return units
}

// Refuse to merge into a different copy, including an older copy with extra files.
function identical(root, unit, expected) {
  let count = 0
  function visit(relative) {
    const file = path.join(root, relative)
    const info = stat(file)
    if (info.isDirectory()) return fs.readdirSync(file).every(child => visit(relative + '/' + child))
    const entry = expected.get(relative)
    count++
    if (!entry || !info.isFile() || (entry.executable && !(info.mode & 0o111))) return false
    const bytes = fs.readFileSync(file)
    if (entry.digest) return createHash('sha256').update(bytes).digest('hex') === entry.digest
    return entry.data.equals(bytes)
  }
  return visit(unit) && count === expected.size
}

function checkAliases(root, units) {
  for (const folder of ['commands', 'skills', 'agents']) {
    const dir = path.join(root, folder)
    if (!directory(dir)) continue
    for (const child of fs.readdirSync(dir, { withFileTypes: true })) {
      const key = folder + '/' + child.name
      if (units.has(key)) continue
      if (folder === 'commands' && units.has('skills/' + child.name.replace(/\.md$/, ''))) {
        throw Error('命令已存在 ' + key)
      }
      const isSkill = folder === 'skills'
      if (isSkill ? !child.isDirectory() : !child.isFile() || !child.name.endsWith('.md')) continue
      const file = path.join(dir, child.name, ...(isSkill ? ['SKILL.md'] : []))
      if (!stat(file)?.isFile()) continue
      const header = fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)
      const name = header?.[1].match(/^name:\s*["']?([\w-]+)["']?\s*$/m)?.[1]
      if (name && units.has(folder === 'agents' ? 'agents/' + name + '.md' : 'skills/' + name)) {
        throw Error('已有同名入口 ' + name + ' 位于 ' + key)
      }
    }
  }
}

export function install(files, project, dryRun, upgrade = false) {
  if (fs.realpathSync(project) === fs.realpathSync(os.homedir())) throw Error('请先进入目标项目，不能在用户主目录中安装')
  const root = path.join(project, '.claude')
  const units = collect(files)
  const add = []
  let savedRouter
  if (directory(root)) {
    for (const kind of ['skills', 'agents', 'potato-support']) directory(path.join(root, kind))
    checkAliases(root, units)
  }
  for (const [key, contents] of units) {
    if (stat(path.join(root, key))) {
      if (identical(root, key, contents)) continue
      if (key !== router || !identical(root, key, previous)) {
        throw Error('已有不同内容或链接，保留原件 .claude/' + key)
      }
      if (!upgrade) throw Error('发现未修改的 v1.10.0 Router。如需备份并升级，请在原命令末尾加 --upgrade。')
      if (stat(path.join(root, backup))) throw Error('备份目录已存在 .claude/' + backup)
      savedRouter = path.join(root, backup, 'potato-router')
    }
    add.push(key)
  }

  if (!dryRun && add.length) {
    const undo = []
    function ensure(dir) {
      if (directory(dir)) return
      ensure(path.dirname(dir))
      fs.mkdirSync(dir)
      undo.push(() => fs.rmdirSync(dir))
    }
    try {
      if (savedRouter) {
        const original = path.join(root, router)
        ensure(path.join(root, 'potato-support'))
        fs.mkdirSync(path.dirname(savedRouter))
        undo.push(() => fs.rmdirSync(path.dirname(savedRouter)))
        fs.renameSync(original, savedRouter)
        undo.push(() => fs.renameSync(savedRouter, original))
      }
      for (const key of add) {
        for (const [relative, { data, executable }] of units.get(key)) {
          const file = path.join(root, relative)
          ensure(path.dirname(file))
          const fd = fs.openSync(file, 'wx', executable ? 0o755 : 0o644)
          undo.push(() => fs.unlinkSync(file))
          try { fs.writeFileSync(fd, data) } finally { fs.closeSync(fd) }
        }
      }
    } catch (error) {
      for (const revert of undo.reverse()) {
        try { revert() }
        catch (rollbackError) { console.error('回滚时遇到问题', rollbackError.message) }
      }
      throw error
    }
  }
  return { root, add, savedRouter, unchanged: units.size - add.length }
}
