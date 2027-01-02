#!/usr/bin/env bash
set -euo pipefail

# Only these names are selected. Keep them in sync with installer/catalog.json.
groups=()
select_skills() { groups+=("$*"); }
select_skills Chee-0806/potato-skills \
  potato-router potato-interview potato-restate potato-reframe potato-sharpen potato-delusional \
  potato-blindspots potato-simplify potato-plain-first potato-no-patch potato-no-prose \
  potato-save-skill potato-verify potato-project-goals potato-design-principles \
  potato-discovery potato-empirical-research potato-writing potato-writing-interview potato-writing-outline \
  potato-writing-write potato-writing-review potato-writing-rewrite
select_skills mattpocock/skills \
  grill-me grill-with-docs to-spec to-tickets implement implement-spec improve-codebase-architecture \
  codebase-design domain-modeling diagnosing-bugs tdd code-review handoff ask-matt setup-matt-pocock-skills grilling
select_skills https://github.com/cursor/plugins/tree/main/harness/pstack/claude-code \
  how why blast-radius arena interrogate swarm poteto-mode setup-pstack poteto-help
select_skills EveryInc/compound-engineering-plugin ce-compound ce-plan ce-doc-review ce-bakeoff

install_skills() {
  local mode=install replace=''
  while [ "$#" -gt 0 ]; do
    case "$1" in
      --global|-g) ;;
      --dry-run) mode=preview ;;
      --replace)
        if [ -n "$replace" ] || [ -z "${2:-}" ]; then echo '--replace 只能指定一个技能名' >&2; return 2; fi
        replace=$2; shift ;;
      --help|-h) echo 'bash install.sh [--global] [--dry-run] [--replace 技能名]   默认只补缺项，指定替换时只处理该技能'; return ;;
      *) echo "未知参数 $1" >&2; return 2 ;;
    esac
    shift
  done
  node - "$mode" "$replace" "${groups[@]}" <<'JS'
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const home = require('node:os').homedir()
const [mode, replace, ...groups] = process.argv.slice(2)
const [major, minor] = process.versions.node.split('.').map(Number)
if (major < 22 || (major === 22 && minor < 20)) throw Error('skills CLI 需要 Node.js 22.20+')
const config = process.env.CLAUDE_CONFIG_DIR?.trim() || path.join(home, '.claude')
const agents = path.join(home, '.agents')
const state = process.env.XDG_STATE_HOME ? path.join(process.env.XDG_STATE_HOME, 'skills') : agents
const lockPath = path.join(state, '.skill-lock.json')
const stat = f => fs.lstatSync(f, { throwIfNoEntry: false })
function lockDocument() {
  if (!stat(lockPath)) return { skills: {} }
  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'))
  if (!lock.skills || typeof lock.skills !== 'object' || Array.isArray(lock.skills)) throw Error('无法确认现有技能来源')
  return lock
}
const readLock = () => lockDocument().skills

// Only undo this skill's source change, keeping other updates made by the CLI.
function restoreSource(name, entry) {
  const lock = lockDocument()
  if (JSON.stringify(lock.skills[name]) === JSON.stringify(entry)) return
  if (entry) lock.skills[name] = entry
  else delete lock.skills[name]
  const temp = fs.mkdtempSync(path.join(state, '.potato-restore-'))
  try {
    const file = path.join(temp, 'lock')
    fs.writeFileSync(file, JSON.stringify(lock, null, 2) + '\n', { mode: stat(lockPath)?.mode ?? 0o600 })
    fs.renameSync(file, lockPath)
  } finally {
    fs.rmSync(temp, { recursive: true, force: true })
  }
}
const magpie = path.join(home, '.config/magpie/library/skills')
const pointsTo = (file, target) => stat(file)?.isSymbolicLink() &&
  path.resolve(path.dirname(file), fs.readlinkSync(file)) === target
const hasSkill = dir => stat(dir)?.isDirectory() && stat(path.join(dir, 'SKILL.md'))?.isFile()

function inspect(repo, name, lock) {
  const [source, subdir] = repo.replace('https://github.com/', '').split('/tree/main/')
  const dir = path.join(agents, 'skills', name)
  const link = path.join(config, 'skills', name)
  const entry = lock[name]
  const target = path.join(magpie, name)
  if (pointsTo(dir, target) || pointsTo(link, target)) {
    return { kind: 'magpie', reason: fs.existsSync(path.join(target, 'SKILL.md')) ? '' : '链接失效' }
  }
  if (stat(path.join(config, 'commands', name + '.md'))) return { kind: 'protected', reason: '存在同名命令' }
  if (!entry && !stat(dir) && !stat(link)) return { kind: 'missing' }
  if ((stat(dir) && !hasSkill(dir)) || (stat(link) && !pointsTo(link, dir) && !hasSkill(link))) {
    return { kind: 'protected', reason: '非标准目录或外部链接' }
  }
  const sameSource = entry?.source === source && (!entry.ref || entry.ref === 'main') &&
    (!subdir || entry.skillPath === subdir + '/skills/' + name + '/SKILL.md')
  if (sameSource && hasSkill(dir) && pointsTo(link, dir)) return { kind: 'installed' }
  const reason = !entry ? '无来源记录' : !sameSource ? '来源或版本不同，当前为 ' + entry.source : '副本或链接不一致'
  return { kind: 'conflict', reason, dir, link }
}

function add(repo, names) {
  execFileSync('npx', ['--yes', 'skills@1.13.1', 'add', repo, '--global', '--agent', 'claude-code',
    '--symlink', '--skill', ...names, '--yes', '--no-config', '--quiet'], { stdio: ['ignore', 'inherit', 'inherit'] })
  const lock = readLock()
  const missing = names.filter(name => inspect(repo, name, lock).kind !== 'installed')
  if (missing.length) throw Error('以下技能未安装完整 ' + missing.join('、'))
}

// Keep old files available during download. Never follow a link when saving a backup.
function replaceOne(repo, name, item, entry) {
  const root = path.join(agents, 'potato-backups')
  if (stat(root) && !stat(root).isDirectory()) throw Error('备份目录不可用')
  fs.mkdirSync(root, { recursive: true, mode: 0o700 })
  const backup = fs.mkdtempSync(path.join(root, name + '-'))
  console.log('备份位置', backup)
  if (entry) fs.writeFileSync(path.join(backup, 'source.json'), JSON.stringify(entry, null, 2))
  const files = [[item.dir, path.join(backup, 'agents')], [item.link, path.join(backup, 'claude')]]
  for (const [file, saved] of files) {
    if (stat(file)) fs.cpSync(file, saved, { recursive: true, verbatimSymlinks: true })
  }
  try {
    add(repo, [name])
  } catch (error) {
    for (const [file, saved] of files) {
      if (stat(file)) fs.renameSync(file, saved + '-incomplete')
      if (stat(saved)) fs.renameSync(saved, file)
    }
    restoreSource(name, entry)
    console.error('已还原原有目录和来源记录，请用 npx skills list -g 核对。')
    throw error
  }
}

function main() {
  for (const dir of [config, agents, path.join(config, 'skills'), path.join(agents, 'skills')]) {
    if (stat(dir) && !stat(dir).isDirectory()) throw Error('技能根目录不可用 ' + dir)
  }
  const lock = readLock()
  const plan = new Map()
  const installed = [], managed = [], conflicts = []
  for (const group of groups) {
    const [repo, ...names] = group.split(' ')
    for (const name of names) {
      if (replace && replace !== name) continue
      const item = inspect(repo, name, lock)
      if (replace) {
        if (item.kind === 'installed') return console.log('来源一致。更新用 npx skills update -g ' + name)
        if (item.kind !== 'conflict') throw Error('不替换 ' + name + '，' + (item.kind === 'magpie' ? '由 Magpie 管理' : item.reason || '尚未安装'))
        console.log('仅备份并替换', name, item.reason, '→', repo)
        if (mode === 'preview') return console.log('仅预览，未写入。')
        replaceOne(repo, name, item, lock[name])
        return console.log('已核对新来源和全局链接', name)
      }
      if (item.kind === 'installed') installed.push(name)
      else if (item.kind === 'magpie') managed.push(name + (item.reason ? '（' + item.reason + '）' : ''))
      else if (item.kind === 'missing') {
        if (!plan.has(repo)) plan.set(repo, [])
        plan.get(repo).push(name)
      } else {
        const choice = item.kind === 'protected' ? '请手动核对' : '如需改用 ' + repo + '，运行 bash install.sh --replace ' + name
        conflicts.push(name + '（' + item.reason + '）。' + choice)
      }
    }
  }
  if (replace) throw Error('精选清单中没有 ' + replace)
  console.log('同源跳过', installed.length, '项。保留 Magpie', managed.length, '项。待选择', conflicts.length, '项。')
  if (managed.length) console.log('Magpie 保留', managed.join('、'))
  for (const line of conflicts) console.log('保留', line)
  for (const [repo, names] of plan) {
    console.log('目标 ' + repo + '，选中 ' + names.join(' '))
    if (mode !== 'preview') add(repo, names)
  }
  if (mode === 'preview') return console.log('仅预览，未写入。')
  const count = [...plan.values()].reduce((n, names) => n + names.length, 0)
  console.log('本次新增并核对', count, '项。未替换已有技能。')
  if (count) console.log('更新用 npx skills update -g。pstack 不含目录外的适配文档和 Agent。')
}
try { main() } catch (error) { console.error(error.message); process.exitCode = 1 }
JS
}

install_skills "$@"
