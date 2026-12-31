#!/usr/bin/env bash
set -euo pipefail

# Only these names are selected. Keep them in sync with installer/catalog.json.
groups=()
select_skills() { groups+=("$*"); }
select_skills Chee-0806/potato-skills \
  potato-router potato-interview potato-restate potato-reframe potato-sharpen potato-delusional \
  potato-blindspots potato-simplify potato-plain-first potato-no-patch potato-no-prose \
  potato-save-skill potato-verify potato-project-goals potato-design-principles \
  potato-empirical-research potato-writing potato-writing-interview potato-writing-outline \
  potato-writing-write potato-writing-review potato-writing-rewrite
select_skills mattpocock/skills \
  grill-me grill-with-docs to-spec to-tickets implement implement-spec improve-codebase-architecture \
  codebase-design domain-modeling diagnosing-bugs tdd code-review handoff ask-matt setup-matt-pocock-skills grilling
select_skills https://github.com/cursor/plugins/tree/main/harness/pstack/claude-code \
  how why blast-radius arena interrogate swarm poteto-mode setup-pstack poteto-help
select_skills EveryInc/compound-engineering-plugin ce-compound ce-plan ce-doc-review ce-bakeoff

# Inspect all four sources before the first write. Never take over an existing skill.
pending_skills() {
  node - "${groups[@]}" <<'JS'
const fs = require('node:fs')
const path = require('node:path')
const home = require('node:os').homedir()
const [major, minor] = process.versions.node.split('.').map(Number)
if (major < 22 || (major === 22 && minor < 20)) throw Error('skills CLI 需要 Node.js 22.20+')
const config = process.env.CLAUDE_CONFIG_DIR?.trim() || path.join(home, '.claude')
const agents = path.join(home, '.agents')
const state = process.env.XDG_STATE_HOME ? path.join(process.env.XDG_STATE_HOME, 'skills') : agents
const lockPath = path.join(state, '.skill-lock.json')
const stat = f => fs.lstatSync(f, { throwIfNoEntry: false })
const lock = stat(lockPath) ? JSON.parse(fs.readFileSync(lockPath, 'utf8')).skills : {}
const conflicts = []
for (const dir of [config, agents, path.join(config, 'skills'), path.join(agents, 'skills')]) {
  if (stat(dir) && !stat(dir).isDirectory()) conflicts.push(dir)
}
for (const group of process.argv.slice(2)) {
  const [repo, ...names] = group.split(' ')
  const [source, subdir] = repo.replace('https://github.com/', '').split('/tree/main/')
  const pending = []
  for (const name of names) {
    const dir = path.join(agents, 'skills', name)
    const link = path.join(config, 'skills', name)
    const entry = lock[name]
    if (stat(path.join(config, 'commands', name + '.md'))) conflicts.push('commands/' + name + '.md')
    if (!entry && !stat(dir) && !stat(link)) { pending.push(name); continue }
    if (entry?.source !== source || (entry.ref && entry.ref !== 'main') ||
        (subdir && entry.skillPath !== subdir + '/skills/' + name + '/SKILL.md') ||
        !stat(dir)?.isDirectory() || !stat(path.join(dir, 'SKILL.md'))?.isFile() ||
        !stat(link)?.isSymbolicLink() || path.resolve(path.dirname(link), fs.readlinkSync(link)) !== dir) {
      conflicts.push(name)
    }
  }
  if (pending.length) console.log(repo, ...pending)
}
if (conflicts.length) {
  console.error('发现 ' + conflicts.length + ' 处位置或来源冲突，已停止并保留原文件。请用 npx skills list -g 核对。', conflicts.join('、'))
  process.exit(1)
}
JS
}

install_skills() {
  local preview=no arg plan repo remaining fields
  for arg in "$@"; do
    case "$arg" in
      --global|-g) ;;
      --dry-run) preview=yes ;;
      --help|-h) echo 'bash install.sh [--global] [--dry-run]   默认全局安装，链接到 Claude Code'; return ;;
      *) echo "未知参数 $arg" >&2; return 2 ;;
    esac
  done
  plan=$(pending_skills) || return 1
  while read -r -a fields; do
    [ -n "${fields[0]:-}" ] || continue
    repo=${fields[0]}
    echo "目标 ${repo}，选中 ${fields[*]:1}"
    if [ "$preview" = no ]; then
      npx --yes skills@1.13.1 add "$repo" --global --agent claude-code --symlink \
        --skill "${fields[@]:1}" --yes --no-config --quiet </dev/null
    fi
  done <<< "$plan"
  if [ "$preview" = yes ]; then echo '仅预览，未写入。'; return; fi
  remaining=$(pending_skills)
  if [ -n "$remaining" ]; then echo "以下技能未安装完整 $remaining" >&2; return 1; fi
  echo '全局技能链接已核对。更新用 npx skills update -g。'
  echo 'pstack 仅安装所选技能目录，不含外部适配文档、Agent 或完整插件。'
}

install_skills "$@"
