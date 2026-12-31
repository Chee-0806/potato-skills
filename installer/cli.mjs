#!/usr/bin/env node
import fs from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { install } from './install.mjs'

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url)))
const args = process.argv.slice(2)
if (args.length === 1 && ['--version', '-v'].includes(args[0])) {
  console.log(pkg.version)
  process.exit(0)
}
if (args.includes('--help') || args.some(arg => !['--dry-run', '--upgrade'].includes(arg))) {
  console.log('potato-skills [--dry-run] [--upgrade] [--version]   安装到当前项目 .claude/。--dry-run 只预览。--upgrade 仅备份并升级原版 v1.10.0 Router。')
  process.exit(args.length === 1 && args[0] === '--help' ? 0 : 1)
}
try {
  const dryRun = args.includes('--dry-run')
  const catalog = JSON.parse(fs.readFileSync(new URL('./catalog.json', import.meta.url)))
  const files = pkg.private
    ? (await import('./source.mjs')).build()
    : JSON.parse(gunzipSync(fs.readFileSync(new URL('./files.json.gz', import.meta.url))))
  const result = install(files, process.cwd(), dryRun, args.includes('--upgrade'))
  console.log('potato-skills ' + pkg.version)
  console.log((dryRun ? '预览，未写入 ' : '已核对 ') + result.root)
  if (result.savedRouter) console.log(dryRun ? '原版 Router 将备份到' : '原版 Router 已备份到', result.savedRouter)
  let count = 0
  for (const owner of ['potato', 'matt', 'pstack', 'ce']) {
    const group = catalog[owner]
    const names = group.skills.concat(group.manual ?? [])
    count += names.length
    console.log(owner, names.length, names.join('、'))
  }
  console.log('共', count, '个用户入口。')
  console.log('内部依赖', [...catalog.matt.internal, ...catalog.ce.internal].join('、'))
  console.log('pstack 配套 Agent', catalog.pstack.agents.join('、'))
  if (!result.add.length) console.log('文件完全一致，无需改动。')
  else if (result.unchanged) console.log('跳过已有相同内容', result.unchanged, '项（含配套目录）。')
  if (!dryRun) console.log('请在本项目新开 Claude Code 会话，输入 /potato-router 和你的需求。首次使用前另行确认 Matt 的任务配置和 pstack 模型。')
} catch (error) {
  console.error('未完成安装。' + error.message)
  process.exitCode = 1
}
