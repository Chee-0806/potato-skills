# Potato Skills

用中文告诉 `/potato-router` 你卡在哪一步。它会结合项目里的代码和约定，推荐一个适合当前阶段的技能，解释为什么选它，再给你一句能直接用的开场话。

[安装](#安装) · [精选清单](#精选清单) · [按问题找中文技能](#按问题找技能) · [读专家工作流](#读专家工作流)

## 安装

在 Claude Code 里用中文选技能，可以一次装好 **22 个中文技能和 26 个精选专家入口**。

### 全局安装，所有项目共用

在任意目录运行。需要 Bash、Git 和 Node.js 22.20+（含 npx）。无需登录 npm。

```bash
curl -fsSL https://raw.githubusercontent.com/Chee-0806/potato-skills/main/install.sh | bash
```

脚本按[精选清单](#精选清单)分组调用 `npx skills add`，从 Potato、Matt、pstack 和 Compound Engineering 原仓库点名安装。文件放在 `~/.agents/skills/`，Claude Code 通过 `~/.claude/skills/` 下的符号链接使用。已有同源技能会跳过，Magpie 管理的链接保持原样。其他同名冲突会逐项列出，不影响安装缺少的技能。

已下载仓库时用 `bash install.sh`，只看清单和冲突用 `bash install.sh --dry-run`。保留原版无需操作。要切换某一项的来源，用[单独替换](installer/README.md#单独替换) 先预览再备份。

**以后更新**运行下面的命令，提示选择范围时选 `Global`。

```bash
npx skills update
```

也可以直接运行 `npx skills update -g`。这会检查所有全局技能，按各自的上游更新。只想更新一个技能可用 `npx skills update -g potato-router`。

全局版保留上游原文和触发条件。pstack 的 `/how` 等入口还依赖技能目录外的文档或 Agent，需要完整配套时选下面的项目版。[查看脚本](install.sh) · [安装来源、依赖和冲突处理](installer/README.md#全局安装与更新)

### 只在当前项目用

需要 Node.js 18+ 和 npm。先进入项目根目录，项目版在主目录 `~` 下会停止。

```bash
npx potato-skills
```

项目版使用 npm 包（v1.11.0），只写入当前项目的 `.claude/`。它固定专家版本，收窄部分自动触发条件，并带上精选流程所需的 pstack 资料和两个 Agent。`npx skills update` 不会更新这个副本。

### 试一条中文需求

在目标项目里新开 Claude Code 会话，试试这句话。

```text
/potato-router 规格已经评审通过，想把它拆成能独立验收的任务。
只从已装的技能里选一个，先别建票。
```

预期会推荐 Matt Pocock 的 `/to-tickets`，并提示先确认任务系统。Router 只给建议。你决定继续后，再把它给出的开场话发给助手。

### 项目版预览和升级

| 你想做什么 | 在项目根目录运行 |
| --- | --- |
| 预览项目级安装和冲突 | `npx potato-skills --dry-run` |
| 查看本次运行的安装器版本 | `npx potato-skills --version` |
| 从未修改的项目级 v1.10.0 中文包升级 | `npx potato-skills --upgrade` |

项目版同版本重复运行会跳过相同文件。发现同名不同内容时，安装器在写入前停止并指出路径。`--upgrade` 只会备份并替换与 v1.10.0 发布包一致的 Router，其他本地修改会保留。插件安装请沿用插件渠道升级。[查看备份位置、离线安装和加载检查](installer/README.md)

<details>
<summary>只装中文技能，或在其他助手中使用</summary>

下面的方式提供 Potato 的 22 个中文技能。Router 仍能推荐外部专家，缺少对应命令时会说明安装前提。

### ZIP 下载

[下载 v1.12.1 中文技能包](https://github.com/Chee-0806/potato-skills/releases/download/v1.12.1/potato-skills-only-1.12.1.zip)，解压后把所需文件夹并排放进助手的技能目录，保留子目录。只想选技能就装 `potato-router/`，验收开发成果可加 `potato-verify/`。完整写作流程需要 `potato-writing/` 和五个 `potato-writing-*/` 目录。

### Claude Code 插件

```text
/plugin marketplace add Chee-0806/potato-skills
/plugin install potato-skills@potato-skills
```

### skills CLI

```bash
npx skills add Chee-0806/potato-skills
```

### Magpie

在 Library → Skills 中选择从 GitHub 安装，填入 `Chee-0806/potato-skills`，勾选需要的技能并为对应的 Agent 启用。

### 用 Git 获取后手动安装

以下示例安装 Router、Verify 和完整写作流程。若已有同名技能，先保留自己的修改。

```bash
git clone https://github.com/Chee-0806/potato-skills.git
mkdir -p ~/.claude/skills
cp -R potato-skills/skills/potato-router potato-skills/skills/potato-verify potato-skills/skills/potato-writing* ~/.claude/skills/
```

**从 v1.9.1 或更早版本升级**时，先备份本地修改，沿用原安装方式，避免留下多个副本。

- **ZIP 或 Git** 版请用新版完整替换原位置的 `potato-router/`，保留新版的 `references/`。如需写作，按上面的步骤添加六个写作文件夹。已试用过写作分支的用户请一并替换这六个目录。
- **Claude Code 插件**用户在终端依次运行 `claude plugin marketplace update potato-skills` 和 `claude plugin update potato-skills@potato-skills`。
- **skills CLI** 用户重新运行安装命令，选择原来的助手和安装范围，勾选 Router 及需要的写作技能，确认覆盖。

安装或升级后，新开会话按[跨平台发布验收清单](bench/release-checklist.md)核对加载来源，再用一条真实请求验证。

</details>

## 精选清单

**48 个用户入口**中，[22 个中文技能](#按问题找技能)涵盖 Router、需求澄清、项目决策、交付验收、经验复用和写作。其余 26 个来自三套专家工作流。算上 3 个流程依赖，全局脚本会为 Claude Code 建立 51 个符号链接。

| 你现在要做什么 | 专家 | 可用命令 |
| --- | --- | --- |
| 已有方案，想把关键问题问透 | Matt Pocock | `/grill-me`、`/grill-with-docs` |
| 把决定写成规格，或按已有规格拆票 | Matt Pocock | `/to-spec`、`/to-tickets` |
| 实现一张票或一整份规格 | Matt Pocock | `/implement`、`/implement-spec` |
| 写测试、审查改动、交接进度 | Matt Pocock | `/tdd`、`/code-review`、`/handoff` |
| 排查并修复故障，或找重构切入点 | Matt Pocock | `/diagnosing-bugs`、`/improve-codebase-architecture` |
| 讨论模块接口，统一领域术语 | Matt Pocock | `/codebase-design`、`/domain-modeling` |
| 了解 Matt 的流程，配置项目 | Matt Pocock | `/ask-matt`、`/setup-matt-pocock-skills` |
| 看代码怎么跑、当年为什么这样设计、改动影响哪里 | Lauren Tan · pstack | `/how`、`/why`、`/blast-radius` |
| 比较多路方案，做对抗审查 | Lauren Tan · pstack | `/arena`、`/swarm`、`/interrogate` |
| 选择调查或交付流程 | Lauren Tan · pstack | `/poteto-mode` |
| 了解 pstack，配置模型 | Lauren Tan · pstack | `/poteto-help`、`/setup-pstack` |
| 留下已验证的经验，或把旧经验带进新计划 | Compound Engineering | `/ce-compound`、`/ce-plan` |

**同名和相近的技能怎么处理？** 比如输入 `/tdd` 会使用 Matt 的版本。全局脚本不选 pstack 的同名技能，项目版只将它作为内部资料。想复用一套跑顺的步骤，选 `/potato-save-skill`。想记下已验证的故障判断，选 `/ce-compound`。同一项开发任务只走一条交付流程。

首次使用 Matt 工程技能前，核对任务系统和文档位置。首次使用 pstack 前，核对模型和费用。两个 `setup` 命令都由你按需执行。[查看筛选依据、内部依赖和上游版本](installer/README.md)

## 使用示例

测试都过了，能交付了吗？假设你刚修完课程复制功能，拿不准该审查代码还是再测一遍。

```text
/potato-router 我修好了课程复制，测试都过了。
我想确认用户打开副本后还能看到原来的视频。该用哪个技能？先别改代码。
```

**Router 的建议示例**

> 推荐 **`/potato-verify`**，按用户的实际操作验收。
>
> 这个项目中，提交后弹窗关闭只说明任务已入队。还要等后台完成，打开副本，核对视频有没有跟过来。

如果认同这个建议，就把它给出的开场话发给助手。

```text
/potato-verify 在隔离环境里，选一门主线为空、开放的 draft 分支里有一个视频的课程。
从主线页面发起复制，等任务完成后打开副本，确认只有一个视频，名称和原视频一致。
附上证据，没法验证的地方请标明。先别改代码。
```

这个例子改编自 Matt Pocock 的 [Course Video Manager](skills/potato-router/references/matt-course-video-manager.md#gap)。当时，测试工具替用户选好了草稿分支，真实的后台任务却读到了空主线。

## 按问题找技能

以下是完整的 22 个中文技能。点开技能名就能看到具体做法、中文提示词和来源。

### 需求还没说清楚

| 我遇到的问题 | 用哪个技能 | 来源 | 调用方式 |
| --- | --- | --- | --- |
| 不知道该从哪个技能开始 | [`/potato-router`](skills/potato-router/SKILL.md) | 项目原创 | 按需协作 |
| 只有个模糊的想法，希望助手一次问我一个问题 | [`/potato-interview`](skills/potato-interview/SKILL.md) | 方法提炼 | 按需协作 |
| 知道想要的效果，叫不出专业名称 | [`/potato-reframe`](skills/potato-reframe/SKILL.md) | 原版翻译 | 明确调用 |
| 已经写了要求，得到的总是泛泛而谈的回答 | [`/potato-sharpen`](skills/potato-sharpen/SKILL.md) | 原版翻译 | 明确调用 |
| 任务步骤多，想先听助手复述它打算怎么做 | [`/potato-restate`](skills/potato-restate/SKILL.md) | 方法提炼 | 按需协作 |

### 写作与审稿

有一段经历，想写成文章，可以这样开头。

```text
/potato-writing 我想写一篇项目复盘。有人开始用我的工具了，我高兴又有点怕。
先采访我，等我确认主线再写。写完帮我检查有没有替我加感悟。
```

如果你说“先问我，不用列提纲”，Router 会推荐写作采访。说“等我确认后写成稿并审读”，它会推荐总入口。

用总入口写新稿，助手在动笔这一轮读取起草和审稿方法。只要正文时，审稿意见不会附在文末。已有初稿想改时，先审原文，问清影响改法的疑点，再按你的回答改写、复核。

| 我遇到的问题 | 用哪个技能 | 来源 | 调用方式 |
| --- | --- | --- | --- |
| 想一起写完并审稿，或先审再问再改 | [`/potato-writing`](skills/potato-writing/SKILL.md) | 项目原创 | 按需协作 |
| 只想聊聊经历、读者和口吻 | [`/potato-writing-interview`](skills/potato-writing-interview/SKILL.md) | 项目原创 | 按需协作 |
| 有口述和笔记，想选材料、排结构 | [`/potato-writing-outline`](skills/potato-writing-outline/SKILL.md) | 项目原创 | 按需协作 |
| 材料已确认，直接写一份新稿 | [`/potato-writing-write`](skills/potato-writing-write/SKILL.md) | 项目原创 | 按需协作 |
| 找出稿子里替我下的结论，只审不改 | [`/potato-writing-review`](skills/potato-writing-review/SKILL.md) | 项目原创 | 按需协作 |
| 按确认的分工改简历，或把内部记录改成客户手册 | [`/potato-writing-rewrite`](skills/potato-writing-rewrite/SKILL.md) | 项目原创 | 按需协作 |

五个环节都能单独用。在同一段对话里接着做，助手会沿用前面确认过的事实、可公开的原话和仍没想明白的地方。

```text
/potato-writing-review 简历写着“我主导改造，效率提升 40%”。
我只整理了工单，40% 是团队估算。帮我看哪里写过头了，先别改。
```

### 项目需要做决定

| 我遇到的问题 | 用哪个技能 | 来源 | 调用方式 |
| --- | --- | --- | --- |
| 做了很多功能，怎么判断项目有没有进展？ | [`/potato-project-goals`](skills/potato-project-goals/SKILL.md) | 方法提炼 | 按需协作 |
| 速度和准确性总有冲突，以后优先保哪个？ | [`/potato-design-principles`](skills/potato-design-principles/SKILL.md) | 方法提炼 | 按需协作 |
| 这个新需求值得做吗？用什么证据判断？ | [`/potato-empirical-research`](skills/potato-empirical-research/SKILL.md) | 方法提炼 | 按需协作 |
| 如果目标提高一个数量级，做法会怎么变？ | [`/potato-delusional`](skills/potato-delusional/SKILL.md) | 社区扩展 | 明确调用 |

### 已经动手，想检查结果

| 我遇到的问题 | 用哪个技能 | 来源 | 调用方式 |
| --- | --- | --- | --- |
| 同一类故障反复出现，每次都在加例外 | [`/potato-no-patch`](skills/potato-no-patch/SKILL.md) | 方法提炼 | 工程原则 |
| 方案越做越复杂，想知道哪些可以删掉 | [`/potato-simplify`](skills/potato-simplify/SKILL.md) | 方法提炼 | 工程原则 |
| 助手说做完了，我想逐项核对实际结果 | [`/potato-verify`](skills/potato-verify/SKILL.md) | 方法提炼 | 工程原则 |

### 想把重复工作交给 AI

| 我遇到的问题 | 用哪个技能 | 来源 | 调用方式 |
| --- | --- | --- | --- |
| 还没跑通过，想先用手头的工具试一次 | [`/potato-plain-first`](skills/potato-plain-first/SKILL.md) | 方法提炼 | 按需协作 |
| 准备交给 AI，但很多判断标准只在我脑子里 | [`/potato-blindspots`](skills/potato-blindspots/SKILL.md) | 方法提炼 | 按需协作 |
| 规则文档越写越长，助手还在犯同样的错 | [`/potato-no-prose`](skills/potato-no-prose/SKILL.md) | 方法提炼 | 明确调用 |
| 这次配合得很好，想把做法存成技能 | [`/potato-save-skill`](skills/potato-save-skill/SKILL.md) | 项目原创 | 按需协作 |

「明确调用」需要你在请求开头输入对应命令。「按需协作」可以由助手根据需求选用。「工程原则」也适用于日常开发，想专项检查时可以直接调用。

## 读专家工作流

### Lauren Tan（土豆姐，[@poteto](https://x.com/poteto)）

什么时候应该让 AI 先采访你？交给它独立处理之前，还得说清哪些判断？从 [Lauren 的文章](https://x.com/poteto/status/2123159537016533493) 和 [pstack](https://github.com/cursor/plugins/tree/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack) 可以看到这些做法的出处。[方法对照](bench/COMMUNITY.md) 说明了哪些内容来自原作、哪些是社区扩展或 Potato 自己的设计。

### Matt Pocock

同样是开发课程复制功能，如果你已经写好规格，要分几次交付，先用 `/to-tickets` 拆出能单独验收的任务。如果手里已经有一张可以开工的任务票，想一次只做这一张，可以从 `/implement` 开始。

| 想了解什么 | 中文解读 |
| --- | --- |
| 一句模糊的需求怎样变成能验收的代码？ | [从草稿试读链接看完整开发流程](skills/potato-router/references/matt-workflow.md) |
| 有了规格，还要不要追问？什么时候拆任务？ | [根据手头的材料选下一步](skills/potato-router/references/matt-guide.md) |
| 开头那个复制故障，为什么测试没发现？ | [从课程复制的规格、任务票追到代码和测试](skills/potato-router/references/matt-course-video-manager.md) |

三篇文章随 Router 一起提供。需要完整上游流程时，请分别查看 [Matt 的安装说明](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/README.md#installation-30-second-setup) 和 [pstack 的安装说明](https://github.com/cursor/plugins/tree/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack#install)。

### Compound Engineering · Kieran Klaassen 和 Trevin Chow

这次修好的故障，下次做新功能时怎样避免重犯？[从一次版本事故看经验怎样进入新计划](skills/potato-router/references/compound-engineering.md)，了解什么时候用 `/ce-compound` 保留判断，什么时候用 `/ce-plan` 把历史教训变成验收条件。

```text
/potato-router 我们在做新平台适配，想把以前发布踩过的坑变成这次的验收项。
项目里有 docs/solutions，允许写计划，先别实施。推荐一个入口。
```

### 项飙谈写作与经验

[项飙与刘博的访谈](https://m.huxiu.com/article/4838030.html?type=text)谈到，文字很流畅，读者却可能看不出写作者为什么要说这些话。举个写作练习的例子。作者只说过“上线时间还没定”，编辑希望突出担当，稿子就写成了“从那天起，我下定决心……”。这句决心需要问过作者。

Potato 据此设计了写作搭档。五个环节的具体做法由项目维护，项飙没有发布这套技能。[看方法来源](bench/COMMUNITY.md#写作与署名) · [看写作场景用例](bench/tasks/potato-writing.json)

## 验证与反馈

想知道推荐是否靠谱，可以看 [Router 的对照场景](bench/tasks/potato-router.json) 和 [版本验证记录](bench/VALIDATION.md)。如果推荐不合适，欢迎[告诉我们](https://github.com/Chee-0806/potato-skills/issues/new/choose)你当时怎么问、手里有什么材料、为什么用不上那条建议。请先去掉敏感信息。

[发布记录](https://github.com/Chee-0806/potato-skills/releases) · [评测方法](bench/README.md) · [参与贡献](CONTRIBUTING.md) · [MIT 许可证](LICENSE)
