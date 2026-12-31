import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
export const catalog = JSON.parse(fs.readFileSync(new URL('./catalog.json', import.meta.url)))
const owners = ['matt', 'ce', 'pstack']
const support = 'potato-support/'
const entries = group => [...group.skills, ...(group.manual ?? []), ...(group.internal ?? [])]

export function checkCatalog(data) {
  const seen = new Set()
  for (const owner of ['potato', ...owners]) {
    const group = data[owner]
    const names = entries(group)
    for (const name of names) {
      if (!/^[a-z0-9-]+$/.test(name) || seen.has(name)) throw Error('技能名无效或冲突 ' + name)
      seen.add(name)
    }
    for (const dep of group.internal ?? []) {
      if (!group.callers?.[dep]?.length) throw Error('缺少依赖来源 ' + dep)
    }
    for (const [dep, callers] of Object.entries(group.callers ?? {})) {
      for (const name of [dep, ...callers]) {
        if (!names.includes(name)) throw Error('缺少流程依赖 ' + name)
      }
    }
  }
  return seen
}

// Only read blobs from an exact commit. Never check out or run upstream code.
function readTree(dir, group, paths, put) {
  const git = (args, input) => execFileSync('git', args, { cwd: dir, input, maxBuffer: 64 << 20 })
  git(['init', '-q'])
  const url = 'https://github.com/' + group.repo + '.git'
  git(['fetch', '-q', '--no-tags', '--depth=1', url, group.commit])
  if (git(['rev-parse', 'FETCH_HEAD']).toString().trim() !== group.commit) throw Error('上游提交不符 ' + group.repo)
  const tree = group.commit + (group.root ? ':' + group.root : '')
  const lines = git(['ls-tree', '-rz', tree, '--', ...paths]).toString().split('\0').filter(Boolean)
  const files = lines.map(line => {
    const match = line.match(/^(100644|100755) blob ([0-9a-f]+)\t(.+)$/)
    if (!match) throw Error('拒绝链接或特殊文件 ' + line)
    return match
  })
  const blobs = git(['cat-file', '--batch'], files.map(f => f[2] + '\n').join(''))
  let pos = 0
  for (const [, mode, hash, name] of files) {
    const end = blobs.indexOf(10, pos)
    const [oid, kind, size] = blobs.subarray(pos, end).toString().split(' ')
    if (oid !== hash || kind !== 'blob') throw Error('无法读取 ' + name)
    pos = end + 1
    put(name, blobs.subarray(pos, pos + Number(size)), mode === '100755')
    pos += Number(size) + 1
  }
}

function copyLocal(dir, put, prefix = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === '__pycache__') continue
    const file = path.join(dir, entry.name)
    const key = prefix + entry.name
    if (entry.isDirectory()) copyLocal(file, put, key + '/')
    else if (entry.isFile()) put(key, fs.readFileSync(file), !!(fs.statSync(file).mode & 0o111))
    else throw Error('拒绝链接或特殊文件 ' + file)
  }
}

function adaptSkill(group, name, body) {
  const match = body.match(/^---\n([\s\S]*?)\n---\n/)
  if (!match || !match[1].split('\n').includes('name: ' + name)) throw Error('需核对技能名称 ' + name)
  let meta = match[1].replace(/^disable-model-invocation: .*\n?/m, '').trimEnd()
  const callers = group.callers?.[name]
  if (callers) {
    const hidden = group.internal.includes(name)
    const scope = hidden ? '' : '用户点名 /' + name + '，或 '
    const description = '仅当 ' + scope + callers.join('、') + ' 流程要求调用 ' + name + ' 时使用。'
    meta = meta.replace(/^description: .+$/m, 'description: ' + description)
    if (hidden) meta += '\nuser-invocable: false'
  } else {
    meta += '\ndisable-model-invocation: true'
  }
  const header = '---\n' + meta + '\n---\n'
  if (group !== catalog.pstack) return header + body.slice(match[0].length)
  // Keep the original layout for pstack's relative links, including its private tdd.
  const location = '.claude/potato-support/pstack/'
  return header + '\n这是 pstack 的项目入口。从项目根目录开始，先用 Read 读取 ' +
    location + 'docs/harness/claude-code.md，再完整读取 ' + location + 'skills/' + name +
    '/SKILL.md，按原文处理用户请求。以原文目录解析相对路径。只在该 pstack 目录中查找配套技能。' +
    '缺少文件时说明限制并停下，不替换成其他专家的同名技能。本包提供以下 pstack 命令。\n\n' +
    entries(group).map(n => '/' + n).join('、') + '\n'
}

function addPstack(dir, group, put) {
  const base = support + 'pstack/'
  const names = [...entries(group), ...group.references]
  const paths = ['LICENSE', 'README.md', 'docs/harness/claude-code.md', 'docs/guide',
    ...names.map(n => 'skills/' + n), ...group.agents.map(n => 'agents/' + n + '.md')]
  readTree(dir, group, paths, (file, bytes, executable) => {
    if (file.startsWith('agents/')) {
      const body = bytes.toString().replace(/^description: .+$/m,
        'description: 仅供 pstack 流程按原文明确要求委派。')
      put(file, body)
      return
    }
    if (file === 'docs/harness/claude-code.md') {
      bytes = bytes.toString().replaceAll('pstack:', '')
    }
    put(base + file, bytes, executable)
    const [, name, leaf] = file.split('/')
    if (leaf === 'SKILL.md' && entries(group).includes(name)) {
      put(file, adaptSkill(group, name, bytes.toString()))
    }
  })
}

function addExpert(dir, group, owner, put) {
  const names = entries(group)
  const folders = names.map(n => {
    if (owner === 'ce') return 'skills/' + n
    const category = group.productivity.includes(n) ? 'productivity' : 'engineering'
    return 'skills/' + category + '/' + n
  })
  readTree(dir, group, ['LICENSE', ...folders], (file, bytes, executable) => {
    if (file === 'LICENSE') return put(support + owner + '/LICENSE', bytes)
    const folder = folders.find(f => file.startsWith(f + '/'))
    if (!folder) throw Error('未列入清单 ' + file)
    const name = path.basename(folder)
    const leaf = file.slice(folder.length + 1)
    if (leaf === 'SKILL.md') bytes = adaptSkill(group, name, bytes.toString())
    put('skills/' + name + '/' + leaf, bytes, executable)
  })
}

export function build() {
  const expected = checkCatalog(catalog)
  const files = Object.create(null)
  function put(file, bytes, executable = false) {
    if (files[file]) throw Error('重复写入 ' + file)
    files[file] = [Buffer.from(bytes).toString('base64'), executable]
  }
  for (const name of catalog.potato.skills) {
    copyLocal(path.join(root, 'skills', name), put, 'skills/' + name + '/')
  }
  put(support + 'potato/LICENSE', fs.readFileSync(path.join(root, 'LICENSE')))
  put(support + 'potato/catalog.json', fs.readFileSync(new URL('./catalog.json', import.meta.url)))
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'potato-'))
  try {
    for (const owner of owners) {
      const dir = path.join(tmp, owner)
      fs.mkdirSync(dir)
      const group = catalog[owner]
      console.error('核对', group.repo, group.commit.slice(0, 12))
      if (owner === 'pstack') addPstack(dir, group, put)
      else addExpert(dir, group, owner, put)
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
  const required = [
    ...[...expected].map(name => 'skills/' + name + '/SKILL.md'),
    ...owners.map(owner => support + owner + '/LICENSE'),
    ...catalog.pstack.agents.map(name => 'agents/' + name + '.md'),
    ...catalog.pstack.references.map(name => support + 'pstack/skills/' + name + '/SKILL.md'),
    support + 'pstack/docs/harness/claude-code.md'
  ]
  for (const file of required) if (!files[file]) throw Error('缺少必要文件 ' + file)
  return files
}
