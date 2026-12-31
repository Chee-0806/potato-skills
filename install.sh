#!/usr/bin/env bash
# Install the reviewed distribution globally for Claude Code, managed by the skills CLI.
set -euo pipefail

install_potato_skills() {
  local mode=install
  for arg in "$@"; do
    case "$arg" in
      --global|-g) ;;
      --dry-run) mode=preview ;;
      --help|-h) echo "bash install.sh [--global] [--dry-run]   默认全局安装 Claude Code 精选技能"; return ;;
      *) echo "不支持的参数 $arg，请用 --help 查看用法。" >&2; return 2 ;;
    esac
  done
  if ! command -v node >/dev/null || ! command -v npx >/dev/null || ! command -v git >/dev/null; then
    echo '需要 Node.js 22.20+、npx 和 Git。' >&2
    return 1
  fi

  # This list is checked against installer/catalog.json in CI.
  local names=(
    potato-router potato-interview potato-restate potato-reframe potato-sharpen potato-delusional
    potato-blindspots potato-simplify potato-plain-first potato-no-patch potato-no-prose
    potato-save-skill potato-verify potato-project-goals potato-design-principles
    potato-empirical-research potato-writing potato-writing-interview potato-writing-outline
    potato-writing-write potato-writing-review potato-writing-rewrite
    grill-me grill-with-docs to-spec to-tickets implement implement-spec
    improve-codebase-architecture codebase-design domain-modeling diagnosing-bugs tdd code-review
    handoff ask-matt setup-matt-pocock-skills grilling
    how why blast-radius arena interrogate swarm poteto-mode setup-pstack poteto-help
    ce-compound ce-plan ce-doc-review ce-bakeoff
  )
  local source=https://github.com/Chee-0806/potato-skills/tree/curated/skills
  local missing
  missing=$(node - "$mode" "${names[@]}" <<'JS'
const [major, minor] = process.versions.node.split('.').map(Number)
if (major < 22 || (major === 22 && minor < 20)) {
  console.error('skills CLI 需要 Node.js 22.20 或更高版本。')
  process.exit(1)
}
const fs = require('node:fs')
const path = require('node:path')
const home = require('node:os').homedir()
const [mode, ...names] = process.argv.slice(2)
const config = process.env.CLAUDE_CONFIG_DIR?.trim() || path.join(home, '.claude')
const lockDir = process.env.XDG_STATE_HOME ? path.join(process.env.XDG_STATE_HOME, 'skills') : path.join(home, '.agents')
const lockFile = path.join(lockDir, '.skill-lock.json')
const stat = f => fs.lstatSync(f, { throwIfNoEntry: false })
const lock = stat(lockFile) ? JSON.parse(fs.readFileSync(lockFile, 'utf8')).skills : {}
const conflicts = []
const pending = []
for (const dir of [config, path.join(config, 'skills'), path.join(config, 'agents')]) {
  if (stat(dir) && !stat(dir).isDirectory()) conflicts.push(dir)
}
for (const name of names) {
  const target = path.join(config, 'skills', name)
  const entry = lock[name]
  const managed = entry?.source === 'Chee-0806/potato-skills' && entry.ref === 'curated' &&
      entry.skillPath === 'skills/' + name + '/SKILL.md' &&
      stat(target)?.isDirectory() && stat(path.join(target, 'SKILL.md'))?.isFile()
  if (!managed) {
    if (entry || stat(target) || stat(path.join(home, '.agents/skills', name))) conflicts.push(name)
    else pending.push(name)
  }
  if (stat(path.join(config, 'commands', name + '.md'))) conflicts.push('commands/' + name + '.md')
}
for (const agent of ['poteto-agent.md', 'comment-sicko.md']) {
  const file = path.join(config, 'agents', agent)
  const expected = '../skills/poteto-mode/references/pstack/agents/' + agent
  if (stat(file) && !(stat(file).isSymbolicLink() && fs.readlinkSync(file) === expected)) conflicts.push(file)
}
console.error('Claude Code 全局目录', config)
console.error('48 个公开入口、3 个内部依赖、2 个配套 Agent。待安装', pending.length, '个技能目录。')
if (conflicts.length) {
  console.error('已有同名文件或其他来源的安装记录，未改动。', conflicts.join('、'))
  process.exit(1)
}
if (mode === 'preview') console.error(names.join('、'))
console.log(pending.join(' '))
JS
  )
  if [ "$mode" = preview ]; then echo '仅预览，未写入。'; return; fi

  if [ -n "$missing" ]; then
    local selected
    read -r -a selected <<< "$missing"
    echo "正在从 Chee-0806/potato-skills 的 curated 分支安装，更新记录由 skills CLI 管理。"
    npx --yes skills@1.13.1 add "$source" --global --agent claude-code \
      --copy --yes --quiet --skill "${selected[@]}" </dev/null
  fi

  # Skills CLI manages the payload. Claude Code discovers agents via these two stable links.
  node - "${names[@]}" <<'JS'
const fs = require('node:fs')
const path = require('node:path')
const home = require('node:os').homedir()
const config = process.env.CLAUDE_CONFIG_DIR?.trim() || path.join(home, '.claude')
const lockDir = process.env.XDG_STATE_HOME ? path.join(process.env.XDG_STATE_HOME, 'skills') : path.join(home, '.agents')
const lock = JSON.parse(fs.readFileSync(path.join(lockDir, '.skill-lock.json'), 'utf8')).skills
for (const name of process.argv.slice(2)) {
  const entry = lock[name]
  if (entry?.source !== 'Chee-0806/potato-skills' || entry.ref !== 'curated' ||
      entry.skillPath !== 'skills/' + name + '/SKILL.md' ||
      !fs.existsSync(path.join(config, 'skills', name, 'SKILL.md'))) {
    throw Error('未能确认全局技能来源 ' + name)
  }
}
const agents = path.join(config, 'agents')
fs.mkdirSync(agents, { recursive: true })
for (const name of ['poteto-agent.md', 'comment-sicko.md']) {
  const file = path.join(agents, name)
  const target = '../skills/poteto-mode/references/pstack/agents/' + name
  fs.accessSync(path.resolve(agents, target))
  if (!fs.lstatSync(file, { throwIfNoEntry: false })) fs.symlinkSync(target, file)
  if (fs.readlinkSync(file) !== target) throw Error('请核对已有 Agent ' + file)
}
JS
  echo '全局精选技能已就绪。新开 Claude Code 会话，输入 /potato-router 和你的需求。'
  echo '以后可用 npx skills update -g --source Chee-0806/potato-skills 更新。'
}

install_potato_skills "$@"
